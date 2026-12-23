import { queueRemoteSave, sha256, startRemoteSync } from './remote-db';

export const PAGES_ADMIN = {
  email: 'jasadra749@gmail.com',
  password: 'IranAcant#2026',
  role: 'ADMIN',
  username: 'jasadra749',
  mobile: '',
  avatar: '',
};

type StaticUser = {
  email: string;
  password: string;
  role: string;
  username: string;
  mobile: string;
  avatar: string;
  walletBalance?: number;
  isBanned?: boolean;
  status?: string;
  createdAt?: string;
  updatedAt?: string;
  passwordHash?: string;
  deleted?: boolean;
};

const KEY = 'iranacant-static-db-v1';
const SUPPORT_EMAIL = PAGES_ADMIN.email.toLowerCase();

export function isSupportIdentity(value?: string) {
  return (
    String(value || '')
      .trim()
      .toLowerCase() === SUPPORT_EMAIL
  );
}

type ChatMessage = {
  id: string;
  clientMessageId?: string;
  conversationId: string;
  sender: string;
  receiver: string;
  senderName?: string;
  text: string;
  replyToId?: string | null;
  createdAt?: string;
  createdAtIso: string;
  editedAt?: string | null;
  deleted?: boolean;
  deletedAt?: string;
  readBy?: string[];
  status?: string;
  userEmail?: string;
};

type StaticDb = {
  users: StaticUser[];
  tickets: unknown[];
  chatMessages: ChatMessage[];
};

export type SharedDb = StaticDb;

export function loadDb(): StaticDb {
  const fresh: StaticDb = { users: [{ ...PAGES_ADMIN }], tickets: [], chatMessages: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.users)) parsed.users = [];
    if (!Array.isArray(parsed.tickets)) parsed.tickets = [];
    if (!Array.isArray(parsed.chatMessages)) parsed.chatMessages = [];
    if (!parsed.users.some((user: StaticUser) => user.email.toLowerCase() === SUPPORT_EMAIL)) {
      parsed.users.unshift({ ...PAGES_ADMIN });
      localStorage.setItem(KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    localStorage.setItem(KEY, JSON.stringify(fresh));
    return fresh;
  }
}

export function saveDb(db: StaticDb, options?: { remote?: boolean }) {
  let stored: StaticDb | null = null;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    stored = null;
  }
  const users = new Map<string, StaticUser>();
  for (const user of stored?.users || []) users.set(user.email.toLowerCase(), user);
  for (const user of db.users) users.set(user.email.toLowerCase(), { ...users.get(user.email.toLowerCase()), ...user });
  const messages = new Map<string, ChatMessage>();
  for (const message of stored?.chatMessages || []) messages.set(message.id, message);
  for (const message of db.chatMessages || []) messages.set(message.id, { ...messages.get(message.id), ...message });
  const next: StaticDb = {
    users: Array.from(users.values()),
    tickets: db.tickets?.length ? db.tickets : stored?.tickets || [],
    chatMessages: Array.from(messages.values()),
  };
  localStorage.setItem(KEY, JSON.stringify(next));
  db.users = next.users;
  db.chatMessages = next.chatMessages;
  db.tickets = next.tickets;
  window.dispatchEvent(new Event('iranacant-db'));
  window.dispatchEvent(new Event('iranacant-chat'));
  if (options?.remote !== false) {
    import('./remote-db').then((remote) => remote.queueRemoteSave());
  }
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
    walletBalance: user.walletBalance || 0,
    isBanned: Boolean(user.isBanned),
    status: user.status || (user.isBanned ? 'Banned' : 'Active'),
    createdAt: user.createdAt || '',
  };
}

function accountFrom(input: Partial<StaticUser> & { email: string; password: string }): StaticUser {
  const email = cleanEmail(input.email);
  return {
    email,
    password: String(input.password),
    role: input.role || 'USER',
    username: String(input.username || email.split('@')[0] || 'کاربر'),
    mobile: String(input.mobile || ''),
    avatar: input.avatar || '',
    walletBalance: Number(input.walletBalance || 0),
    isBanned: Boolean(input.isBanned),
    status: input.status || 'Active',
    createdAt: input.createdAt || new Date().toISOString().slice(0, 10),
    updatedAt: input.updatedAt || new Date().toISOString(),
    passwordHash: input.passwordHash,
    deleted: false,
  };
}

