/*
 * Copyright (c) 2026 ROKCT INTELLIGENCE (PTY) LTD
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU Affero General Public License as published
 * by the Free Software Foundation, version 3.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU Affero General Public License for more details.
 *
 * You should have received a copy of the GNU Affero General Public License
 * along with this program. If not, see <https://www.gnu.org/licenses/>.
 */

// Fetches this site's own pictures of its first screen while the site is
// built (base_sdk 1.83.0). Ray, 2026-12-26: "Why don't those pictures not
// fetch during build and keep as files not in memory?", then "Do them all".
// A shell runs it in its npm `prebuild`, after scripts/compose.sh, naming
// its own repo:
//
//   node scripts/site-shots-fetch.mjs RokctAI/<shell>
//
// It reads the repo's `site-shots` branch over git, checks the manifest and
// every picture by the rules in components/custom/landing/site-shots.ts, and
// writes the seven files to public/site-shots/. Next serves a public file
// ahead of a route, so the addresses, the bytes and the manifest stay what
// app/site-shots/[file]/route.ts would have answered (the Cortex portfolio
// reads them from each client's live site), but the running site reads
// nothing from GitHub and keeps no picture in memory. A shell that doesn't
// run it keeps the route, as before.
//
// A new set is taken on every push to main, so the build that follows the
// push brings it.
//
// Nothing half done: when the branch can't be read after a few tries, or a
// file isn't what the manifest says, the build stops here and says which
// one; the site that is live stays as it is. A repo with no `site-shots`
// branch yet isn't a fault: nothing is written and the route answers.
//
//   SITE_SHOTS_GIT_ORIGIN   where the repos are (default https://github.com)

import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "public/site-shots");
const TRIES = 4;

// The same rules the route uses (Node runs the TypeScript file as it is).
const shots = await import(pathToFileURL(path.join(ROOT, "components/custom/landing/site-shots.ts")).href);
const origin = process.env.SITE_SHOTS_GIT_ORIGIN?.trim() || "https://github.com";
const pause = Number(process.env.SITE_SHOTS_RETRY_MS) || 3000;

const run = promisify(execFile);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// git may tidy a clone up in the background once a command is done (`git maintenance run --auto --detach`). Then it still
// writes there while the folder is taken away below, and a build can stop on that (usesticks.com, 28 December 2026).
const NO_TIDYING = ["-c", "maintenance.auto=false", "-c", "gc.auto=0"];
const git = (...args) => run("git", [...NO_TIDYING, ...args], { timeout: 120000, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } });

async function tries(url, work) {
  let last;
  for (let i = 0; i < TRIES; i++) {
    if (i) await wait(pause * 2 ** (i - 1));
    try {
      return await work();
    } catch (error) {
      last = String(error?.stderr || error?.message || error).trim().split("\n").at(-1);
    }
  }
  throw new Error(`${url}: ${last}, after ${TRIES} tries`);
}

async function main(repo, dir) {
  if (!shots.resolveSiteShotsRepo({ SITE_SHOTS_REPO: repo })) {
    throw new Error("name this site's own repo: node scripts/site-shots-fetch.mjs RokctAI/<shell>");
  }
  const url = `${origin}/${repo}`;
  const { stdout } = await tries(url, () => git("ls-remote", "--heads", url, shots.SITE_SHOTS_BRANCH));
  if (!stdout.trim()) {
    await rm(OUT, { recursive: true, force: true });
    console.log(`[site-shots] ${repo} has no ${shots.SITE_SHOTS_BRANCH} branch yet; nothing to fetch`);
    return;
  }
  const checkout = path.join(dir, "branch");
  await tries(url, async () => {
    await rm(checkout, { recursive: true, force: true });
    await git("clone", "-q", "--depth", "1", "--branch", shots.SITE_SHOTS_BRANCH, url, checkout);
  });
  const parsed = shots.parseSiteShotsManifest(
    JSON.parse(await readFile(path.join(checkout, shots.SITE_SHOTS_MANIFEST), "utf8")),
    repo,
  );
  if (!parsed.ok) throw new Error(`manifest rejected (${parsed.reason})`);
  const manifest = parsed.value;
  const fresh = `${OUT}.new`;
  await rm(fresh, { recursive: true, force: true });
  await mkdir(fresh, { recursive: true });
  for (const file of Object.keys(shots.SITE_SHOT_FILES)) {
    const checked = shots.checkSiteShot(file, await readFile(path.join(checkout, manifest.dir, file)), manifest);
    if (!checked.ok) throw new Error(checked.reason);
    await writeFile(path.join(fresh, file), checked.value);
  }
  // The very words the route answers.
  await writeFile(path.join(fresh, shots.SITE_SHOTS_MANIFEST), JSON.stringify(manifest));
  await rm(OUT, { recursive: true, force: true });
  await rename(fresh, OUT);
  console.log(`[site-shots] ${repo}: 6 pictures of ${manifest.commit.slice(0, 7)} ready as files`);
}

const dir = await mkdtemp(path.join(tmpdir(), "site-shots-"));
try {
  await main(process.argv[2] ?? "", dir);
} catch (error) {
  await rm(`${OUT}.new`, { recursive: true, force: true });
  console.error(`[site-shots] This site's own pictures could not be fetched, so this build stops and the live site stays as it is.\n[site-shots] ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
} finally {
  // The pictures are in place by now: a temporary folder that won't go is no reason to stop the build.
  await rm(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }).catch((error) => console.warn(`[site-shots] ${dir} is left behind: ${error.message}`));
}
