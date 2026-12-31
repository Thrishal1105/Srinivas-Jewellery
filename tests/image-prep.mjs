import test from "node:test";
import assert from "node:assert/strict";
import {
  SERVER_BODY_LIMIT,
  SERVER_TOTAL_BYTES,
  SAFE_TOTAL_BYTES,
  MAX_INPUT_PIXELS,
  MIN_SIDE,
  estimateDecodedBytes,
  formatBytes,
  isAnimatedWebPBytes,
  computeTargetSize,
  shouldOptimizeImage,
} from "../image-prep.ts";

test("size constants stay safely below server limits", () => {
  assert.equal(SERVER_BODY_LIMIT, 4 * 1024 * 1024);
  assert.equal(SERVER_TOTAL_BYTES, 2_900_000);
  assert.ok(SAFE_TOTAL_BYTES < SERVER_TOTAL_BYTES);
  // Worst-case base64 expansion of SAFE_TOTAL_BYTES plus headroom for JSON fields.
  const maxBase64 = Math.ceil(SAFE_TOTAL_BYTES / 3) * 4;
  assert.ok(maxBase64 + 250_000 < SERVER_BODY_LIMIT);
  assert.equal(MAX_INPUT_PIXELS, 25_000_000);
  assert.equal(MIN_SIDE, 200);
});

test("estimateDecodedBytes handles base64 padding accurately", () => {
  assert.equal(estimateDecodedBytes(""), 0);
  assert.equal(estimateDecodedBytes(Buffer.from("a").toString("base64")), 1);
  assert.equal(estimateDecodedBytes(Buffer.from("ab").toString("base64")), 2);
  assert.equal(estimateDecodedBytes(Buffer.from("abc").toString("base64")), 3);
  const sample = Buffer.alloc(1234, 7);
  assert.equal(estimateDecodedBytes(sample.toString("base64")), 1234);
});

test("formatBytes formats decimal MB, KB, and B cleanly", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(245_600), "246 KB");
  assert.equal(formatBytes(2_900_000), "2.90 MB");
});

test("computeTargetSize preserves aspect ratio and never enlarges", () => {
  assert.deepEqual(computeTargetSize(800, 600, 1600), { width: 800, height: 600 });
  assert.deepEqual(computeTargetSize(4000, 3000, 1600), { width: 1600, height: 1200 });
  assert.deepEqual(computeTargetSize(3000, 4000, 1600), { width: 1200, height: 1600 });
  assert.deepEqual(computeTargetSize(2400, 2400, 1600), { width: 1600, height: 1600 });
});

test("shouldOptimizeImage avoids unnecessary re-encoding", () => {
  assert.equal(shouldOptimizeImage(400_000, 1200, 900, SAFE_TOTAL_BYTES), false);
  assert.equal(shouldOptimizeImage(SAFE_TOTAL_BYTES, 1600, 1200, SAFE_TOTAL_BYTES), false);
  assert.equal(shouldOptimizeImage(SAFE_TOTAL_BYTES + 1, 1600, 1200, SAFE_TOTAL_BYTES), true);
  assert.equal(shouldOptimizeImage(500_000, 6000, 5000, SAFE_TOTAL_BYTES), true);
});

test("isAnimatedWebPBytes detects VP8X animation flag and ANIM chunk", () => {
  const stillHeader = Buffer.alloc(30);
  stillHeader.write("RIFF", 0, "ascii");
  stillHeader.write("WEBP", 8, "ascii");
  stillHeader.write("VP8X", 12, "ascii");
  stillHeader.writeUInt32LE(10, 16);
  stillHeader[20] = 0x00;
  assert.equal(isAnimatedWebPBytes(stillHeader), false);

  const animFlag = Buffer.from(stillHeader);
  animFlag[20] = 0x02;
  assert.equal(isAnimatedWebPBytes(animFlag), true);

  const animChunk = Buffer.alloc(24);
  animChunk.write("RIFF", 0, "ascii");
  animChunk.write("WEBP", 8, "ascii");
  animChunk.write("ANIM", 12, "ascii");
  animChunk.writeUInt32LE(6, 16);
  assert.equal(isAnimatedWebPBytes(animChunk), true);
});
