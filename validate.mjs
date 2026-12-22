#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const PAGES_DIR = './pages';

const files = fs.readdirSync(PAGES_DIR).filter(f => f.startsWith('symptom-') && f.endsWith('.html'));
let emptyTitle = 0;
let emptyDesc = 0;
let emptyH1 = 0;
let canonicalWithQuestion = 0;

files.forEach(f => {
  const content = fs.readFileSync(path.join(PAGES_DIR, f), 'utf8');
  const titleMatch = content.match(/<title>([^<]+)<\/title>/);
  const descMatch = content.match(/<meta name="description" content="([^"]+)">/);
  const h1Match = content.match(/<h1[^>]*>([^<]+)<\/h1>/);
  const canonicalMatch = content.match(/rel="canonical" href="([^"]+)"/);

  if (titleMatch && titleMatch[1].trim() === '') emptyTitle++;
  if (descMatch && descMatch[1].trim() === '') emptyDesc++;
  if (h1Match && h1Match[1].trim() === '') emptyH1++;
  if (canonicalMatch && canonicalMatch[1].includes('?')) canonicalWithQuestion++;
});

console.log('Empty titles:', emptyTitle);
console.log('Empty descriptions:', emptyDesc);
console.log('Empty h1:', emptyH1);
console.log('Canonical with ? parameter:', canonicalWithQuestion);