function cleanEmail(value: unknown) {
  return String(value || '')
    .trim()
    .toLowerCase();
}

function isAdminRole(role?: string) {
  return ['ADMIN', 'Super Admin', 'Admin', 'Support', 'Moderator', 'Finance', 'MANAGER'].includes(role || '');
}

function findUser(db: StaticDb, email: string) {
  return db.users.find((user) => user.email.toLowerCase() === email);
}

function supportName(isFarsi = true) {
  return isFarsi ? 'پشتیبانی' : 'Support';
}

function visibleChatMessage(message: ChatMessage) {
  return message.deleted ? { ...message, text: '' } : message;
}

function canAccessConversation(db: StaticDb, email: string, conversationId: string) {
  const user = findUser(db, email);
  if (!user) return false;
  if (isAdminRole(user.role) && conversationId.startsWith('support:')) return true;
  return conversationId === `support:${email}`;
}

function handleChat(path: string, params: URLSearchParams, method: string, body: any, db: StaticDb) {
  if (path === '/api/chat/conversations' && method === 'GET') {
    const email = cleanEmail(params.get('email'));
    const user = findUser(db, email);
    if (!user) return json({ error: 'کاربر معتبر نیست.' }, 401);
    const grouped = new Map<string, ChatMessage | null>();
    for (const message of db.chatMessages) {
      if (!message.conversationId || !canAccessConversation(db, email, message.conversationId)) continue;
      const current = grouped.get(message.conversationId);
      if (!current || String(message.createdAtIso) > String(current.createdAtIso)) {
        grouped.set(message.conversationId, message);
      }
    }
    if (!isAdminRole(user.role)) grouped.set(`support:${email}`, grouped.get(`support:${email}`) || null);
    if (isAdminRole(user.role)) {
      for (const person of db.users) {
        if (person.deleted || isAdminRole(person.role)) continue;
        const id = `support:${person.email.toLowerCase()}`;
        if (!grouped.has(id)) grouped.set(id, null);
      }
    }
    const conversations = Array.from(grouped.entries())
      .map(([id, last]) => {
        const owner = id.startsWith('support:') ? id.slice(8) : '';
        const other = owner === email ? SUPPORT_EMAIL : owner;
        const counterpart = findUser(db, other);
        const hideSupport = isSupportIdentity(other);
        return {
          id,
          email: hideSupport ? '' : other,
          username: hideSupport ? supportName() : counterpart?.username || 'کاربر',
          lastMessage: last && !last.deleted ? last.text : '',
          lastAt: last?.createdAtIso || '',
          unread: db.chatMessages.filter(
            (message) =>
              message.conversationId === id &&
              !message.deleted &&
              cleanEmail(message.sender) !== email &&
              !(message.readBy || []).includes(email),
          ).length,
          online: false,
        };
      })
      .sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)));
    return json(conversations);
  }

  if (path === '/api/chat/messages' && method === 'GET') {
    const email = cleanEmail(params.get('email'));
    const conversationId = String(params.get('conversationId') || '');
    if (!canAccessConversation(db, email, conversationId))
      return json({ error: 'دسترسی به این گفتگو مجاز نیست.' }, 403);
    const messages = db.chatMessages
      .filter((message) => message.conversationId === conversationId)
      .map(visibleChatMessage)
      .sort((a, b) => String(a.createdAtIso).localeCompare(String(b.createdAtIso)));
    return json(messages);
  }

  if (path === '/api/chat/messages' && method === 'POST') {
    const email = cleanEmail(body.email);
    const user = findUser(db, email);
    if (!user) return json({ error: 'کاربر معتبر نیست.' }, 401);
    let conversationId = String(body.conversationId || '');
    if (!conversationId) conversationId = `support:${email}`;
    if (!conversationId.startsWith('support:')) return json({ error: 'این گفتگو در دسترس نیست.' }, 400);
    const owner = conversationId.slice('support:'.length);
    if (!isAdminRole(user.role) && owner !== email) return json({ error: 'دسترسی به این گفتگو مجاز نیست.' }, 403);
    const receiver = email === owner ? SUPPORT_EMAIL : owner;
    if (!receiver || receiver === email) return json({ error: 'گیرنده پیام نامعتبر است.' }, 400);
    const text = String(body.text || '')
      .replace(/<[^>]*>/g, '')
      .slice(0, 4000)
      .trim();
    if (!text) return json({ error: 'متن پیام خالی است.' }, 400);
    const clientMessageId = String(body.clientMessageId || '');
    const existing = clientMessageId
      ? db.chatMessages.find(
          (message) => message.clientMessageId === clientMessageId && message.conversationId === conversationId,
        )
      : undefined;
    if (existing) return json({ success: true, message: visibleChatMessage(existing), duplicate: true });
    const now = new Date();
    const message: ChatMessage = {
      id: `msg-${now.getTime()}-${Math.random().toString(16).slice(2, 8)}`,
      clientMessageId: clientMessageId || undefined,
      conversationId,
      sender: email,
      receiver,
      senderName: isSupportIdentity(email) || isAdminRole(user.role) ? supportName() : user.username || 'کاربر',
      text,
      replyToId: body.replyToId ? String(body.replyToId) : null,
      userEmail: owner,
      createdAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAtIso: now.toISOString(),
      readBy: [email],
      status: 'delivered',
      deleted: false,
      editedAt: null,
    };
    db.chatMessages.push(message);
    saveDb(db);
    return json({ success: true, message: visibleChatMessage(message) });
  }

  const editMatch = path.match(/^\/api\/chat\/messages\/([^/]+)\/edit$/);
  if (editMatch && method === 'POST') {
    const email = cleanEmail(body.email);
    const message = db.chatMessages.find((item) => item.id === decodeURIComponent(editMatch[1]));
    if (!message) return json({ error: 'پیام پیدا نشد.' }, 404);
    if (cleanEmail(message.sender) !== email) return json({ error: 'فقط فرستنده می‌تواند پیام را ویرایش کند.' }, 403);
    message.text = String(body.text || '')
      .replace(/<[^>]*>/g, '')
      .slice(0, 4000)
      .trim();
    message.editedAt = new Date().toISOString();
    saveDb(db);
    return json({ success: true, message: visibleChatMessage(message) });
  }

  const deleteMatch = path.match(/^\/api\/chat\/messages\/([^/]+)\/delete$/);
  if (deleteMatch && method === 'POST') {
    const email = cleanEmail(body.email);
    const message = db.chatMessages.find((item) => item.id === decodeURIComponent(deleteMatch[1]));
    if (!message) return json({ error: 'پیام پیدا نشد.' }, 404);
    if (cleanEmail(message.sender) !== email) return json({ error: 'فقط فرستنده می‌تواند پیام را حذف کند.' }, 403);
    message.deleted = true;
    message.text = '';
    message.deletedAt = new Date().toISOString();
    saveDb(db);
    return json({ success: true, message: visibleChatMessage(message) });
  }

  if (path === '/api/chat/read' && method === 'POST') {
    const email = cleanEmail(body.email);
    const conversationId = String(body.conversationId || '');
    if (!canAccessConversation(db, email, conversationId))
      return json({ error: 'دسترسی به این گفتگو مجاز نیست.' }, 403);
    const changed: ChatMessage[] = [];
    for (const message of db.chatMessages) {
      if (message.conversationId !== conversationId || message.deleted) continue;
      if (cleanEmail(message.sender) === email) continue;
      if (!Array.isArray(message.readBy)) message.readBy = [];
      if (!message.readBy.includes(email)) {
        message.readBy.push(email);
        message.status = 'read';
        changed.push(visibleChatMessage(message));
      }
    }
    if (changed.length) saveDb(db);
    return json({ success: true, messages: changed });
  }

  return null;
}

