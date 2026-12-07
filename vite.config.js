import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const publicFiles = [
  "manifest.webmanifest",
  "weather.svg",
  "icon-180.png",
  "icon-192.png",
  "icon-512.png",
  "sochi.json",
  "moscow.json",
  "petersburg.json",
];

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    {
      name: "weather-service-worker",
      apply: "build",
      generateBundle: {
        order: "post",
        handler(_options, bundle) {
          const worker = readFileSync(new URL("./src/service-worker.js", import.meta.url), "utf8");
          const version = createHash("sha256").update(worker);
          for (const file of Object.values(bundle)) {
            version.update(file.fileName).update(file.type === "asset" ? file.source : file.code);
          }
          for (const file of publicFiles) {
            version.update(readFileSync(new URL(`./public/${file}`, import.meta.url)));
          }
          const precache = [...new Set(["index.html", ...Object.keys(bundle), ...publicFiles])];
          this.emitFile({
            type: "asset",
            fileName: "sw.js",
            source: `const version = "${version.digest("hex").slice(0, 16)}";\nconst precache = ${JSON.stringify(precache)};\n${worker}`,
          });
        },
      },
    },
  ],
});
