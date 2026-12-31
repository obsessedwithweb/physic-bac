// @ts-check

import mdx from "@astrojs/mdx"
import { unified } from "@astrojs/markdown-remark"
import react from "@astrojs/react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import rehypeKatex from "rehype-katex"
import remarkMath from "remark-math"

// https://astro.build/config
export default defineConfig({
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [rehypeKatex],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
    css: {
      transformer: "lightningcss",
      lightningcss: {
        targets: {
          chrome: 109 << 16,
          edge: 109 << 16,
        },
      },
    },
    build: {
      cssMinify: "lightningcss",
    },
  },
  integrations: [react(), mdx()],
})
