import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import tsConfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";
// import { cloudflare } from "@cloudflare/vite-plugin";
import viteReact from "@vitejs/plugin-react";
import contentCollections from "@content-collections/vite";

export default defineConfig({
  server: {
    port: 3000,
  },
  plugins: [
    tsConfigPaths({
      projects: ["./tsconfig.json"],
    }),
    tanstackStart({
      // prerender: {
      //   enabled: true,
      //   autoSubfolderIndex: true,
      //   crawlLinks: true,
      //   concurrency: 10,
      //   // Only prerender marketing/static pages, not app routes
      //   filter: ({ path }) => {
      //     // Prerender these marketing pages
      //     const prerenderPaths = [
      //       "/",
      //       "/changelog",
      //       "/blog",
      //       "/docs",
      //       "/features",
      //       "/pricing",
      //       "/privacy",
      //       "/terms",
      //     ];
      //     // Check if path starts with any prerender path
      //     return prerenderPaths.some(
      //       (p) => path === p || path.startsWith(`${p}/`)
      //     );
      //   },
      // },
    }),
    // cloudflare({ viteEnvironment: { name: "ssr" } }),
    viteReact({
      babel: {
        plugins: [["babel-plugin-react-compiler", {}]],
      },
    }),
    tailwindcss(),
    contentCollections(),
  ],
});
