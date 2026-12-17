import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";

export const MAX_IMAGE_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024;

export const ALLOWED_IMAGE_FORMATS = ["jpg", "jpeg", "png", "webp", "avif"] as const;
export const ALLOWED_VIDEO_FORMATS = ["mp4", "webm", "mov"] as const;

export const ALLOWED_CLOUDINARY_FOLDERS = [
  "srinivas-jewellery/dev/products",
  "srinivas-jewellery/dev/categories",
  "srinivas-jewellery/dev/collections",
  "srinivas-jewellery/dev/brand",
  "srinivas-jewellery/dev/promo",
  "srinivas-jewellery/products",
  "srinivas-jewellery/categories",
  "srinivas-jewellery/collections",
  "srinivas-jewellery/brand",
  "srinivas-jewellery/promo",
] as const;

export const cloudinarySignRequestSchema = z
  .object({
    resourceType: z.enum(["image", "video"]),
    fileFormat: z.string().trim().toLowerCase(),
    fileSizeBytes: z.number().int().positive(),
    folder: z.enum(ALLOWED_CLOUDINARY_FOLDERS).default("srinivas-jewellery/dev/products"),
  })
  .superRefine((data, ctx) => {
    if (data.resourceType === "image") {
      if (!(ALLOWED_IMAGE_FORMATS as readonly string[]).includes(data.fileFormat)) {
        ctx.addIssue({
          code: "custom",
          path: ["fileFormat"],
          message: "Supported image formats: jpg, jpeg, png, webp, avif.",
        });
      }
      if (data.fileSizeBytes > MAX_IMAGE_UPLOAD_BYTES) {
        ctx.addIssue({
          code: "custom",
          path: ["fileSizeBytes"],
          message: "Image upload limit is 10 MB before Cloudinary optimization.",
        });
      }
    } else {
      if (!(ALLOWED_VIDEO_FORMATS as readonly string[]).includes(data.fileFormat)) {
        ctx.addIssue({
          code: "custom",
          path: ["fileFormat"],
          message: "Supported video formats: mp4, webm, mov.",
        });
      }
      if (data.fileSizeBytes > MAX_VIDEO_UPLOAD_BYTES) {
        ctx.addIssue({
          code: "custom",
          path: ["fileSizeBytes"],
          message: "Video upload limit is 50 MB.",
        });
      }
    }
  });

export function getCloudinaryConfig() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ?? "";
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim() ?? "";
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim() ?? "";
  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  return Boolean(cloudName && apiKey && apiSecret);
}

export function createSignedUploadParams(
  input: z.infer<typeof cloudinarySignRequestSchema>,
) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const allowedFormats =
    input.resourceType === "image"
      ? ALLOWED_IMAGE_FORMATS.join(",")
      : ALLOWED_VIDEO_FORMATS.join(",");

  const paramsToSign: Record<string, string | number> = {
    allowed_formats: allowedFormats,
    folder: input.folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    signature,
    timestamp,
    cloudName,
    apiKey,
    folder: input.folder,
    resourceType: input.resourceType,
    allowedFormats,
    maxFileSizeBytes:
      input.resourceType === "image" ? MAX_IMAGE_UPLOAD_BYTES : MAX_VIDEO_UPLOAD_BYTES,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${input.resourceType}/upload`,
  };
}

export async function destroyCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "video",
): Promise<{ skipped?: boolean; result?: string }> {
  if (!isCloudinaryConfigured() || publicId.startsWith("sample/")) {
    return { skipped: true };
  }
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
  const res = (await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    invalidate: true,
  })) as { result?: string };
  return { result: res.result };
}
