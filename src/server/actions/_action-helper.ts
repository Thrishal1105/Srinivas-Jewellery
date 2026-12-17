import "server-only";
import { revalidatePath } from "next/cache";
import { requireVerifiedOwner } from "@/lib/auth/guard";
import type { z } from "zod";

export type AdminActionResult<T = unknown> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string };

function mapSafeDbError(err: unknown): string {
  if (err && typeof err === "object" && "code" in err) {
    const code = String((err as { code?: unknown }).code ?? "");
    const message = String((err as { message?: unknown }).message ?? "");
    if (code === "23505") {
      return "A record with that unique key (SKU, slug, or redirect) already exists.";
    }
    if (code === "23503") {
      return "Referenced item could not be modified or deleted because it is still linked.";
    }
    if (code === "23514") {
      return message || "Input violates database integrity limits.";
    }
  }
  if (err instanceof Error && err.message) {
    return err.message;
  }
  return "Operation could not be completed. Please try again.";
}

export async function runAdminAction<TSchema extends z.ZodTypeAny, TResult>(
  schema: TSchema,
  rawInput: unknown,
  handler: (actorId: string, parsedInput: z.infer<TSchema>) => Promise<TResult>,
  pathsToRevalidate: string[] = ["/admin"],
): Promise<AdminActionResult<TResult>> {
  const auth = await requireVerifiedOwner();
  if (!auth.ok) {
    return { ok: false, error: auth.message, code: auth.code };
  }

  const parsed = schema.safeParse(rawInput);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return {
      ok: false,
      code: "VALIDATION_ERROR",
      error: firstIssue?.message ?? "Please verify all highlighted fields.",
    };
  }

  try {
    const data = await handler(auth.context.userId, parsed.data);
    for (const path of pathsToRevalidate) {
      revalidatePath(path);
    }
    return { ok: true, data };
  } catch (err) {
    return { ok: false, error: mapSafeDbError(err) };
  }
}

