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
const SUPPORT_EMAIL = PAGES_ADMIN.email.toLowerCase();

export function isSupportIdentity(value?: string) {
  return String(value || '').trim().toLowerCase() === SUPPORT_EMAIL;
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

function loadDb(): StaticDb {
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

function saveDb(db: StaticDb) {
  localStorage.setItem(KEY, JSON.stringify(db));
  window.dispatchEvent(new Event('iranacant-chat'));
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

function cleanEmail(value: unknown) {
  return String(value || '').trim().toLowerCase();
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
        if (isAdminRole(person.role)) continue;
        const id = `support:${person.email.toLowerCase()}`;
        if (!grouped.has(id)) grouped.set(id, null);
      }
    }
    const conversations = Array.from(grouped.entries()).map(([id, last]) => {
      const owner = id.startsWith('support:') ? id.slice(8) : '';
      const other = owner === email ? SUPPORT_EMAIL : owner;
      const counterpart = findUser(db, other);
      const hideSupport = isSupportIdentity(other);
      return {
        id,
        email: hideSupport ? '' : other,
        username: hideSupport ? supportName() : (counterpart?.username || 'کاربر'),
        lastMessage: last && !last.deleted ? last.text : '',
        lastAt: last?.createdAtIso || '',
        unread: db.chatMessages.filter((message) =>
          message.conversationId === id && !message.deleted && cleanEmail(message.sender) !== email && !(message.readBy || []).includes(email)
        ).length,
        online: false,
      };
    }).sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)));
    return json(conversations);
  }

  if (path === '/api/chat/messages' && method === 'GET') {
    const email = cleanEmail(params.get('email'));
    const conversationId = String(params.get('conversationId') || '');
    if (!canAccessConversation(db, email, conversationId)) return json({ error: 'دسترسی به این گفتگو مجاز نیست.' }, 403);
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
    const text = String(body.text || '').replace(/<[^>]*>/g, '').slice(0, 4000).trim();
    if (!text) return json({ error: 'متن پیام خالی است.' }, 400);
    const clientMessageId = String(body.clientMessageId || '');
    const existing = clientMessageId
      ? db.chatMessages.find((message) => message.clientMessageId === clientMessageId && message.conversationId === conversationId)
      : undefined;
    if (existing) return json({ success: true, message: visibleChatMessage(existing), duplicate: true });
    const now = new Date();
    const message: ChatMessage = {
      id: `msg-${now.getTime()}-${Math.random().toString(16).slice(2, 8)}`,
      clientMessageId: clientMessageId || undefined,
      conversationId,
      sender: email,
      receiver,
      senderName: isSupportIdentity(email) || isAdminRole(user.role) ? supportName() : (user.username || 'کاربر'),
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
    message.text = String(body.text || '').replace(/<[^>]*>/g, '').slice(0, 4000).trim();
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
    if (!canAccessConversation(db, email, conversationId)) return json({ error: 'دسترسی به این گفتگو مجاز نیست.' }, 403);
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
