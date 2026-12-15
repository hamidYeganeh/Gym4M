import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const children = [];
export async function server(name, port) {
  const cwd = fileURLToPath(new URL("../apps/" + name + "/", import.meta.url));
  const origin = "http://127.0.0.1:" + port;
  const child = spawn(
    process.execPath,
    [
      fileURLToPath(
        new URL("../node_modules/next/dist/bin/next", import.meta.url),
      ),
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    { cwd, windowsHide: true, stdio: "inherit" },
  );
  children.push(child);
  for (let i = 0; i < 60; i++) {
    assert.equal(child.exitCode, null);
    try {
      const response = await fetch(origin, {
        signal: AbortSignal.timeout(2000),
      });
      await response.body?.cancel();
      return origin;
    } catch {
      await delay(250);
    }
  }
  throw Error("Startup timeout: " + name);
}
export function stopServers() {
  for (const child of children) child.kill();
}
