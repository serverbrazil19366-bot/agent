import "server-only";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

/** Local private storage (storage/ is git-ignored). Swap for S3/R2 by replacing these three functions. */
const root = () => path.join(process.cwd(), "storage");
const KEY = /^[a-f0-9]{32}(\.[a-z0-9]{1,8})?$/;

export function saveFile(buf: Buffer, ext: string) {
  fs.mkdirSync(root(), { recursive: true });
  const key = crypto.randomBytes(16).toString("hex") + (ext ? "." + ext.replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 8) : "");
  fs.writeFileSync(path.join(root(), key), buf);
  return key;
}
export function readFile(key: string): Buffer | null {
  if (!KEY.test(key)) return null; // blocks path traversal
  try { return fs.readFileSync(path.join(root(), key)); } catch { return null; }
}
export const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
export const FILE_EXT = ["pdf", "zip", "xlsx", "xls", "docx", "doc", "pptx", "csv", "txt", "png", "jpg", "psd", "fig", "json"];
