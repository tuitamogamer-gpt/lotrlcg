import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import {
  mkdir,
  mkdtemp,
  rmdir,
  unlink,
  utimes,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { scanManifest } from "../scripts/offline-scans";
import { cachedImageSource, cards, imageUrl } from "../src/game/cards";
import type { Card } from "../src/game/types";
import { parseScans } from "../src/ui/offline-collection";

const catalogue = JSON.parse(
  readFileSync("public/catalog.json", "utf8"),
) as Card[];
const byCode = Object.fromEntries(catalogue.map((c) => [c.code, c]));

test("scan revision survives cache rebuilds and detects same-size file changes", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "offline-scans-"));
  const folder = join(root, "cards");
  const file = join(folder, "fixture.B.jpg");
  const cache = join(root, "cache.json");
  await mkdir(folder);
  t.after(async () => {
    await Promise.allSettled([unlink(file), unlink(cache)]);
    await rmdir(folder);
    await rmdir(root);
  });
  const names = ["cards/thumbs/x.webp", "cards/fixture.B.jpg", "catalog.json"];
  const build = () => scanManifest(names, root, cache);
  await writeFile(file, "sample1");
  const first = await build();
  assert.deepEqual(first.files, [["/cards/fixture.B.jpg", 7]]);
  assert.deepEqual(await build(), first);
  await writeFile(cache, "{");
  assert.deepEqual(await build(), first);
  await writeFile(file, "sample2");
  await utimes(file, 1700000000, 1700000000);
  const next = await build();
  assert.deepEqual(next.files, first.files);
  assert.notEqual(next.revision, first.revision);
  await utimes(file, 1700000001, 1700000001);
  assert.deepEqual(await build(), next);
});

test("offline collection accepts only unique bundled scans with a positive byte length", () => {
  const revision = "1122334455667788";
  const files: [string, number][] = [
    ["/cards/22081.UtAM.jpg", 2],
    ["/cards/quests/on-the-trail-3a.jpg", 5],
    ["/cards/01001.png", 1],
  ];
  assert.equal(parseScans({ revision, files }).files, files);
  assert.throws(() => parseScans({ revision, files: [...files, files[0]] }));
  assert.throws(() => parseScans({ revision, files: [["/cards/x.png", 0]] }));
  for (const path of [
    "https://example.org/cards/01001.png",
    "/cards/../01001.png",
    "/cards/01001.png?v=2",
    "/audio/01001.png",
    "/cards/01001.js",
  ])
    assert.throws(() => parseScans({ revision, files: [[path, 1]] }));
});

test("library images use available local faces without changing card identities", () => {
  const existing = new Set(
    readdirSync("public/cards", { recursive: true, encoding: "utf8" }).map(
      (path) => "/cards/" + path.replaceAll("\\", "/"),
    ),
  );
  const fronts = catalogue.map(imageUrl);
  const backs = catalogue.flatMap((c) =>
    c.back_imagesrc ? [cachedImageSource(c.back_imagesrc)!] : [],
  );
  for (const path of [...fronts, ...backs]) {
    if (path.startsWith("/")) assert.ok(existing.has(path), path);
    else assert.match(path, /^https:\/\//);
  }
  assert.equal(fronts.filter((p) => p.startsWith("/cards/")).length, 3724);
  assert.equal(backs.filter((p) => p.startsWith("/cards/")).length, 652);
  for (const c of catalogue) {
    const runtime = cards[c.engine_code ?? c.code];
    if (runtime && imageUrl(runtime).startsWith("/cards/"))
      assert.ok(existing.has(imageUrl(c)), c.code);
  }
  assert.equal(imageUrl(byCode["01132"]), "/cards/rc132.jpg");
  assert.equal(imageUrl(byCode["11172"]), "/cards/11172.jpg");
  assert.equal(imageUrl(byCode["22028"]), "/cards/22028.jpg");
  assert.equal(imageUrl(byCode["22081"]), "/cards/22081.jpg");
  assert.equal(
    cachedImageSource("https://ringsdb.com/bundles/cards/22081.png"),
    "/cards/22081.UtAM.jpg",
  );
  assert.match(imageUrl(byCode["01119"]), /^https:/); // No local side A.
  assert.equal(
    cachedImageSource(byCode["01119"].back_imagesrc),
    "/cards/quests/flies-and-spiders-1b.jpg",
  );
  assert.equal(
    imageUrl(byCode["02011"]),
    "/cards/quests/the-hunt-begins-1a.jpg",
  );
  assert.equal(
    cachedImageSource(byCode["02011"].back_imagesrc),
    "/cards/quests/the-hunt-begins-1b.jpg",
  );
});
