#!/usr/bin/env node
/**
 * USER_GUIDE.md → public/manual/index.html (+ 이미지 복사)
 * 의존성 없음. 마크다운 변환은 npx marked@15.
 */
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MANUAL_DIR = path.resolve(ROOT, "..", "manual", "docs", "manual");
const MD_PATH = path.join(MANUAL_DIR, "USER_GUIDE.md");
const SRC_IMAGES = path.join(MANUAL_DIR, "images");
const OUT_DIR = path.join(ROOT, "public", "manual");
const OUT_HTML = path.join(OUT_DIR, "index.html");
const OUT_IMAGES = path.join(OUT_DIR, "images");

const SITE_CSS = `
    :root {
      color-scheme: light dark;
      --bg: #f4f7fb;
      --card: #ffffff;
      --text: #1a2332;
      --muted: #5c6b7f;
      --accent: #5b9fd4;
      --accent-hover: #4a8fc4;
      --accent-soft: #e8f2fa;
      --border: #dde5ef;
      --shadow: 0 12px 40px rgba(26, 35, 50, 0.08);
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #121820;
        --card: #1c2430;
        --text: #eef2f7;
        --muted: #9aa8b8;
        --accent: #6eb0e0;
        --accent-hover: #8bc4eb;
        --accent-soft: #243040;
        --border: #2e3a4a;
        --shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      padding: 1.25rem 1rem 3rem;
      font-family: system-ui, "Malgun Gothic", sans-serif;
      font-size: 16px;
      line-height: 1.65;
      color: var(--text);
      background: var(--bg);
    }
    a { color: var(--accent); }
    a:hover { color: var(--accent-hover); }
    a:focus-visible {
      outline: 2px solid var(--accent);
      outline-offset: 2px;
    }
    .site-header {
      max-width: 760px;
      margin: 0 auto 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .site-header img {
      width: 40px;
      height: 40px;
      border-radius: 10px;
    }
    .site-header h1 {
      margin: 0;
      flex: 1;
      font-size: 1.15rem;
      font-weight: 700;
      min-width: 12rem;
    }
    .back-link {
      font-size: 0.875rem;
      text-decoration: none;
      color: var(--muted);
    }
    .back-link:hover { color: var(--accent); }
    .page {
      max-width: 760px;
      margin: 0 auto;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 1.5rem 1.35rem 2rem;
      box-shadow: var(--shadow);
    }
    nav.toc {
      margin-bottom: 1.75rem;
      padding: 1rem 1.1rem;
      background: var(--accent-soft);
      border-radius: 12px;
      font-size: 0.9rem;
    }
    nav.toc .toc-title {
      margin: 0 0 0.65rem;
      font-size: 0.95rem;
      font-weight: 700;
    }
    nav.toc ul {
      margin: 0;
      padding-left: 1.1rem;
    }
    nav.toc > ul { padding-left: 0; list-style: none; }
    nav.toc > ul > li { margin-bottom: 0.35rem; }
    nav.toc li ul {
      margin-top: 0.25rem;
      font-size: 0.85rem;
    }
    nav.toc a { text-decoration: none; }
    nav.toc a:hover { text-decoration: underline; }
    .content h2 {
      margin: 2rem 0 0.75rem;
      font-size: 1.25rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      padding-top: 0.5rem;
      border-top: 1px solid var(--border);
    }
    .content h2:first-child { border-top: none; margin-top: 0; padding-top: 0; }
    .content h3 {
      margin: 1.35rem 0 0.5rem;
      font-size: 1.05rem;
      font-weight: 600;
    }
    .content p { margin: 0.65rem 0; }
    .content hr {
      border: none;
      border-top: 1px solid var(--border);
      margin: 1.5rem 0;
    }
    .content ul, .content ol {
      margin: 0.5rem 0 0.75rem;
      padding-left: 1.35rem;
    }
    .content li { margin-bottom: 0.35rem; }
    .content li ul, .content li ol { margin-top: 0.25rem; }
    .content strong { font-weight: 600; }
    .content code {
      font-family: ui-monospace, "Cascadia Code", Consolas, monospace;
      font-size: 0.88em;
      background: var(--accent-soft);
      padding: 0.12em 0.35em;
      border-radius: 4px;
    }
    .content pre {
      overflow-x: auto;
      padding: 0.85rem 1rem;
      background: var(--accent-soft);
      border-radius: 10px;
      font-size: 0.85rem;
    }
    .content pre code { background: none; padding: 0; }
    .content blockquote {
      margin: 0.75rem 0;
      padding: 0.35rem 0 0.35rem 1rem;
      border-left: 3px solid var(--accent);
      color: var(--muted);
    }
    .content table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.9rem;
      margin: 0.75rem 0 1rem;
    }
    .content th, .content td {
      border: 1px solid var(--border);
      padding: 0.45rem 0.55rem;
      text-align: left;
    }
    .content th { background: var(--accent-soft); font-weight: 600; }
    .content .manual-img {
      display: block;
      max-width: 100%;
      height: auto;
      margin: 1rem auto;
      border-radius: 12px;
      box-shadow: var(--shadow);
    }
    .content .img-narrow {
      max-width: 360px;
    }
    .content .img-wide {
      max-width: 100%;
    }
    .content .img-svg {
      max-width: 120px;
      width: 120px;
      height: auto;
      box-shadow: none;
    }
`;

