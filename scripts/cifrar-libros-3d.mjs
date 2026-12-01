#!/usr/bin/env node
// Cifra los libros 3D planos de public/libros/ en wrappers HTML autocontenidos
// (AES-256-GCM + gzip, esquema qfdos-cipher-cfg v1).
//
// Uso:  node scripts/cifrar-libros-3d.mjs
//
// - Reescribe public/libros/<libro>-3d.html como wrapper cifrado.
// - Genera UNA clave AES-256 nueva por libro y la deja en
//   /tmp/qfdos-claves-libros/<libro>.key (fuera del repo, NUNCA comitear).
//   Cada clave debe guardarse en Script Properties del Apps Script como
//   LIBRO_CLAVE_<LIBRO> (ver google-apps-script/Codigo.gs, CLAVES_LIBROS_3D).
// - La clave solo se transmite al navegador tras validar la sesión en
//   Apps Script (acción libroClave).

import { createCipheriv, randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { basename, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIBROS_DIR = join(ROOT, 'public', 'libros');
const CLAVES_DIR = '/tmp/qfdos-claves-libros';
const WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbxP4oicQOI2a3x1YFjpu4C4GHr3tNVNgNkbDgamRHuXyNmrizOVUCW__oZp5jZGBHGU/exec';
const TEMPLATE = readFileSync(join(ROOT, 'scripts', 'plantilla-libro-cifrado.html'), 'utf-8');

const LIBROS = ['acetilcolina', 'noradrenalina', 'dopamina', 'serotonina', 'gaba', 'opioides', 'histamina'];
const b64url = (buf) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

mkdirSync(CLAVES_DIR, { recursive: true });

for (const libro of LIBROS) {
  const srcPath = join(LIBROS_DIR, `${libro}-3d.html`);
  let html = readFileSync(srcPath, 'utf-8');
  if (html.includes('id="qfdos-cipher-cfg"')) {
    console.log(`= ${libro}: ya cifrado, se omite`);
    continue;
  }
  const m = html.match(/<title>([^<]+)<\/title>/);
  if (!m) throw new Error(`${libro}: sin <title>`);
  const title = m[1].replace(/\s*·\s*Libro Interactivo 3D\s*$/, '').trim();

  const key = randomBytes(32);
  const iv = randomBytes(12);
  const plain = gzipSync(Buffer.from(html, 'utf-8'), { level: 9 });
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(`qfdos-libro-3d:v1:${libro}`, 'utf-8'));
  const ct = Buffer.concat([cipher.update(plain), cipher.final(), cipher.getAuthTag()]);

  const cfg = JSON.stringify({ bookId: libro, title, webappUrl: WEBAPP_URL, encoding: 'gzip', ivB64: b64url(iv), ctB64: b64url(ct) });
  const out = TEMPLATE.replace('@@CFG@@', `<script id="qfdos-cipher-cfg" type="application/json">${cfg}</script>`).replaceAll('@@TITLE@@', title);
  if (out.includes('@@')) throw new Error(`${libro}: placeholder sin sustituir`);
  writeFileSync(srcPath, out, 'utf-8');

  // Clave para Script Properties (fuera del repo; la consume vault create --password-path).
  writeFileSync(join(CLAVES_DIR, `${libro}.key`), b64url(key) + '\n');
  key.fill(0);
  console.log(`+ ${libro}: cifrado (${ct.length} bytes ct) · propiedad LIBRO_CLAVE_${libro.toUpperCase()}`);
}
console.log(`Claves en ${CLAVES_DIR}/ (no comitear).`);
