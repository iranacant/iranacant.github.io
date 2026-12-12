export const PAGES_ADMIN = {
  email: 'jasadra749@gmail.com',
  password: 'IranAcant#2026',
  role: 'ADMIN',
  username: 'jasadra749',
  mobile: '',
  avatar: '👨‍💻',
};

type StaticUser = {
  email: string;
  password: string;
  role: string;
  username: string;
  mobile: string;
  avatar: string;
};

const KEY = 'iranacant-static-db-v1';

function loadDb() {
  const fresh = { users: [{ ...PAGES_ADMIN }] as StaticUser[], tickets: [] as unknown[] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users)) parsed.users = [];
    if (!Array.isArray(parsed.tickets)) parsed.tickets = [];
    if (!parsed.users.some((user: StaticUser) => user.email.toLowerCase() === PAGES_ADMIN.email)) {
      parsed.users.unshift({ ...PAGES_ADMIN });
      localStorage.setItem(KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    localStorage.setItem(KEY, JSON.stringify(fresh));
    return fresh;
  }
}

function saveDb(db: { users: StaticUser[]; tickets: unknown[] }) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function publicUser(user: StaticUser) {
  return {
    email: user.email,
    role: user.role,
    username: user.username,
    mobile: user.mobile,
    avatar: user.avatar,
  };
}

async function handleApi(path: string, init?: RequestInit) {
  const method = (init?.method || 'GET').toUpperCase();
  const db = loadDb();
  let body: any = {};
  if (init?.body && typeof init.body === 'string') {
    try {
      body = JSON.parse(init.body);
    } catch {
      body = {};
    }
  }

  if (path === '/api/auth/login' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    const user = db.users.find((item: StaticUser) => item.email.toLowerCase() === email || item.username.toLowerCase() === email);
    if (!user || user.password !== body.password) {
      return json({ error: 'ایمیل یا رمز عبور نادرست است.' }, 401);
    }
    return json(publicUser(user));
  }

  if (path === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !body.password) return json({ error: 'ایمیل و رمز عبور الزامی است.' }, 400);
    if (db.users.some((item: StaticUser) => item.email.toLowerCase() === email)) {
      return json({ error: 'این ایمیل قبلاً ثبت شده است.' }, 409);
    }
    const user: StaticUser = {
      email,
      password: String(body.password),
      role: 'USER',
      username: String(body.username || email.split('@')[0]),
      mobile: String(body.mobile || ''),
      avatar: '👤',
    };
    db.users.push(user);
    saveDb(db);
    return json(publicUser(user));
  }

  if (path === '/api/auth/users' && method === 'GET') {
    return json(db.users.map(publicUser));
  }

  const profileMatch = path.match(/^\/api\/users\/([^/]+)\/profile$/);
  if (profileMatch && method === 'GET') {
    const email = decodeURIComponent(profileMatch[1]).toLowerCase();
    const user = db.users.find((item: StaticUser) => item.email.toLowerCase() === email);
    if (!user) return json({ error: 'کاربر پیدا نشد.' }, 404);
    return json(publicUser(user));
  }

  if (path === '/api/tickets' && method === 'GET') return json(db.tickets);
  if (path === '/api/tickets' && method === 'POST') {
    const ticket = body.ticket || body;
    db.tickets.unshift(ticket);
    saveDb(db);
    return json(ticket);
  }

  if (path === '/api/rates' && method === 'GET') return json({ usdToTomanRate: 68500 });
  if (path === '/api/formulas' && method === 'GET') return json({}, 404);

  if (method === 'GET') return json({ error: 'این بخش روی نسخه github.io سرور جدا ندارد.' }, 404);
  return json({ ok: true });
}

export function installStaticApi() {
  if (!window.location.hostname.endsWith('github.io')) return;
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    let path = raw;
    try {
      path = new URL(raw, window.location.origin).pathname;
    } catch {
      path = raw;
    }
    if (path.startsWith('/api/')) return handleApi(path, init);
    return original(input, init);
  };
}
