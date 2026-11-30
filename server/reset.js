// Deletes all local data (members, posts, chats, uploads) so the next server
// start re-seeds the sample content. Stop the server before running this.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data');
if (fs.existsSync(dir)) {
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('Removed the data folder — sample content will be re-seeded on next start.');
} else {
  console.log('No data found; nothing to reset.');
}
