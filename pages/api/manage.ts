import type { NextApiRequest, NextApiResponse } from "next";
import { local, origin, owner, read, save, db } from "../../server";
import {
  materials,
  categories,
  statuses,
  Photo,
  assets,
  kinds,
  mapAllowed,
  Settings,
} from "../../model";
import sharp from "sharp";
import { cloudStore, clearDetached } from "../../cloud-media";
import fs from "node:fs/promises";
const e = process.env;
export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };
async function store(key: string, body?: Buffer) {
  if (!/^media\/[a-f0-9-]+-(480|1600)\.webp$/.test(key)) throw Error();
  if (local) {
    await fs.mkdir(".media", { recursive: true });
    let file = ".media/" + key.slice(6);
    return body ? fs.writeFile(file, body) : fs.rm(file, { force: true });
  }
  await cloudStore(key, body);
}
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  if (
    req.method !== "POST" ||
    req.headers.origin !== origin ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(403).end();
  const { action, email, password, hash, rev, id, product, rates } =
    req.body || {};
  const token = req.cookies.owner || "";
  let pending: string[] = [],
    committing = false;
  function session(value: string) {
    res.setHeader(
      "Set-Cookie",
      "owner=" +
        value +
        "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
        (value ? 3500 : 0) +
        (local ? "" : "; Secure"),
    );
    return res.json({ ok: true });
  }
  try {
    if (action === "logout") {
      if (!local && (await owner(token)))
        await db(undefined, true).auth.admin.signOut(token, "local");
      return session("");
    }
    if (action === "login") {
      if (local) {
        if (
          e.LOCAL_PASSWORD &&
          password === e.LOCAL_PASSWORD &&
          email === "owner@example.test" &&
          e.LOCAL_TOKEN
        )
          return session(e.LOCAL_TOKEN);
      } else {
        let { data } = await db().auth.signInWithPassword({ email, password });
        if (data.user && data.user.id === e.OWNER_UUID && data.session)
          return session(data.session.access_token);
      }
      return res.status(401).end();
    }
    if (!local && action === "forgot") {
      if (email === e.OWNER_EMAIL) await db().auth.resetPasswordForEmail(email);
      return res.json({ ok: true });
    }
    if (
      !local &&
      action === "reset" &&
      typeof hash === "string" &&
      password?.length >= 12
    ) {
      let client = db(),
        { data } = await client.auth.verifyOtp({
          token_hash: hash,
          type: "recovery",
        });
      if (
        data.user &&
        data.user.id === e.OWNER_UUID &&
        !(await client.auth.updateUser({ password })).error
      )
        return session("");
      throw Error();
    }
    if (!(await owner(token))) return res.status(401).end();
    let row = await read(token),
      d = row.data;
    if (rev !== row.rev) return res.status(409).end();
    const old = d.products.find((p) => p.id === id);

    let total = 0;
    const library = assets(d);
    async function encode(input: { file: string }): Promise<Photo> {
      if (typeof input.file !== "string") throw Error();
      let bytes = Buffer.from(input.file, "base64");
      total += bytes.length;
      if (total > 2900000) throw Error();
      let pic = sharp(bytes, {
          limitInputPixels: 25000000,
          failOn: "warning",
        }),
        info = await pic.metadata();
      if (
        !["jpeg", "webp", "png"].includes(info.format) ||
        (info.pages || 1) > 1 ||
        Math.min(info.width, info.height) < 200
      )
        throw Error();
      let key = "media/" + crypto.randomUUID();

      for (let w of [480, 1600]) {
        let result = await pic
          .clone()
          .rotate()
          .resize(w, w, { fit: "inside", withoutEnlargement: true })
          .webp({ quality: 93, smartSubsample: true })
          .toBuffer({ resolveWithObject: true });
        await store(key + "-" + w + ".webp", result.data);
        pending.push(key + "-" + w + ".webp");
        if (w === 1600)
          return {
            key,
            width: result.info.width,
            height: result.info.height,
            bytes: result.data.length,
          };
      }

      throw Error();
    }
    function field(x: unknown, max = 150) {
      if (typeof x !== "string" || x.trim().length > max) throw Error();
      return x.trim();
    }
    if (action === "settings") {
      const a = req.body.settings;
      const settings: Settings = {
        address: field(a.address, 300),
        addressTe: field(a.addressTe, 300),
        hours: field(a.hours),
        hoursTe: field(a.hoursTe),
        map: field(a.map, 500),
        phone: field(a.phone),
        whatsapp: field(a.whatsapp),
      };
      if (
        !settings.address ||
        !settings.addressTe ||
        !mapAllowed(settings.map) ||
        ![settings.phone, settings.whatsapp].every((n) =>
          /^[1-9]\d{8,14}$/.test(n),
        )
      )
        throw Error();
      d.settings = settings;
    } else if (["upload", "replaceMedia", "removeMedia"].includes(action)) {
      const existing = library.find((x) => x.key === req.body.key);
      if (action !== "upload" && !existing) throw Error();
      const used = d.products.filter((p) =>
        p.photos.some((f) => f.key === existing?.key),
      );
      if (action === "removeMedia" && used.length) return res.status(422).end();
      d.library = library.filter((x) => x.key !== existing?.key);
      if (action !== "removeMedia") {
        const name = field(req.body.name);
        if (!name) throw Error();
        const photo = await encode(req.body);
        d.library.unshift({ ...photo, name });
        if (action === "replaceMedia")
          for (const p of used)
            p.photos = p.photos.map((f) =>
              f.key === existing?.key ? photo : f,
            );
      }
      if (existing && action !== "upload") d.garbage.push(existing.key);
      if (existing && action === "upload") throw Error();
    } else if (action === "rates") {
      if (
        !Array.isArray(rates) ||
        rates.length !== 3 ||
        rates.some(
          (x) =>
            typeof x !== "string" ||
            (x !== "" && (!/^\d{1,8}(\.\d{1,2})?$/.test(x) || +x <= 0)),
        )
      )
        throw Error();
      d.rates = rates;
      d.updated = new Date().toISOString();
    } else {
      if (id && !old) throw Error();
      let photos: Photo[] = [];
      if (action === "save") {
        let { m, c, n, t, u, d: desc, status } = product;
        const s = field(product.s ?? old?.s ?? "", 1000),
          v = field(product.v ?? old?.v ?? "", 1000);
        const kind = field(product.kind ?? old?.kind ?? ""),
          grams = field(product.grams ?? old?.grams ?? ""),
          purity = field(product.purity ?? old?.purity ?? "", 60),
          size = field(product.size ?? old?.size ?? "", 80);
        if (
          (kind && !kinds.includes(kind)) ||
          (grams && (!/^\d{1,6}(\.\d{1,3})?$/.test(grams) || +grams <= 0))
        )
          throw Error();

        if (
          !materials.includes(m) ||
          !categories.includes(c) ||
          !statuses.includes(status) ||
          [n, t, u, desc].some(
            (x) => typeof x !== "string" || !x.trim() || x.length > 1000,
          ) ||
          !Array.isArray(product.photos) ||
          !product.photos.length ||
          product.photos.length > 6
        )
          throw Error();
        for (let input of product.photos) {
          let current = old?.photos.find((x) => x.key === input.key);
          if (current) {
            if (status !== "Reference" && current.key.startsWith("/ref/"))
              throw Error();
            photos.push(current);
            continue;
          }
          const shared = library.find((f) => f.key === input.key);
          if (shared) {
            photos.push(shared);
            continue;
          }
          if (input.key) throw Error();
          photos.push(await encode(input));
        }
        if (new Set(photos.map((x) => x.key)).size !== photos.length)
          throw Error();
        let p = {
          kind,
          grams,
          purity,
          size,
          id: old?.id || crypto.randomUUID(),
          m,
          c,
          n,
          t,
          s,
          v,
          u,
          d: desc,
          status,
          photos,
        };
        if (old) Object.assign(d.products, { [d.products.indexOf(old)]: p });
        else d.products.unshift(p);
      } else if (action === "delete" && old)
        d.products = d.products.filter((x) => x !== old);
      else throw Error();
      for (let photo of old?.photos || [])
        if (
          photo.key.startsWith("media/") &&
          !photos.some((x) => x.key === photo.key)
        )
          d.garbage.push(photo.key);
    }
    // Keep owner uploads available for reuse until explicitly removed.
    if (action === "save" || action === "delete") {
      d.library = assets({ ...d, library });
    }
    const keep = new Set([
      ...assets(d).map((f) => f.key),
      ...d.products.flatMap((p) => p.photos.map((f) => f.key)),
    ]);
    d.garbage = d.garbage.filter((k) => !keep.has(k));
    committing = true;
    await save(row, token);
    if (d.garbage.length) {
      d.garbage = await clearDetached(d.garbage, keep, store);
      try {
        await save(row, token);
      } catch {}
    }
    res.json({ ok: true });
  } catch {
    if (!committing)
      await Promise.allSettled(pending.map((file) => store(file)));
    res.status(committing ? 409 : 400).end();
  }
}
