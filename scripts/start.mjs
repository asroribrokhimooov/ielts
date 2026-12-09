import { spawn } from "node:child_process";

const mode = process.argv[2];
const children = [
  spawn(process.execPath, ["api/dist/main.js"], { stdio: "inherit" }),
  spawn(process.execPath, ["node_modules/next/dist/bin/next", mode, "--hostname", "0.0.0.0", "--port", process.env.PORT ?? "3000"], { stdio: "inherit" }),
];

let stopping = false;
function stop(code) {
  if (stopping) return;
  stopping = true;
  process.exitCode = code;
  children.forEach((child) => child.kill());
}
children.forEach((child) => {
  child.on("exit", (code) => stop(code ?? 1));
  child.on("error", (error) => {
    console.error(error);
    stop(1);
  });
});
process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
