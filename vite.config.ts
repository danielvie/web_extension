import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import webExtension from "vite-plugin-web-extension";
import manifest from "./manifest.json";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
    plugins: [
        tailwindcss(),
        svelte(),
        webExtension({
            manifest: () => {
                const newManifest = JSON.parse(JSON.stringify(manifest));
                if (process.env.TARGET_BROWSER === "firefox") {
                    newManifest.background = {
                        scripts: ["src/background.ts"],
                    };
                }
                return newManifest;
            },
            browser: process.env.TARGET_BROWSER || "chrome",
            additionalInputs: [],
        }),
    ],
    build: {
        outDir: `dist/${process.env.TARGET_BROWSER || "chrome"}`,
    },
});
