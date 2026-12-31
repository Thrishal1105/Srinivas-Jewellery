import { v2 as cloudinary } from "cloudinary";

export function deliveryBase(env = process.env) {
  const name = env.CLOUDINARY_CLOUD_NAME;
  if (!name || !/^[a-zA-Z0-9_-]+$/.test(name))
    throw Error("Invalid cloud name");
  return "https://res.cloudinary.com/" + name + "/image/upload";
}

// Only server-created UUIDs in this application's namespace can be mutated.
export async function cloudStore(
  file: string,
  body?: Buffer,
  env = process.env,
) {
  if (
    !/^media\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}-(480|1600)\.webp$/.test(
      file,
    )
  )
    throw Error("Invalid image key");
  deliveryBase(env);
  const {
    CLOUDINARY_CLOUD_NAME: cloud_name,
    CLOUDINARY_API_KEY: api_key,
    CLOUDINARY_API_SECRET: api_secret,
  } = env;
  if (!api_key?.trim() || !api_secret?.trim())
    throw Error("Missing media credentials");
  const options = {
    cloud_name,
    api_key,
    api_secret,
    resource_type: "image" as const,
    type: "upload" as const,
    timeout: 20000,
  };
  const public_id = file.slice(0, -5);
  if (body === undefined) {
    const response = await cloudinary.uploader.destroy(public_id, {
      ...options,
      invalidate: true,
    });
    if (!["ok", "not found"].includes(response?.result))
      throw Error("Deletion failed");
    return;
  }
  if (!body.length) throw Error("Empty image");
  await new Promise<void>((resolve, reject) => {
    const fail = () => reject(Error("Image upload failed"));
    const stream = cloudinary.uploader.upload_stream(
      {
        ...options,
        public_id,
        overwrite: false,
        unique_filename: false,
        format: "webp",
        disable_promises: true,
      },
      (error, result) => {
        if (
          error ||
          !result ||
          result.existing ||
          result.public_id !== public_id ||
          result.format !== "webp" ||
          result.bytes !== body.length
        )
          return fail();
        resolve();
      },
    );
    stream.once("error", fail);
    stream.end(body);
  });
}

export async function clearDetached(
  keys: string[],
  active: Set<string>,
  remove: (file: string) => Promise<void>,
) {
  const retry: string[] = [];
  for (const key of new Set(keys)) {
    if (active.has(key) || !key.startsWith("media/")) continue;
    const results = await Promise.allSettled(
      [480, 1600].map((w) => remove(key + "-" + w + ".webp")),
    );
    if (results.some((r) => r.status === "rejected")) retry.push(key);
  }
  return retry;
}
