import { cp, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

const projectRoot = process.cwd();
const openNextRoot = join(projectRoot, ".open-next");
const distRoot = join(projectRoot, "dist");
const serverTarget = join(distRoot, "server");
const clientTarget = join(distRoot, "client");

await rm(serverTarget, { recursive: true, force: true });
await rm(clientTarget, { recursive: true, force: true });
await mkdir(serverTarget, { recursive: true });
await mkdir(clientTarget, { recursive: true });

await cp(openNextRoot, serverTarget, { recursive: true });
await rm(join(serverTarget, "assets"), { recursive: true, force: true });
await cp(join(openNextRoot, "assets"), clientTarget, { recursive: true });
await cp(join(openNextRoot, "worker.js"), join(serverTarget, "index.js"));

console.log("Sites deployment output prepared in dist/.");
