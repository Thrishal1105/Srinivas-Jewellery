import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import seed from "./seed.json";
import type { Data } from "./model";
const env = process.env;
export const local =
  env.LOCAL_FIXTURES === "1" &&
  !env.VERCEL &&
  /^http:\/\/127\.0\.0\.1:\d+$/.test(env.SITE_URL || "");
export const origin = env.SITE_URL || "http://127.0.0.1:3000";
export const live =
  !local &&
  env.INDEX_SITE === "yes" &&
  (!env.VERCEL || env.VERCEL_ENV === "production");
export function db(token?: string, reader = false) {
  return createClient(
    env.SUPABASE_URL!,
    reader ? env.SUPABASE_SERVICE_ROLE_KEY! : env.SUPABASE_ANON_KEY!,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        headers: token ? { Authorization: "Bearer " + token } : {},
        fetch: (url, opts) => fetch(url, { ...opts, cache: "no-store" }),
      },
    },
  );
}
type Row = { rev: number; data: Data };
export async function read(token?: string): Promise<Row> {
  if (local)
    return fs.existsSync(".shop")
      ? JSON.parse(fs.readFileSync(".shop", "utf8"))
      : { rev: 0, data: structuredClone(seed) };
  let { data, error } = await db(token, !token).from("shop").select().single();
  if (error) throw error;
  return data;
}
export async function save(row: Row, token: string) {
  let next = { data: row.data, rev: row.rev + 1 };
  if (local) {
    if ((await read()).rev !== row.rev) throw Error("Conflict");
    fs.writeFileSync(".tmp", JSON.stringify(next));
    fs.renameSync(".tmp", ".shop");
  } else {
    let { error } = await db(token)
      .from("shop")
      .update(next)
      .eq("id", 1)
      .eq("rev", row.rev)
      .select()
      .single();
    if (error) throw error;
  }
  row.rev++;
}
export async function owner(token?: string) {
  if (!token) return false;
  if (local) return !!env.LOCAL_TOKEN && token === env.LOCAL_TOKEN;
  let { data } = await db().auth.getUser(token);
  return !!data.user && data.user.id === env.OWNER_UUID;
}
