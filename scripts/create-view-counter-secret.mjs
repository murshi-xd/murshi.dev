// Adds VIEW_COUNTER_SECRET to .env.local if it is missing, and prints the SQL that tells a
// database which secret to accept. Only the secret's hash is printed.
import { createHash, randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

const FILE = '.env.local';
const current = existsSync(FILE) ? readFileSync(FILE, 'utf8') : '';
let secret = /^VIEW_COUNTER_SECRET=(.+)$/m.exec(current)?.[1].trim();

if (!secret) {
  secret = randomBytes(32).toString('hex');
  appendFileSync(
    FILE,
    `${current && !current.endsWith('\n') ? '\n' : ''}VIEW_COUNTER_SECRET=${secret}\n`,
  );
  console.log(`Added VIEW_COUNTER_SECRET to ${FILE}.`);
}

const hash = createHash('sha256').update(secret).digest('hex');
console.log('Run this in the SQL editor of the database this secret belongs to:\n');
console.log(
  `delete from private.view_counter_key;\ninsert into private.view_counter_key (key_hash) values ('${hash}');`,
);
