import { execFile } from "node:child_process";
import { resolve } from "node:path";

export function runEngine<T>(command: string, args: string[], input: string): Promise<T> {
  return new Promise((resolveResult, reject) => {
    const child = execFile(command, args, { timeout: 5000, maxBuffer: 256 * 1024 }, (error, stdout) => {
      if (error) {
        reject(error);
        return;
      }
      try {
        resolveResult(JSON.parse(stdout) as T);
      } catch (parseError) {
        reject(parseError);
      }
    });
    child.stdin?.on("error", reject);
    child.stdin?.end(input);
  });
}

export function scoreQuestions(submitted: number[], expected: number[]) {
  if (submitted.length === 0) return Promise.resolve({ correct: 0, matches: [] as boolean[] });
  const scorer = resolve("engines/scorer/target/release", process.platform === "win32" ? "grammar-scorer.exe" : "grammar-scorer");
  return runEngine<{ correct: number; matches: boolean[] }>(
    scorer, [], `${submitted.join(" ")}\n${expected.join(" ")}\n`,
  );
}
