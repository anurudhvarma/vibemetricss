// Removes every SAMPLE user and post (and anything attached to them) so the
// site is ready for real members. Stop the server before running this.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const file = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data', 'db.json');
if (!fs.existsSync(file)) {
  console.log('No data file yet. Start the server once, then run this.');
  process.exit(0);
}
const d = JSON.parse(fs.readFileSync(file, 'utf8'));

const sampleUsers = new Set(d.users.filter((u) => u.sample).map((u) => u.id));
const samplePosts = new Set(d.posts.filter((p) => p.sample || sampleUsers.has(p.authorId)).map((p) => p.id));
const before = { users: d.users.length, posts: d.posts.length };

d.users = d.users.filter((u) => !sampleUsers.has(u.id));
d.posts = d.posts.filter((p) => !samplePosts.has(p.id));
d.comments = d.comments.filter((c) => !samplePosts.has(c.postId) && !sampleUsers.has(c.authorId));
const deadConnections = new Set(d.connections.filter((c) => sampleUsers.has(c.fromId) || sampleUsers.has(c.toId)).map((c) => c.id));
d.connections = d.connections.filter((c) => !deadConnections.has(c.id));
d.messages = d.messages.filter((m) => !deadConnections.has(m.connectionId));
d.blocks = d.blocks.filter((b) => !sampleUsers.has(b.blockerId) && !sampleUsers.has(b.blockedId));
for (const [k, s] of Object.entries(d.sessions)) if (sampleUsers.has(s.userId)) delete d.sessions[k];
// votes left behind by sample users
for (const p of d.posts) p.votes = p.votes.filter((v) => !sampleUsers.has(v));

fs.writeFileSync(file, JSON.stringify(d, null, 2));
console.log(`Removed ${before.users - d.users.length} sample members and ${before.posts - d.posts.length} sample posts.`);
console.log(`Remaining: ${d.users.length} members, ${d.posts.length} posts.`);