async function handleApi(path: string, params: URLSearchParams, init?: RequestInit) {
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
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    const supplied = String(body.password || '');
    const passwordHash = await sha256(supplied);
    const user = db.users.find(
      (item: StaticUser) => item.email.toLowerCase() === email || item.username.toLowerCase() === email,
    );
    const passwordOk = !!user && (user.password === supplied || user.passwordHash === passwordHash);
    if (!user || user.deleted || !passwordOk) {
      return json({ error: 'ایمیل یا رمز عبور نادرست است.' }, 401);
    }
    if (!user.passwordHash) {
      user.passwordHash = passwordHash;
      user.updatedAt = new Date().toISOString();
      saveDb(db);
    }
    return json(publicUser(user));
  }

  if (path === '/api/auth/register' && method === 'POST') {
    const email = String(body.email || '')
      .trim()
      .toLowerCase();
    if (!email || !body.password) return json({ error: 'ایمیل و رمز عبور الزامی است.' }, 400);
    const user = accountFrom({
      email,
      password: String(body.password),
      role: 'USER',
      username: String(body.username || email.split('@')[0]),
      mobile: String(body.mobile || ''),
    });
    const existing = db.users.find((item: StaticUser) => item.email.toLowerCase() === email);
    if (existing && !existing.deleted) return json({ error: 'این ایمیل قبلاً ثبت شده است.' }, 409);
    if (existing) Object.assign(existing, user);
    else db.users.push(user);
    saveDb(db);
    return json(publicUser(user));
  }

  if (path === '/api/auth/users' && method === 'GET') {
    return json(db.users.filter((user) => !user.deleted).map(publicUser));
  }

  const adminUserAction = path.match(/^\/api\/admin\/users\/([^/]+)\/(action|delete)$/);
  if (adminUserAction && method === 'POST') {
    const email = cleanEmail(decodeURIComponent(adminUserAction[1]));
    const user = db.users.find((item) => item.email.toLowerCase() === email && !item.deleted);
    if (!user) return json({ error: 'کاربر یافت نشد.' }, 404);
    if (adminUserAction[2] === 'delete') {
      user.deleted = true;
      saveDb(db);
      return json({ success: true });
    }
    const action = String(body.action || '').toLowerCase();
    const payload = body.payload || {};
    if (action === 'ban') {
      user.isBanned = true;
      user.status = 'Banned';
    } else if (action === 'suspend') {
      user.status = 'Suspended';
    } else if (action === 'unban' || action === 'activate') {
      user.isBanned = false;
      user.status = 'Active';
    } else if (action === 'edit') {
      if (payload.username !== undefined) user.username = String(payload.username);
      if (payload.mobile !== undefined) user.mobile = String(payload.mobile);
      if (payload.role !== undefined) user.role = String(payload.role);
    } else if (action === 'change_password' && payload.password) {
      user.password = String(payload.password);
    } else if (action === 'change_wallet') {
      user.walletBalance = Number(payload.walletBalance || 0);
    }
    saveDb(db);
    return json({ success: true, user: publicUser(user) });
  }

  if (path === '/api/admin/users/create' && method === 'POST') {
    const email = cleanEmail(body.email);
    if (!email || !body.password) return json({ error: 'ایمیل و رمز عبور الزامی است.' }, 400);
    if (db.users.some((item) => item.email.toLowerCase() === email && !item.deleted)) {
      return json({ error: 'این ایمیل قبلاً ثبت شده است.' }, 409);
    }
    const user = accountFrom({
      email,
      password: String(body.password),
      username: body.username,
      mobile: body.mobile,
      role: body.role || 'USER',
      walletBalance: body.walletBalance,
    });
    const existing = db.users.find((item) => item.email.toLowerCase() === email);
    if (existing) Object.assign(existing, user);
    else db.users.push(user);
    saveDb(db);
    return json({ success: true, user: publicUser(user) });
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

  const chatResponse = handleChat(path, params, method, body, db);
  if (chatResponse) return chatResponse;

  if (method === 'GET') return json({ error: 'این بخش روی نسخه github.io سرور جدا ندارد.' }, 404);
  return json({ ok: true });
}

export function installStaticApi() {
  if (!window.location.hostname.endsWith('github.io')) return;
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    let url: URL | null = null;
    try {
      url = new URL(raw, window.location.origin);
    } catch {
      url = null;
    }
    if (url?.pathname.startsWith('/api/')) return handleApi(url.pathname, url.searchParams, init);
    return original(input, init);
  };
}
