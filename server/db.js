// Tiny JSON-file data store. Everything goes through db()/save() so this
// module can later be swapped for Postgres/MongoDB without touching routes.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { seed } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, '..', 'data');
export const DB_FILE = path.join(DATA_DIR, 'db.json');
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');

const COLLECTIONS = ['users', 'posts', 'comments', 'connections', 'messages', 'blocks', 'reports'];

let data;
let timer = null;

function persistNow() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DB_FILE);
}

function load() {
  if (fs.existsSync(DB_FILE)) {
    data = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } else {
    data = seed();
    persistNow();
  }
  for (const c of COLLECTIONS) data[c] ??= [];
  data.sessions ??= {};
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export function db() {
  return data;
}

export function save() {
  clearTimeout(timer);
  timer = setTimeout(persistNow, 150);
}

export function flush() {
  clearTimeout(timer);
  persistNow();
}

export function newId(prefix) {
  return `${prefix}_${crypto.randomBytes(6).toString('hex')}`;
}

load();

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    flush();
    process.exit(0);
  });
}
