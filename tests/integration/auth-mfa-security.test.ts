import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mockGetUser = vi.fn();
const mockGetAal = vi.fn();
const mockProfileMaybeSingle = vi.fn();
const mockIsConfigured = vi.fn(() => true);

vi.mock("@/lib/supabase/config", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/supabase/config")>();
  return {
    ...actual,
    isSupabaseConfigured: () => mockIsConfigured(),
    shouldUseDevFixtures: () => true,
  };
});

vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      getUser: () => mockGetUser(),
      mfa: {
        getAuthenticatorAssuranceLevel: () => mockGetAal(),
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => mockProfileMaybeSingle(),
        }),
      }),
    }),
  }),
}));

vi.mock("next/server", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/server")>();
  return {
    ...actual,
    connection: async () => {},
  };
});

import { requireVerifiedOwner } from "@/lib/auth/guard";
import { POST as createProductPost } from "@/app/api/admin/products/route";
import { POST as createMetalRatePost } from "@/app/api/admin/metal-rates/route";
import { POST as logoutPost } from "@/app/api/admin/logout/route";
import { GET as authCallbackGet } from "@/app/admin/auth/callback/route";
import { resolveProductDetailService } from "@/server/services/catalogue-service";
import { NextRequest } from "next/server";

describe("Admin Auth, TOTP MFA (AAL2) & Preview Security", () => {
  beforeEach(() => {
    mockIsConfigured.mockReturnValue(true);
    mockGetUser.mockReset();
    mockGetAal.mockReset();
    mockProfileMaybeSingle.mockReset();
  });

  it("blocks unauthenticated requests with 401 UNAUTHORIZED", async () => {
    mockGetUser.mockResolvedValue({ data: { user: null }, error: null });
    const res = await createProductPost(
      new Request("http://localhost:3000/api/admin/products", { method: "POST" }),
    );
    expect(res.status).toBe(401);
  });

  it("blocks authenticated non-owner users with 403 FORBIDDEN", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", email: "other@example.com" } },
      error: null,
    });
    mockGetAal.mockResolvedValue({ data: { currentLevel: "aal2", nextLevel: "aal2" } });
    mockProfileMaybeSingle.mockResolvedValue({
      data: { id: "user-1", email: "other@example.com", is_owner: false },
    });

    const auth = await requireVerifiedOwner();
    expect(auth.ok).toBe(false);
    if (!auth.ok) {
      expect(auth.status).toBe(403);
      expect(auth.code).toBe("FORBIDDEN");
    }
  });

  it("blocks owner without AAL2 TOTP MFA with 403 MFA_REQUIRED", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "owner-1", email: "owner@srinivas.in" } },
      error: null,
    });
    mockGetAal.mockResolvedValue({ data: { currentLevel: "aal1", nextLevel: "aal2" } });
    mockProfileMaybeSingle.mockResolvedValue({
      data: { id: "owner-1", email: "owner@srinivas.in", is_owner: true },
    });

    const res = await createMetalRatePost(
      new Request("http://localhost:3000/api/admin/metal-rates", { method: "POST" }),
    );
    expect(res.status).toBe(403);
    const body = await res.json();
    expect(body.error.code).toBe("MFA_REQUIRED");
  });

  it("blocks cross-origin CSRF POST requests with 403 CSRF_FORBIDDEN", async () => {
    const res = await createMetalRatePost(
      new Request("http://localhost:3000/api/admin/metal-rates", {
        method: "POST",
        headers: {
          origin: "https://evil.example.com",
          host: "localhost:3000",
        },
      }),
    );
    expect(res.status).toBe(403);
  });

  it("denies unauthorized or AAL1 preview requests cleanly (returns not_found for 404)", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "owner-1", email: "owner@srinivas.in" } },
      error: null,
    });
    mockGetAal.mockResolvedValue({ data: { currentLevel: "aal1", nextLevel: "aal2" } });
    mockProfileMaybeSingle.mockResolvedValue({
      data: { id: "owner-1", email: "owner@srinivas.in", is_owner: true },
    });

    const previewBlocked = await resolveProductDetailService(
      "lakshmi-temple-gold-haram",
      { preview: true },
    );
    expect(previewBlocked.kind).toBe("not_found");

    mockGetAal.mockResolvedValue({ data: { currentLevel: "aal2", nextLevel: "aal2" } });
    const previewAllowed = await resolveProductDetailService(
      "lakshmi-temple-gold-haram",
      { preview: true },
    );
    expect(previewAllowed.kind).toBe("found");
  });

  it("handles auth callback errors/missing tokens cleanly with noindex/no-store and supports same-origin logout", async () => {
    const expiredReq = new NextRequest(
      "http://localhost:3000/admin/auth/callback?error_code=otp_expired",
      {
        headers: {
          host: "localhost:3000",
          "x-forwarded-host": "evil.attacker.example",
        },
      },
    );
    const expiredRes = await authCallbackGet(expiredReq);
    expect(expiredRes.status).toBe(307);
    const expiredLoc = expiredRes.headers.get("location") ?? "";
    expect(expiredLoc).not.toContain("evil.attacker.example");
    expect(expiredLoc).toContain("/admin/login?error=recovery_expired");
    expect(expiredRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(expiredRes.headers.get("cache-control")).toBe("no-store");

    const hashBridgeReq = new NextRequest("http://localhost:3000/admin/auth/callback");
    const hashBridgeRes = await authCallbackGet(hashBridgeReq);
    expect(hashBridgeRes.status).toBe(307);
    expect(hashBridgeRes.headers.get("location")).toContain("/admin/auth/complete");

    const logoutCsrf = await logoutPost(
      new Request("http://localhost:3000/api/admin/logout", {
        method: "POST",
        headers: { origin: "https://evil.example.com", host: "localhost:3000" },
      }),
    );
    expect(logoutCsrf.status).toBe(403);
  });
});
