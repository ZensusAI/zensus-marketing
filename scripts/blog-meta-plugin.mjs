import { readFile } from "node:fs/promises";

const META_BLOCK = /^export const meta = \{[\s\S]*?\n\};?$/m;

/** The `export const meta = {...}` block of a post, on its own. */
export function metaSource(source, file) {
  const block = source.match(META_BLOCK)?.[0];
  if (!block) throw new Error(`[blog-meta] ${file}: no "export const meta = {" block found`);
  return `${block}\n`;
}

/**
 * Lets the app import a post's metadata without its article: `<post>.mdx?meta`
 * loads only the meta block. src/lib/blog.ts lists every post this way and
 * loads an article only when it is opened, so a reader does not download the
 * text of the whole blog. Must come before the MDX plugin, which compiles the
 * block this returns.
 */
export function blogMeta() {
  return {
    name: "blog-meta",
    enforce: "pre",
    async load(id) {
      const [file, query] = id.split("?");
      if (query !== "meta" || !file.endsWith(".mdx")) return null;
      return { code: metaSource(await readFile(file, "utf-8"), file), map: null };
    },
  };
}
