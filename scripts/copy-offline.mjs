/**
 * Copies the offline USB bundle (start.bat, README.md) into dist/ after a
 * build. `astro build` clears dist/, so the launcher cannot live there alone.
 *
 * Source: offline-src/ (gitignored, kept on this machine).
 */
import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const src = join(root, "offline-src")
const out = join(root, "dist")

if (!existsSync(src)) {
  console.log(`offline bundle: ${src} not found, skipped`)
  process.exit(0)
}

mkdirSync(out, { recursive: true })
for (const name of readdirSync(src)) {
  cpSync(join(src, name), join(out, name), { force: true })
}
console.log(
  `offline bundle: copied ${readdirSync(src).length} file(s) into dist/`
)
