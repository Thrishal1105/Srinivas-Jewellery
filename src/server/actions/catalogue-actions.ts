"use server";

import { z } from "zod";
import {
  adminAttributeDefCreateSchema,
  adminBulkProductsSchema,
  adminCategorySaveSchema,
  adminCollectionSaveSchema,
  adminMaterialSaveSchema,
  adminMediaCreateSchema,
  adminMediaUpdateSchema,
} from "@/lib/validation/admin";
import { runAdminAction } from "@/server/actions/_action-helper";
import {
  createAdminAttributeDefService,
  createAdminMediaService,
  safeDeleteAdminMediaService,
  saveAdminCategoryService,
  saveAdminCollectionService,
  saveAdminMaterialService,
  updateAdminMediaService,
} from "@/server/services/admin-cms-service";
import {
  archiveAdminProductService,
  bulkAdminProductsService,
  restoreAdminProductService,
} from "@/server/services/admin-service";

const uuidInputSchema = z.object({ id: z.string().uuid() });

export async function saveMaterialAction(input: unknown) {
  return runAdminAction(
    adminMaterialSaveSchema,
    input,
    (actorId, parsed) => saveAdminMaterialService(actorId, parsed),
    ["/admin/materials", "/admin/products"],
  );
}

export async function createAttributeDefinitionAction(input: unknown) {
  return runAdminAction(
    adminAttributeDefCreateSchema,
    input,
    (actorId, parsed) => createAdminAttributeDefService(actorId, parsed),
    ["/admin/categories"],
  );
}

export async function saveCategoryAction(input: unknown) {
  return runAdminAction(
    adminCategorySaveSchema,
    input,
    (actorId, parsed) => saveAdminCategoryService(actorId, parsed),
    ["/admin/categories", "/admin/products"],
  );
}

export async function saveCollectionAction(input: unknown) {
  return runAdminAction(
    adminCollectionSaveSchema,
    input,
    (actorId, parsed) => saveAdminCollectionService(actorId, parsed),
    ["/admin/collections", "/admin/products"],
  );
}

export async function createMediaAssetAction(input: unknown) {
  return runAdminAction(
    adminMediaCreateSchema,
    input,
    (actorId, parsed) => createAdminMediaService(actorId, parsed),
    ["/admin/media"],
  );
}

export async function updateMediaAssetAction(input: unknown) {
  return runAdminAction(
    adminMediaUpdateSchema,
    input,
    (actorId, parsed) => updateAdminMediaService(actorId, parsed),
    ["/admin/media"],
  );
}

export async function safeDeleteMediaAssetAction(id: string) {
  return runAdminAction(
    uuidInputSchema,
    { id },
    async (actorId, parsed) => {
      const result = await safeDeleteAdminMediaService(actorId, parsed.id);
      if (!result.deleted) {
        throw new Error(result.reason);
      }
      return result;
    },
    ["/admin/media"],
  );
}

export async function archiveProductAction(id: string) {
  return runAdminAction(
    uuidInputSchema,
    { id },
    async (actorId, parsed) => {
      const res = await archiveAdminProductService(actorId, parsed.id);
      if (!res) throw new Error("Product not found.");
      return res;
    },
    ["/admin/products", "/admin"],
  );
}

export async function restoreProductAction(id: string) {
  return runAdminAction(
    uuidInputSchema,
    { id },
    async (actorId, parsed) => {
      const res = await restoreAdminProductService(actorId, parsed.id);
      if (!res) throw new Error("Product not found.");
      return res;
    },
    ["/admin/products", "/admin"],
  );
}

export async function bulkProductsAction(input: unknown) {
  return runAdminAction(
    adminBulkProductsSchema,
    input,
    (actorId, parsed) => bulkAdminProductsService(actorId, parsed),
    ["/admin/products", "/admin"],
  );
}

