import { NextResponse } from "next/server";
import { guardAdminMutation } from "@/lib/auth/guard";
import {
  adminGeminiTranslateRequestSchema,
  GeminiUnavailableError,
  generateTeluguDraft,
} from "@/lib/gemini/translator";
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
    key: `admin-translate:${ip}:${auth.context.userId}`,
    limit: 20,
    windowMs: 60_000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "RATE_LIMITED",
          message: "Translation draft limit reached (20 requests/min). Try again shortly.",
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
    const parsed = adminGeminiTranslateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return apiErrorJson(422, "VALIDATION_ERROR", "Provide a valid English title to translate.", {
        issues: parsed.error.issues,
      });
    }

    const draft = await generateTeluguDraft(parsed.data);
    return NextResponse.json({ draft }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof GeminiUnavailableError) {
      return NextResponse.json(
        { error: { code: "GEMINI_UNAVAILABLE", message: err.message } },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
    return NextResponse.json(
      {
        error: {
          code: "TRANSLATION_UPSTREAM_ERROR",
          message: "Unable to reach Gemini translation service right now. Enter Telugu manually.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
