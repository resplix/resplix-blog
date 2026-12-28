import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const postDir = path.join(root, 'posts');
const esc = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

function parsePost(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error('Post is missing YAML frontmatter');
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (field) meta[field[1]] = field[2].replace(/^['"]|['"]$/g, '');
  }
  if (!meta.title || !meta.slug || !meta.summary) throw new Error('Post needs title, slug, and summary fields');
  return { meta, body: match[2].trim() };
}

function inline(markdown) {
  return esc(markdown)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" rel="noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/(?<!\*)\*([^*]+)\*(?!\*)/g, '<em>$1</em>');
}

function markdown(source) {
  const lines = source.split(/\r?\n/);
  const html = [];
  let paragraph = [];
  let list = [];
  const flushParagraph = () => { if (paragraph.length) html.push(`<p>${inline(paragraph.join(' '))}</p>`); paragraph = []; };
  const flushList = () => { if (list.length) html.push(`<ul>${list.map((item) => `<li>${inline(item)}</li>`).join('')}</ul>`); list = []; };
  for (const line of lines) {
    if (/^\s*$/.test(line)) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{2,4})\s+(.+)$/);
    const quote = line.match(/^>\s?(.*)$/);
    const item = line.match(/^[-*]\s+(.+)$/);
    if (heading) { flushParagraph(); flushList(); const level = heading[1].length; html.push(`<h${level}>${inline(heading[2])}</h${level}>`); }
    else if (quote) { flushParagraph(); flushList(); html.push(`<blockquote>${inline(quote[1])}</blockquote>`); }
    else if (item) { flushParagraph(); list.push(item[1]); }
    else { flushList(); paragraph.push(line.trim()); }
  }
  flushParagraph(); flushList();
  return html.join('\n');
}

function shell(title, description, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><link rel="icon" href="/assets/resplix-logo.png"><link rel="stylesheet" href="/style.css"><title>${esc(title)} · Resplix Blog</title></head><body><header class="top"><a class="brand" href="/"><img src="/assets/resplix-logo.png" alt=""><span>RESPLIX <small>ENGINEERING NOTES</small></span></a><nav><a href="https://resplix.com">Resplix</a><a href="https://docs.resplix.com">Docs</a><a href="https://github.com/resplix/resplix-blog">Source</a></nav></header>${body}<footer><a href="https://resplix.com">Resplix</a><span>Systems writing, published in the open.</span></footer></body></html>`;
}

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'assets'), { recursive: true });
await cp(path.join(root, 'assets/resplix-logo.png'), path.join(out, 'assets/resplix-logo.png'));
await cp(path.join(root, 'assets/blog.css'), path.join(out, 'style.css'));
const files = (await readdir(postDir)).filter((file) => file.endsWith('.mdx')).sort();
const posts = await Promise.all(files.map(async (file) => ({ file, ...parsePost(await readFile(path.join(postDir, file), 'utf8')) })));

const cards = posts.map(({ meta }) => `<a class="card" href="/posts/${encodeURIComponent(meta.slug)}/"><span class="eyebrow">${esc(meta.category)} · ${esc(meta.originalDate)}</span><h2>${esc(meta.title)}</h2><p>${esc(meta.summary)}</p><span class="read">Read note →</span></a>`).join('\n');
const indexBody = `<main class="wrap"><section class="hero"><span class="eyebrow">Resplix · Open engineering</span><h1>Engineering notes<br><em>from the data plane.</em></h1><p>Design essays, implementation notes, and lessons from building infrastructure for moving data.</p><a class="button" href="https://docs.resplix.com">Explore product docs ↗</a></section><section class="grid">${cards}</section></main>`;
await writeFile(path.join(out, 'index.html'), shell('Engineering notes', 'Engineering notes, design essays, and systems writing from Resplix.', indexBody));

for (const { meta, body } of posts) {
  const dir = path.join(out, 'posts', meta.slug);
  await mkdir(dir, { recursive: true });
  const article = `<main class="article"><a class="back" href="/">← All notes</a><header class="article-head"><span class="eyebrow">${esc(meta.category)} · ${esc(meta.originalDate)} · ${esc(meta.status)}</span><h1>${esc(meta.title)}</h1><p>${esc(meta.summary)}</p><span class="byline">By ${esc(meta.author)} · Original date ${esc(meta.originalDate)}</span></header><div class="prose">${markdown(body)}</div><aside class="notice">This essay is an early draft. Product and architecture statements should be checked against the current source before relying on them.</aside><p class="endlink"><a href="https://docs.resplix.com">See current product documentation ↗</a></p></main>`;
  await writeFile(path.join(dir, 'index.html'), shell(meta.title, meta.summary, article));
}

console.log(`Built ${posts.length} Resplix Blog posts into dist/`);
