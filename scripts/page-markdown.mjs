// Markdown twins of the prerendered pages, for AI agents and other tools that
// read text rather than HTML. scripts/prerender.mjs calls these for every
// route: it writes <route>.md beside the HTML (/ becomes /index.md) and adds a
// <link rel="alternate" type="text/markdown"> to the page's head.
//
// The Markdown is converted from the same rendered DOM the HTML snapshot is
// taken from, so it says exactly what a visitor can read, never more (Google's
// spam policies treat content shown only to machines as cloaking). Only <main>
// is converted: the navbar and footer repeat on every page and say nothing
// about this one.

/** Where a route's Markdown twin is served: "/" -> "/index.md", "/pricing" -> "/pricing.md". */
export function markdownPath(route) {
  return route === "/" ? "/index.md" : `${route.replace(/\/$/, "")}.md`;
}

/**
 * Runs inside the page (page.evaluate), so it must be self-contained: no
 * imports, no closures over module scope. Returns Markdown for <main>.
 * `site` is SITE_URL, used to make site-relative links absolute, because a
 * Markdown file is often read away from the site it came from.
 */
export function domToMarkdown(site) {
  const main = document.querySelector("main");
  if (!main) return "";

  // Collapsed disclosure panels (the blog FAQ) keep their text in the DOM
  // with aria-hidden while closed. A visitor opens them with one click, and
  // Google counts that text as page content, so it stays in the Markdown.
  const controlled = new Set(
    [...document.querySelectorAll("[aria-controls]")].flatMap((el) => el.getAttribute("aria-controls").split(/\s+/)),
  );
  const insideDisclosure = (el) => {
    for (let n = el, i = 0; n && i < 3; n = n.parentElement, i++) if (n.id && controlled.has(n.id)) return true;
    return false;
  };
  const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "CANVAS", "IFRAME", "NAV", "FORM", "INPUT", "SELECT", "TEXTAREA", "OPTION"]);
  const skipped = (el) => {
    if (SKIP.has(el.tagName.toUpperCase())) return true;
    if (el.hasAttribute("hidden")) return true;
    if (el.classList.contains("sr-only")) return true;
    if (el.getAttribute("aria-hidden") === "true" && !insideDisclosure(el)) return true;
    const style = getComputedStyle(el);
    return style.display === "none" || style.visibility === "hidden";
  };
  const abs = (href) => {
    try {
      const u = new URL(href, location.href);
      return u.origin === location.origin ? site + u.pathname + u.search + u.hash : u.href;
    } catch {
      return href;
    }
  };
  const squash = (s) => s.replace(/\s+/g, " ");
  const escapeCell = (s) => s.replace(/\|/g, "\\|").trim();

  /** Inline content of a node, as one line. */
  function inline(node) {
    if (node.nodeType === Node.TEXT_NODE) return squash(node.textContent);
    if (node.nodeType !== Node.ELEMENT_NODE || skipped(node)) return "";
    const tag = node.tagName.toUpperCase();
    const inner = () => [...node.childNodes].map(inline).join("");
    switch (tag) {
      case "BR":
        return "\n";
      case "STRONG":
      case "B": {
        const t = inner().trim();
        return t ? `**${t}**` : "";
      }
      case "EM":
      case "I": {
        const t = inner().trim();
        return t ? `_${t}_` : "";
      }
      // Exponents and indices carry meaning in formulas: (50,000 / 40,000)^(1/4)
      // must not flatten into "(50,000 / 40,000)1/4".
      case "SUP": {
        const t = inner().trim();
        return t ? `^(${t})` : "";
      }
      case "SUB": {
        const t = inner().trim();
        return t ? `_(${t})` : "";
      }
      // Formulas keep the LaTeX they were written in (KaTeX stores it beside the
      // MathML); flattened, a fraction would lose its division.
      case "MATH": {
        const tex = node.querySelector("annotation")?.textContent;
        return tex ? `$$ ${squash(tex).trim()} $$` : squash(node.textContent);
      }
      case "CODE":
        return `\`${node.textContent}\``;
      case "A": {
        const t = inner().trim();
        const href = node.getAttribute("href");
        if (!t) return "";
        if (!href || href.startsWith("#") || href.startsWith("javascript:")) return t;
        return `[${t}](${abs(href)})`;
      }
      case "IMG": {
        const alt = (node.getAttribute("alt") || "").trim();
        const src = node.getAttribute("src") || "";
        // Inline data: logos are decoration; their alt names the brand.
        if (src.startsWith("data:")) return alt ? ` ${alt} ` : "";
        return alt ? `![${alt}](${abs(src)})` : "";
      }
      case "BUTTON":
        // Buttons are controls, not content, except where a heading is a button
        // (the FAQ questions).
        return node.closest("h1,h2,h3,h4,h5,h6") ? inner() : "";
      default: {
        // An inline-block or inline-flex box (a button-like link, a badge)
        // sits apart from its neighbours visually; keep a space either side.
        const display = getComputedStyle(node).display;
        return display.startsWith("inline-") ? ` ${inner()} ` : inner();
      }
    }
  }

  const BLOCK = new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "TABLE", "FIGURE", "FIGCAPTION", "BLOCKQUOTE", "PRE", "HR", "DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "ASIDE", "DL", "DT", "DD", "DETAILS", "SUMMARY", "FIELDSET", "LEGEND", "PICTURE"]);
  const BLOCK_DISPLAY = new Set(["block", "flex", "grid", "table", "list-item", "flow-root"]);
  // A block is a block tag, or any element the page lays out as one (a span
  // set to display:block reads as its own line, so it is not glued to the next).
  // Images and buttons stay inline whatever their display (Tailwind's reset
  // makes every img display:block).
  const isBlock = (el) => {
    const tag = el.tagName.toUpperCase();
    if (tag === "IMG" || tag === "BUTTON") return false;
    return BLOCK.has(tag) || BLOCK_DISPLAY.has(getComputedStyle(el).display);
  };

  function table(el) {
    const rows = [...el.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => escapeCell(inline(c))));
    if (!rows.length) return [];
    const width = Math.max(...rows.map((r) => r.length));
    const pad = (r) => [...r, ...Array(width - r.length).fill("")];
    const out = [`| ${pad(rows[0]).join(" | ")} |`, `| ${Array(width).fill("---").join(" | ")} |`, ...rows.slice(1).map((r) => `| ${pad(r).join(" | ")} |`)];
    const caption = el.querySelector("caption");
    return caption ? [out.join("\n"), `_${squash(caption.textContent).trim()}_`] : [out.join("\n")];
  }

  function list(el, depth) {
    const ordered = el.tagName.toUpperCase() === "OL";
    const lines = [];
    let n = 1;
    for (const li of el.children) {
      if (li.tagName.toUpperCase() !== "LI" || skipped(li)) continue;
      const own = [...li.childNodes].filter((c) => !(c.nodeType === 1 && ["UL", "OL"].includes(c.tagName.toUpperCase())));
      const text = blocksOf(own).join(" ").replace(/\n+/g, " ").trim();
      lines.push(`${"  ".repeat(depth)}${ordered ? `${n++}.` : "-"} ${text}`);
      for (const sub of li.children) if (["UL", "OL"].includes(sub.tagName.toUpperCase()) && !skipped(sub)) lines.push(...list(sub, depth + 1));
    }
    return lines.length ? [lines.join("\n")] : [];
  }

  /** Markdown blocks for a list of nodes. Inline runs between blocks become paragraphs. */
  function blocksOf(nodes) {
    const out = [];
    let run = "";
    const flush = () => {
      const t = run.replace(/[ \t]+\n/g, "\n").replace(/ {2,}/g, " ").trim();
      if (t) out.push(t);
      run = "";
    };
    for (const node of nodes) {
      if (node.nodeType === Node.ELEMENT_NODE && skipped(node)) continue;
      const tag = node.nodeType === Node.ELEMENT_NODE ? node.tagName.toUpperCase() : "";
      if (!tag || !isBlock(node)) {
        run += inline(node);
        continue;
      }
      flush();
      out.push(...block(node));
    }
    flush();
    return out;
  }

  function block(el) {
    const tag = el.tagName.toUpperCase();
    if (/^H[1-6]$/.test(tag)) {
      const t = squash(inline(el)).trim();
      return t ? [`${"#".repeat(Number(tag[1]))} ${t}`] : [];
    }
    if (tag === "UL" || tag === "OL") return list(el, 0);
    if (tag === "TABLE") return table(el);
    if (tag === "HR") return ["---"];
    if (tag === "PRE") return ["```\n" + el.textContent.replace(/\n$/, "") + "\n```"];
    if (tag === "BLOCKQUOTE") return blocksOf([...el.childNodes]).map((b) => b.split("\n").map((l) => `> ${l}`).join("\n"));
    if (tag === "FIGCAPTION") {
      const parts = blocksOf([...el.childNodes]);
      return parts.length === 1 && !parts[0].includes("\n") ? [`_${parts[0]}_`] : parts;
    }
    if (tag === "A") {
      // A card that links somewhere: its blocks, with the first (usually the
      // card's title) carrying the link.
      const inner = blocksOf([...el.childNodes]);
      const href = el.getAttribute("href");
      if (!href || !inner.length || href.startsWith("#")) return inner;
      const i = Math.max(0, inner.findIndex((b) => /^#{1,6} /.test(b)));
      const m = inner[i].match(/^(#{1,6} )?([\s\S]*)$/);
      const logo = m[2].match(/^!\[([^\]]+)\]\([^)]*\)$/);
      if (logo) inner[i] = `[${logo[1]}](${abs(href)})`;
      else if (!m[2].includes("](")) inner[i] = `${m[1] ?? ""}[${m[2]}](${abs(href)})`;
      return inner;
    }
    return blocksOf([...el.childNodes]);
  }

  let md = blocksOf([...main.childNodes]).join("\n\n");
  // Start with the page's H1 (agents and the ora check expect a top-level heading
  // first). Anything above it, such as an eyebrow label, follows it instead.
  const h1 = md.match(/^# .+$/m);
  if (h1 && md.indexOf(h1[0]) > 0) md = `${h1[0]}\n\n${md.replace(h1[0], "").trim()}`;
  return md.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
