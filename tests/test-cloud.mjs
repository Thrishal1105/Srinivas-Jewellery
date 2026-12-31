import assert from "node:assert/strict";
import { Writable, Readable } from "node:stream";
import https from "node:https";
import http from "node:http";
import { test } from "node:test";
import { cloudStore, deliveryBase, clearDetached } from "../cloud-media.ts";
const env = {
  CLOUDINARY_CLOUD_NAME: "example",
  CLOUDINARY_API_KEY: "fixture-key",
  CLOUDINARY_API_SECRET: "fixture-secret",
};
const key = "media/12345678-abcd-4000-8000-000000000001";
const file = key + "-480.webp";
const payload = Buffer.from("sample-bytes");
test("signed SDK requests use only expected public IDs and never send the secret", async (t) => {
  let result = {
    public_id: file.slice(0, -5),
    format: "webp",
    bytes: payload.length,
  };
  let requests = [];
  t.mock.method(http, "request", () => {
    throw Error("unexpected HTTP");
  });
  t.mock.method(https, "request", (opts, cb) => {
    const chunks = [];
    const sink = new Writable({
      write(chunk, enc, done) {
        chunks.push(chunk);
        done();
      },
    });
    sink.setTimeout = () => {};
    sink.on("finish", () => {
      requests.push([opts.path, Buffer.concat(chunks).toString()]);
      const res = Readable.from([JSON.stringify(result)]);
      res.statusCode = result.error ? 400 : 200;
      cb(res);
    });
    return sink;
  });
  assert.equal(
    deliveryBase(env),
    "https://res.cloudinary.com/example/image/upload",
  );
  for (const bad of [
    "/ref/15-480.webp",
    "../" + file,
    key + "-999.webp",
    file + ".png",
    file + "\n",
  ])
    await assert.rejects(cloudStore(bad, payload, env));
  for (const k of Object.keys(env))
    await assert.rejects(cloudStore(file, payload, { ...env, [k]: "" }));
  await assert.rejects(cloudStore(file, Buffer.alloc(0), env));
  assert.equal(requests.length, 0);
  await cloudStore(file, payload, env);
  assert.match(requests[0][0], /example\/image\/upload$/);
  assert.ok(requests[0][1].includes("sample-bytes"));
  assert.match(requests[0][1], /name="overwrite"\r\n\r\n(?:false|0)/);
  for (const patch of [
    { existing: true },
    { public_id: "other" },
    { bytes: 0 },
    { format: "jpg" },
    { error: { message: "denied" } },
  ]) {
    const original = result;
    result = { ...original, ...patch };
    await assert.rejects(cloudStore(file, payload, env));
    result = original;
  }
  for (const status of ["ok", "not found", "unexpected"]) {
    result = { result: status };
    const deletion = cloudStore(file, undefined, env);
    if (status === "unexpected") await assert.rejects(deletion);
    else await deletion;
    assert.match(requests.at(-1)[0], /image\/destroy$/);
    assert.match(requests.at(-1)[1], /name="invalidate"\r\n\r\n(?:true|1)/);
  }
  for (const [path, body] of requests) {
    assert.ok(body.includes(file.slice(0, -5)));
    assert.match(body, /name="signature"\r\n\r\n[a-f0-9]+/);
    assert.ok(!body.includes(env.CLOUDINARY_API_SECRET));
  }
});
test("cleanup skips active and reference photos and retries a failed pair", async () => {
  const calls = [];
  const retry = await clearDetached(
    [key, key, "/ref/4", "media/live"],
    new Set(["media/live"]),
    async (f) => {
      calls.push(f);
      if (f === file) throw Error("offline");
    },
  );
  assert.deepEqual(calls, [file, key + "-1600.webp"]);
  assert.deepEqual(retry, [key]);
  assert.deepEqual(await clearDetached(retry, new Set(), async () => {}), []);
});
