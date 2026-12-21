import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "offline-game",
      apply: "build",
      generateBundle: {
        order: "post",
        handler(_, bundle) {
          // Keep lazy routes (library, builder and effects) available offline.
          // Full-resolution card scans are deliberately outside the download.
          const assets = Object.keys(bundle).filter((name) =>
            /^assets\/.+\.(js|css|woff2)$/.test(name),
          );
          const shared = readdirSync("public", {
            recursive: true,
            encoding: "utf8",
          })
            .map((name) => name.replaceAll("\\", "/"))
            .filter((name) =>
              /^(?:[^/]+\.json|favicon\.svg|(?:art|audio|fonts|motion|cards\/thumbs)\/.+\.(?:webp|png|svg|mp3|mp4|woff2))$/.test(
                name,
              ),
            );
          const files = ["index.html", ...assets.sort(), ...shared.sort()];
          const template = readFileSync("src/offline-worker.js", "utf8");
          const hash = createHash("sha256")
            .update(template)
            .update(JSON.stringify(files));
          for (const name of shared)
            hash.update(readFileSync(join("public", name)));
          const html = bundle["index.html"];
          if (html?.type === "asset") hash.update(html.source);
          const revision = hash.digest("hex").slice(0, 16);
          this.emitFile({
            type: "asset",
            fileName: "offline.js",
            source: `const revision = "${revision}";\nconst files = ${JSON.stringify(files)};\n${template}`,
          });
        },
      },
    },
  ],
  server: { port: 5173, strictPort: true },
  build: {
    // Framework code changes rarely; keeping it in its own chunks lets
    // returning players reuse it from cache while the game code updates.
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "react",
              test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            },
            { name: "motion", test: /node_modules[\\/]motion/ },
            { name: "icons", test: /node_modules[\\/]@phosphor-icons/ },
            { name: "card-data", test: /src[\\/]data[\\/]/ },
          ],
        },
      },
    },
  },
});
