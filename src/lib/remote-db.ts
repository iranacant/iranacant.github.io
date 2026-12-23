import { loadDb, saveDb, type SharedDb } from './static-api';

const GIST_ID = 'REPLACE_GIST_ID';
const GIST_TOKEN = 'REPLACE_GIST_TOKEN';
const FILE_NAME = 'site-db.json';

let timer = 0;
let pulling = false;
let pushing = false;
let started = false;

export async function sha256(value: string) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

export function startRemoteSync() {
  if (started || !GIST_ID || GIST_ID.startsWith('REPLACE_')) return;
  started = true;
  pullRemote();
  window.setInterval(pullRemote, 5000);
}

export function queueRemoteSave() {
  if (!GIST_ID || GIST_ID.startsWith('REPLACE_') || !GIST_TOKEN || GIST_TOKEN.startsWith('REPLACE_')) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => {
    pushRemote();
  }, 400);
}

async function gistRequest(method: string, body?: unknown) {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (GIST_TOKEN && !GIST_TOKEN.startsWith('REPLACE_')) headers.Authorization = `Bearer ${GIST_TOKEN}`;
  if (body) headers['Content-Type'] = 'application/json';
  const response = await fetch(`https://api.github.com/gists/${GIST_ID}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  return response;
}

async function readRemote(): Promise<SharedDb | null> {
  const response = await gistRequest('GET');
  if (!response.ok) return null;
  const payload = await response.json();
  const content = payload?.files?.[FILE_NAME]?.content;
  if (!content) return null;
  const parsed = JSON.parse(content);
  return normalize(parsed);
}

function normalize(parsed: any): SharedDb {
  return {
    users: Array.isArray(parsed?.users) ? parsed.users : [],
    tickets: Array.isArray(parsed?.tickets) ? parsed.tickets : [],
    chatMessages: Array.isArray(parsed?.chatMessages) ? parsed.chatMessages : [],
  };
}

function mergeDb(remote: SharedDb, local: SharedDb): SharedDb {
  return {
    users: mergeUsers(remote.users, local.users),
    tickets: mergeById(remote.tickets, local.tickets),
    chatMessages: mergeById(remote.chatMessages, local.chatMessages).slice(-400),
  };
}

function mergeUsers(remote: any[], local: any[]) {
  const map = new Map<string, any>();
  for (const user of [...remote, ...local]) {
    const email = String(user?.email || '').toLowerCase();
    if (!email) continue;
    const previous = map.get(email);
    map.set(email, previous ? newerUser(previous, user) : user);
  }
  return Array.from(map.values());
}

function newerUser(left: any, right: any) {
  const rightWins = String(right?.updatedAt || '') >= String(left?.updatedAt || '');
  const older = rightWins ? left : right;
  const newer = rightWins ? right : left;
  return {
    ...older,
    ...newer,
    password: newer.password || older.password,
    passwordHash: newer.passwordHash || older.passwordHash,
  };
}

function mergeById(remote: any[], local: any[]) {
  const map = new Map<string, any>();
  for (const item of [...remote, ...local]) {
    const id = String(item?.id || '');
    if (!id) continue;
    const previous = map.get(id);
    if (
      !previous ||
      String(item.editedAt || item.updatedAt || item.createdAtIso || '') >=
        String(previous.editedAt || previous.updatedAt || previous.createdAtIso || '')
    ) {
      map.set(id, { ...previous, ...item });
    }
  }
  return Array.from(map.values());
}

function forRemote(db: SharedDb) {
  return {
    users: db.users.map((user: any) => {
      const copy = { ...user };
      delete copy.password;
      return copy;
    }),
    tickets: db.tickets,
    chatMessages: db.chatMessages.slice(-400),
  };
}

async function pullRemote() {
  if (pulling || pushing) return;
  pulling = true;
  try {
    const remote = await readRemote();
    if (!remote) return;
    const local = loadDb();
    const merged = mergeDb(remote, local);
    if (JSON.stringify(forRemote(merged)) === JSON.stringify(forRemote(local))) return;
    saveDb(merged, { remote: false });
  } catch {
    /* keep the local copy when the shared database is briefly unreachable */
  } finally {
    pulling = false;
  }
}

async function pushRemote() {
  if (pushing || !GIST_TOKEN || GIST_TOKEN.startsWith('REPLACE_')) return;
  pushing = true;
  try {
    const remote = (await readRemote()) || { users: [], tickets: [], chatMessages: [] };
    const local = loadDb();
    for (const user of local.users as any[]) {
      if (user.password && !user.passwordHash) user.passwordHash = await sha256(String(user.password));
    }
    const merged = mergeDb(remote, local);
    const response = await gistRequest('PATCH', {
      files: { [FILE_NAME]: { content: JSON.stringify(forRemote(merged)) } },
    });
    if (!response.ok) return;
    saveDb(merged, { remote: false });
  } catch {
    /* the next local change tries again */
  } finally {
    pushing = false;
  }
}
