import { compile, run } from '@mdx-js/mdx';
import React from 'react';
import * as jsxRuntime from 'react/jsx-runtime';
import { renderToStaticMarkup } from 'react-dom/server';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'dist');
const postDir = path.join(root, 'posts');
const esc = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

function parsePost(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) throw new Error('Post is missing YAML frontmatter');
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z][\w-]*):\s*(.*)$/);
    if (field) meta[field[1]] = field[2].replace(/^['"]|['"]$/g, '');
  }
  for (const field of ['title', 'slug', 'category', 'author', 'originalDate', 'summary']) {
    if (!meta[field]) throw new Error(`Post is missing required frontmatter field: ${field}`);
  }
  return { meta, body: match[2].trim() };
}

function components() {
  return {
    HistoricalNote: ({ children }) => React.createElement('aside', { className: 'notice' }, children),
    ArticleLead: ({ children }) => React.createElement('p', { className: 'lead' }, children),
    Quote: ({ children }) => React.createElement('blockquote', { className: 'quote' }, children),
    ComparisonGrid: ({ children }) => React.createElement('div', { className: 'compare-grid' }, children),
    InfoCard: ({ title, children }) => React.createElement('section', { className: 'info-card' },
      React.createElement('h3', null, title), children),
  };
}

async function renderMdx(body, sourcePath) {
  const compiled = await compile(body, { outputFormat: 'function-body' });
  const { default: Content } = await run(String(compiled), {
    ...jsxRuntime,
    baseUrl: pathToFileURL(sourcePath).href,
  });
  return renderToStaticMarkup(React.createElement(Content, { components: components() }));
}

function shell(title, description, body) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${esc(description)}"><link rel="icon" href="/assets/resplix-logo.png"><link rel="stylesheet" href="/style.css"><title>${esc(title)} · Resplix Blog</title></head><body><header class="top"><a class="brand" href="/"><img src="/assets/resplix-logo.png" alt=""><span>RESPLIX <small>ENGINEERING NOTES</small></span></a><nav><a href="https://resplix.com">Resplix</a><a href="https://docs.resplix.com">Docs</a><a href="https://github.com/resplix/resplix-blog">Source</a></nav></header>${body}<footer><a href="https://resplix.com">Resplix</a><span>Systems writing, published in the open.</span></footer></body></html>`;
}

await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'assets'), { recursive: true });
await cp(path.join(root, 'assets/resplix-logo.png'), path.join(out, 'assets/resplix-logo.png'));
await cp(path.join(root, 'assets/blog.css'), path.join(out, 'style.css'));
const files = (await readdir(postDir)).filter((file) => file.endsWith('.mdx')).sort();
const posts = await Promise.all(files.map(async (file) => {
  const sourcePath = path.join(postDir, file);
  return { file, sourcePath, ...parsePost(await readFile(sourcePath, 'utf8')) };
}));

const cards = posts.map(({ meta }) => `<a class="card" href="/posts/${encodeURIComponent(meta.slug)}/"><span class="eyebrow">${esc(meta.category)} · ${esc(meta.originalDate)}</span><h2>${esc(meta.title)}</h2><p>${esc(meta.summary)}</p><span class="read">Read note →</span></a>`).join('\n');
const indexBody = `<main class="wrap"><section class="hero"><span class="eyebrow">Resplix · Open engineering</span><h1>Engineering notes<br><em>from the data plane.</em></h1><p>Design essays, implementation notes, and lessons from building infrastructure for moving data.</p><a class="button" href="https://docs.resplix.com">Explore product docs ↗</a></section><section class="grid">${cards}</section></main>`;
await writeFile(path.join(out, 'index.html'), shell('Engineering notes', 'Engineering notes, design essays, and systems writing from Resplix.', indexBody));

for (const { meta, body, sourcePath } of posts) {
  const dir = path.join(out, 'posts', meta.slug);
  await mkdir(dir, { recursive: true });
  const content = await renderMdx(body, sourcePath);
  const article = `<main class="article"><a class="back" href="/">← All notes</a><header class="article-head"><span class="eyebrow">${esc(meta.category)} · ${esc(meta.originalDate)} · ${esc(meta.status || 'historical')}</span><h1>${esc(meta.title)}</h1><p>${esc(meta.summary)}</p><span class="byline">By ${esc(meta.author)} · Originally shown ${esc(meta.originalDate)}</span></header><div class="prose">${content}</div><p class="endlink"><a href="https://docs.resplix.com">See current product documentation ↗</a></p></main>`;
  await writeFile(path.join(dir, 'index.html'), shell(meta.title, meta.summary, article));
}

console.log(`Built ${posts.length} MDX posts with React components into dist/`);
