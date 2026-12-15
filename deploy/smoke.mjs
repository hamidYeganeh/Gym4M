import assert from "node:assert/strict";
import { server, stopServers } from "./local-web.mjs";
const local = process.argv.includes("--local");
async function check(origin, path, json = false) {
  const t = performance.now();
  const response = await fetch(origin + path, {
    signal: AbortSignal.timeout(12000),
    redirect: "manual",
  });
  if (
    path === "/" &&
    response.status === 307 &&
    origin.includes(local ? "15031" : "app.gym4me.ir")
  ) {
    assert.equal(response.headers.get("location"), "/discovery");
    return;
  }
  assert.equal(response.status, 200, path + " HTTP " + response.status);
  if (json) assert.ok(Array.isArray((await response.json()).items));
  else assert.match(await response.text(), /<html[^>]*>/i);
  console.log(path, Math.round(performance.now() - t) + "ms");
}
try {
  const portal = local ? await server("frontend", 15030) : "https://gym4me.ir";
  const athlete = local
    ? await server("application", 15031)
    : "https://app.gym4me.ir";
  for (const path of [
    "/",
    "/admin/auth/sign-in",
    "/business/auth/sign-in",
    "/admin/auth/otp",
    "/business/auth/otp",
  ])
    await check(portal, path);
  for (const path of ["/", "/discovery", "/discovery/clubs"])
    await check(athlete, path);
  if (!local) await check(athlete, "/api/v1/discovery/club?pageSize=1", true);
} finally {
  stopServers();
}
