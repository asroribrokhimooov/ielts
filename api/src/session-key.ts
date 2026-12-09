import { randomBytes } from "node:crypto";
import { linkSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

export function studySessionKey() {
  const directory = resolve(".edvex-data");
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const file = resolve(directory, "study-session-key");
  const temporary = resolve(directory, `key-${process.pid}-${randomBytes(6).toString("hex")}`);
  try {
    return readFileSync(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }

  writeFileSync(temporary, randomBytes(32), { flag: "wx", mode: 0o600 });
  try {
    linkSync(temporary, file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  } finally {
    unlinkSync(temporary);
  }
  return readFileSync(file);
}
