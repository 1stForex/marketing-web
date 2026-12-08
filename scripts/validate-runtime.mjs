import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
const lock = JSON.parse(readFileSync(path.join(root, "package-lock.json"), "utf8"));
const lockedVersion = lock.packages["node_modules/next"].version;
const installedVersion = JSON.parse(
  readFileSync(path.join(root, "node_modules/next/package.json"), "utf8")
).version;
const [major, minor, patch] = lockedVersion.split(".").map(Number);

assert(
  major === 15 && minor === 5 && patch >= 29,
  `Next.js ${lockedVersion} is below the patched 15.5.29 release; update the runtime and lockfile.`
);
assert.equal(
  pkg.dependencies.next,
  lockedVersion,
  "Pin Next.js to the tested lockfile version."
);
assert.equal(
  installedVersion,
  lockedVersion,
  "Installed Next.js differs from the lockfile; run npm ci."
);
assert.equal(
  pkg.devDependencies["eslint-config-next"],
  lockedVersion,
  "Keep Next.js ESLint configuration on the tested version."
);
const sharpVersion = sharp.versions.sharp;
const [sharpMajor, sharpMinor, sharpPatch] = sharpVersion.split(".").map(Number);
assert(
  sharpMajor > 0 || sharpMinor > 35 || (sharpMinor === 35 && sharpPatch >= 5),
  `Sharp ${sharpVersion} is below the patched 0.35.5 image-processing release.`
);
console.log(`Patched Next.js runtime validated: ${lockedVersion}.`);
