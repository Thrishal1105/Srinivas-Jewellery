import { NextResponse } from "next/server";
import { guardAdminMutation } from "@/lib/auth/guard";
import {
  cloudinarySignRequestSchema,
  createSignedUploadParams,
  isCloudinaryConfigured,
} from "@/lib/cloudinary/config";
import {
  checkDistributedRateLimit,
  getClientIpFromRequest,
} from "@/lib/rate-limit";
import { apiErrorJson } from "@/lib/validation/catalogue";

export async function POST(request: Request) {
  const auth = await guardAdminMutation(request);
  if (!auth.ok) return auth.response;

  const ip = getClientIpFromRequest(request);
  const rl = await checkDistributedRateLimit({
    key: `admin-media-sign:${ip}:${auth.context.userId}`,
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Upload signature rate limit reached. Try again shortly.",
        },
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rl.retryAfterSeconds),
        },
      },
    );
  }

  try {
    const body = await request.json();
    const parsed = cloudinarySignRequestSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Invalid upload signature request.", {
        issues: parsed.error.issues,
      });
    }

    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          error: {
            code: "CLOUDINARY_UNCONFIGURED",
            message:
              "Cloudinary credentials (NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured yet.",
          },
        },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }

    const signed = createSignedUploadParams(parsed.data);
    return NextResponse.json(signed, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return apiErrorJson(500, "INTERNAL_ERROR", "Failed to generate Cloudinary upload signature.");
  }
}
