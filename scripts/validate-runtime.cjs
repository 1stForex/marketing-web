const assert = require("node:assert/strict");
const path = require("node:path");
const root = path.join(__dirname, "..");
const pkg = require(path.join(root, "package.json"));
const lock = require(path.join(root, "package-lock.json"));
const lockedVersion = lock.packages["node_modules/next"].version;
const installedVersion = require("next/package.json").version;
const [major, minor, patch] = lockedVersion.split(".").map(Number);

assert(
  major === 15 && minor === 5 && patch >= 29,
  `Next.js ${lockedVersion} is below the patched 15.5.29 release; update the runtime and lockfile.`
);
assert.equal(pkg.dependencies.next, lockedVersion, "Pin Next.js to the tested lockfile version.");
assert.equal(installedVersion, lockedVersion, "Installed Next.js differs from the lockfile; run npm ci.");
assert.equal(pkg.devDependencies["eslint-config-next"], lockedVersion, "Keep Next.js ESLint configuration on the tested version.");
const sharpVersion = require("sharp").versions.sharp;
const [sharpMajor, sharpMinor, sharpPatch] = sharpVersion.split(".").map(Number);
assert(
  sharpMajor > 0 || sharpMinor > 35 || (sharpMinor === 35 && sharpPatch >= 5),
  `Sharp ${sharpVersion} is below the patched 0.35.5 image-processing release.`
);
console.log(`Patched Next.js runtime validated: ${lockedVersion}.`);
