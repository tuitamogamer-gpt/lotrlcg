import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

type Fingerprint = {
  size: number;
  mtimeMs: number;
  ctimeMs: number;
  hash: string;
};

/** Only the public names, sizes and content digests determine the version.
 * Local file timestamps let repeated builds skip unchanged scan bytes. */
export async function scanManifest(
  publicFiles: string[],
  root = "public",
  cachePath = "node_modules/.cache/lotrlcg-scans.json",
) {
  let previous: Record<string, Fingerprint> = {};
  try {
    previous = JSON.parse(await readFile(cachePath, "utf8")) ?? {};
  } catch {
    // First build or interrupted cache write.
  }
  const paths = publicFiles
    .filter((path) => /^cards\/(?:quests\/)?[\w.-]+\.(jpg|png)$/.test(path))
    .sort();
  const current: Record<string, Fingerprint> = {};
  const files: [string, number][] = [];
  const version = createHash("sha256");
  for (let i = 0; i < paths.length; i += 12) {
    const batch = await Promise.all(
      paths.slice(i, i + 12).map(async (path) => {
        const file = join(root, path);
        const { size, mtimeMs, ctimeMs } = await stat(file);
        const cached = previous[path];
        const hash =
          cached?.size === size &&
          cached.mtimeMs === mtimeMs &&
          cached.ctimeMs === ctimeMs &&
          /^[0-9a-f]{64}$/.test(cached.hash)
            ? cached.hash
            : createHash("sha256")
                .update(await readFile(file))
                .digest("hex");
        return { path, size, mtimeMs, ctimeMs, hash };
      }),
    );
    for (const { path, ...entry } of batch) {
      current[path] = entry;
      files.push(["/" + path, entry.size]);
      version.update(JSON.stringify([path, entry.size, entry.hash]));
    }
  }
  try {
    await mkdir(dirname(cachePath), { recursive: true });
    await writeFile(cachePath, JSON.stringify(current));
  } catch {
    // A read-only build environment can still emit the same manifest.
  }
  return { revision: version.digest("hex").slice(0, 16), files };
}
