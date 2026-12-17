"use server";

import { z } from "zod";
import {
  adminNavigationSaveSchema,
  adminPageSaveSchema,
  adminQuickTranslationSchema,
  adminRedirectCreateSchema,
  adminReviewSaveSchema,
} from "@/lib/validation/admin";
import { runAdminAction } from "@/server/actions/_action-helper";
import {
  createAdminRedirectService,
  deleteAdminNavigationService,
  deleteAdminRedirectService,
  saveAdminNavigationService,
  saveAdminPageService,
  saveAdminQuickTranslationService,
  saveAdminReviewService,
} from "@/server/services/admin-cms-service";

const uuidInputSchema = z.object({ id: z.string().uuid() });

export async function savePageAction(input: unknown) {
  return runAdminAction(
    adminPageSaveSchema,
    input,
    (actorId, parsed) => saveAdminPageService(actorId, parsed),
    ["/admin/pages", "/admin/translations"],
  );
}

export async function saveNavigationItemAction(input: unknown) {
  return runAdminAction(
    adminNavigationSaveSchema,
    input,
    (actorId, parsed) => saveAdminNavigationService(actorId, parsed),
    ["/admin/navigation"],
  );
}

export async function deleteNavigationItemAction(id: string) {
  return runAdminAction(
    uuidInputSchema,
    { id },
    (actorId, parsed) => deleteAdminNavigationService(actorId, parsed.id),
    ["/admin/navigation"],
  );
}

export async function saveQuickTranslationAction(input: unknown) {
  return runAdminAction(
    adminQuickTranslationSchema,
    input,
    (actorId, parsed) => saveAdminQuickTranslationService(actorId, parsed),
    ["/admin/translations", "/admin"],
  );
}

export async function saveReviewAction(input: unknown) {
  return runAdminAction(
    adminReviewSaveSchema,
    input,
    (actorId, parsed) => saveAdminReviewService(actorId, parsed),
    ["/admin/reviews", "/admin"],
  );
}

export async function createSlugRedirectAction(input: unknown) {
  return runAdminAction(
    adminRedirectCreateSchema,
    input,
    (actorId, parsed) => createAdminRedirectService(actorId, parsed),
    ["/admin/seo"],
  );
}

export async function deleteSlugRedirectAction(id: string) {
  return runAdminAction(
    uuidInputSchema,
    { id },
    (actorId, parsed) => deleteAdminRedirectService(actorId, parsed.id),
    ["/admin/seo"],
  );
}

