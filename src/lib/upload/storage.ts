import { mkdir, writeFile, readFile as fsReadFile } from "fs/promises";
import { join } from "path";

const UPLOAD_DIR = process.env.UPLOAD_DIR || join(process.cwd(), "private", "uploads");

export async function saveFile(buffer: Buffer, key: string): Promise<string> {
  const fullPath = join(UPLOAD_DIR, key);
  const dir = fullPath.substring(0, fullPath.lastIndexOf("/"));
  await mkdir(dir, { recursive: true });
  await writeFile(fullPath, buffer);
  return key;
}

export async function readFile(key: string): Promise<Buffer> {
  return fsReadFile(join(UPLOAD_DIR, key));
}

export function getFilePath(key: string): string {
  return join(UPLOAD_DIR, key);
}