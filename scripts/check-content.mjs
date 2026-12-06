#!/usr/bin/env node
// Guarda de conteúdo: bloqueia padrões proibidos nas pastas de conteúdo.
// Fase 1: regra (a). A regra (b), de pastas permitidas por branch, entra na Fase 7.
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { findViolations } from './lib/forbidden-patterns.mjs';

const ROOT = process.cwd();
const CONTENT_DIRS = ['src/content'];
const CHECKED_EXTENSIONS = new Set(['.md', '.yaml', '.yml']);
const FORBIDDEN_EXTENSIONS = new Set(['.mdx', '.html', '.htm', '.js', '.mjs', '.ts', '.astro', '.svg']);

async function* walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.isFile()) yield path;
  }
}

const problems = [];
let checked = 0;

for (const dir of CONTENT_DIRS) {
  for await (const file of walk(join(ROOT, dir))) {
    const rel = relative(ROOT, file);
    const ext = extname(file).toLowerCase();

    if (FORBIDDEN_EXTENSIONS.has(ext)) {
      problems.push(`${rel}: tipo de arquivo não permitido em conteúdo (${ext}). Use só .md e .yaml.`);
      continue;
    }
    if (!CHECKED_EXTENSIONS.has(ext)) continue;

    checked++;
    const text = await readFile(file, 'utf8');
    for (const v of findViolations(text)) {
      problems.push(`${rel}:${v.line}: ${v.label} -> ${v.excerpt}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`guard:content encontrou ${problems.length} problema(s):\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error('\nConteúdo aceita só Markdown e YAML, sem HTML ativo. Ver CLAUDE.md, regras de segurança.');
  process.exit(1);
}

console.log(`guard:content: ${checked} arquivo(s) verificado(s), nenhum problema.`);