function readPngWidth(filePath) {
  const buf = readFileSync(filePath);
  if (buf.length < 24) return 0;
  const sig = buf.readUInt32BE(0);
  if (sig !== 0x89504e47) return 0;
  return buf.readUInt32BE(16);
}

function slugify(text) {
  const t = text
    .replace(/`/g, "")
    .replace(/\*\*/g, "")
    .trim();
  let slug = t
    .replace(/\s+/g, "-")
    .replace(/\.(\s|$)/g, "-")
    .replace(/[·（）()「」『』:：,，!?？!]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  if (!slug) slug = "section";
  return slug;
}

function uniqueId(text, used) {
  let base = slugify(text);
  let id = base;
  let n = 2;
  while (used.has(id)) {
    id = `${base}-${n}`;
    n += 1;
  }
  used.add(id);
  return id;
}

function extractHeadings(md) {
  const toc = [];
  let current = null;
  for (const line of md.split("\n")) {
    const h2 = line.match(/^## (.+)$/);
    const h3 = line.match(/^### (.+)$/);
    if (h2) {
      current = { text: h2[1].trim(), children: [] };
      toc.push(current);
    } else if (h3 && current) {
      current.children.push({ text: h3[1].trim() });
    }
  }
  return toc;
}

function assignIds(toc) {
  const used = new Set();
  for (const h2 of toc) {
    h2.id = uniqueId(h2.text, used);
    for (const h3 of h2.children) {
      h3.id = uniqueId(h3.text, used);
    }
  }
}

function renderToc(toc) {
  const parts = ['<nav class="toc" aria-label="목차">', '<p class="toc-title">목차</p>', "<ul>"];
  for (const h2 of toc) {
    parts.push(`<li><a href="#${h2.id}">${escapeHtml(h2.text)}</a>`);
    if (h2.children.length) {
      parts.push("<ul>");
      for (const h3 of h2.children) {
        parts.push(`<li><a href="#${h3.id}">${escapeHtml(h3.text)}</a></li>`);
      }
      parts.push("</ul>");
    }
    parts.push("</li>");
  }
  parts.push("</ul></nav>");
  return parts.join("\n");
}

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripTopH1(md) {
  const lines = md.split("\n");
  if (lines[0]?.startsWith("# ")) {
    let i = 1;
    while (i < lines.length && lines[i].trim() === "") i += 1;
    return lines.slice(i).join("\n");
  }
  return md;
}

function runMarked(md) {
  const result = spawnSync("npx", ["--yes", "marked@15", "--gfm", "--breaks"], {
    input: md,
    encoding: "utf8",
    shell: true,
    cwd: ROOT,
    maxBuffer: 10 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`marked failed: ${result.stderr || result.stdout}`);
  }
  return result.stdout;
}

function injectHeadingIds(html, toc) {
  let h2i = 0;
  let h3i = 0;
  let curH2 = null;
  return html.replace(/<h([23])>([\s\S]*?)<\/h\1>/g, (full, level, inner) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    if (level === "2") {
      curH2 = toc[h2i];
      const id = curH2?.id ?? slugify(plain);
      h2i += 1;
      h3i = 0;
      return `<h2 id="${id}">${inner}</h2>`;
    }
    const h3 = curH2?.children[h3i];
    const id = h3?.id ?? slugify(plain);
    h3i += 1;
    return `<h3 id="${id}">${inner}</h3>`;
  });
}

function classifyImages(html, pngWidths) {
  return html.replace(/<img\s+([^>]*?)>/gi, (tag, attrs) => {
    const srcM = attrs.match(/\bsrc="images\/([^"]+)"/i);
    if (!srcM) return tag;
    const file = srcM[1];
    const classes = ["manual-img"];
    if (file.toLowerCase().endsWith(".svg")) {
      classes.push("img-svg");
    } else if (file.toLowerCase().endsWith(".png")) {
      const w = pngWidths[file] ?? 0;
      classes.push(w > 700 ? "img-wide" : "img-narrow");
    }
    if (/\bclass="/i.test(attrs)) {
      return tag.replace(/\bclass="([^"]*)"/i, (_, c) => `class="${c} ${classes.join(" ")}"`);
    }
    return `<img class="${classes.join(" ")}" ${attrs}>`;
  });
}

function syncImages() {
  mkdirSync(OUT_IMAGES, { recursive: true });
  if (existsSync(OUT_IMAGES)) {
    for (const name of readdirSync(OUT_IMAGES)) {
      rmSync(path.join(OUT_IMAGES, name), { force: true });
    }
  }
  const pngWidths = {};
  let count = 0;
  for (const name of readdirSync(SRC_IMAGES)) {
    if (!/\.(png|svg)$/i.test(name)) continue;
    const src = path.join(SRC_IMAGES, name);
    const dest = path.join(OUT_IMAGES, name);
    copyFileSync(src, dest);
    count += 1;
    if (name.toLowerCase().endsWith(".png")) {
      pngWidths[name] = readPngWidth(src);
    }
  }
  return { count, pngWidths };
}

function verifyImageRefs(html) {
  const refs = [...html.matchAll(/src="images\/([^"]+)"/g)].map((m) => m[1]);
  const unique = [...new Set(refs)];
  const missing = unique.filter((f) => !existsSync(path.join(OUT_IMAGES, f)));
  const ok = missing.length === 0;
  return { refs: unique.length, missing, ok };
}

function build() {
  if (!existsSync(MD_PATH)) {
    throw new Error(`매뉴얼 원본 없음: ${MD_PATH}`);
  }
  const rawMd = readFileSync(MD_PATH, "utf8");
  const md = stripTopH1(rawMd);
  const toc = extractHeadings(md);
  assignIds(toc);

  const { count: imageCount, pngWidths } = syncImages();
  let bodyHtml = runMarked(md);
  bodyHtml = injectHeadingIds(bodyHtml, toc);
  bodyHtml = classifyImages(bodyHtml, pngWidths);

  const tocHtml = renderToc(toc);
  const html = `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>나만의행정실 사용설명서</title>
  <meta name="description" content="나만의행정실(GoodayEdu) 위젯 설치, 퇴근 카운트다운, 일정, 급식, 앱·사이트·문서 사용 방법 안내.">
  <meta property="og:title" content="나만의행정실 사용설명서">
  <meta property="og:description" content="학교 근무자를 위한 바탕화면 위젯 사용설명서 — 설치부터 일정·급식·앱·문서까지.">
  <meta property="og:image" content="/icon.png">
  <meta property="og:type" content="website">
  <link rel="icon" href="/icon.png" type="image/png">
  <style>${SITE_CSS}</style>
</head>
<body>
  <header class="site-header">
    <img src="/icon.png" width="40" height="40" alt="">
    <h1>나만의행정실 사용설명서</h1>
    <a class="back-link" href="/">← 내려받기</a>
  </header>
  <main class="page">
    ${tocHtml}
    <article class="content">
${bodyHtml}
    </article>
  </main>
</body>
</html>
`;

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_HTML, html, "utf8");

  const check = verifyImageRefs(html);
  console.log(`Wrote ${OUT_HTML}`);
  console.log(`Images copied: ${imageCount} files → ${OUT_IMAGES}`);
  console.log(`PNG width classes: wide (>700px) = ${Object.entries(pngWidths).filter(([, w]) => w > 700).map(([f]) => f).join(", ") || "(none)"}`);
  console.log(`Image refs in HTML: ${check.refs}`);
  if (check.ok) {
    console.log("Image path check: OK (all referenced files exist)");
  } else {
    console.error("Image path check: MISSING:", check.missing.join(", "));
    process.exitCode = 1;
  }
}

build();