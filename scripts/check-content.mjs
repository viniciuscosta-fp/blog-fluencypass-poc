#!/usr/bin/env node
// Guarda de conteúdo.
// (a) bloqueia padrões proibidos nas pastas de conteúdo;
// (b) em branches artigo/* e campanha/*, bloqueia alteração fora das pastas de conteúdo.
import { execFileSync } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import { findViolations } from './lib/forbidden-patterns.mjs';
import { CONTENT_DIRS as ALLOWED_DIRS, filesOutsideContent, isContentBranch } from './lib/content-paths.mjs';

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

// Regra (b). No CI a branch vem de GITHUB_HEAD_REF; local, da branch atual.
// git é chamado sem shell (execFileSync), então o nome da branch não é interpretado.
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const branch = process.env.GITHUB_HEAD_REF || git('rev-parse', '--abbrev-ref', 'HEAD');

if (isContentBranch(branch)) {
  const baseRef = process.env.GITHUB_BASE_REF || 'main';
  if (!/^[\w./-]+$/.test(baseRef)) {
    problems.push(`Branch base inválida: "${baseRef}".`);
  } else {
    let changed = [];
    try {
      changed = git('diff', '--name-only', `origin/${baseRef}...HEAD`).split('\n');
    } catch {
      problems.push(`Não foi possível comparar com origin/${baseRef}. No CI, o checkout precisa de fetch-depth: 0.`);
    }
    for (const file of filesOutsideContent(changed)) {
      problems.push(`${file}: a branch "${branch}" só pode alterar ${ALLOWED_DIRS.join(', ')}.`);
    }
  }
}

if (problems.length > 0) {
  console.error(`guard:content encontrou ${problems.length} problema(s):\n`);
  for (const p of problems) console.error(`  ${p}`);
  console.error(
    '\nConteúdo aceita só Markdown e YAML, sem HTML ativo, e PRs de artigo ou campanha só mexem nas pastas de conteúdo. Ver CLAUDE.md, regras de segurança.',
  );
  process.exit(1);
}

const scope = isContentBranch(branch) ? `; branch de conteúdo "${branch}" só alterou pastas permitidas` : '';
console.log(`guard:content: ${checked} arquivo(s) verificado(s), nenhum problema${scope}.`);
