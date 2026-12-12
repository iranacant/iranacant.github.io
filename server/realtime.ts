import type { Express, Request, Response } from 'express';
import { OAuth2Client } from 'google-auth-library';
import crypto from 'crypto';

const SUPPORT_DESK = 'jasadra749@gmail.com';
const EDIT_WINDOW_MS = 15 * 60 * 1000;

type Listener = (event: any) => void;
const listeners = new Set<Listener>();

export function emitChat(event: any) {
  for (const listener of listeners) {
    try {
      listener(event);
    } catch {
      /* ignore a broken subscriber */
    }
  }
}

function onChat(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const hits = new Map<string, number[]>();
function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) return false;
  recent.push(now);
  hits.set(key, recent);
  return true;
}

const nonces = new Map<string, number>();
const usedTokens = new Map<string, number>();

function pruneMaps() {
  const now = Date.now();
  for (const [k, exp] of nonces) if (exp < now) nonces.delete(k);
  for (const [k, exp] of usedTokens) if (exp < now) usedTokens.delete(k);
}

function cleanEmail(value: unknown) {
  return String(value || '').trim().toLowerCase();
}

function isAdminRole(role?: string) {
  return ['ADMIN', 'Super Admin', 'Admin', 'Support', 'Moderator', 'Finance', 'MANAGER'].includes(role || '');
}

function publicUser(user: any) {
  return {
    email: user.email,
    role: user.role,
    username: user.username,
    googleLinked: Boolean(user.googleSub),
  };
}

function findUser(db: any, email: string) {
  return db.users.find((u: any) => cleanEmail(u.email) === email);
}

function displayName(db: any, email: string) {
  const user = findUser(db, email);
  return user?.username || email.split('@')[0];
}

function escapeText(value: unknown) {
  return String(value || '')
    .replace(/<[^>]*>/g, '')
    .slice(0, 4000);
}

function pairId(a: string, b: string) {
  return `dm:${[a, b].sort().join('|')}`;
}

function participantsOf(message: any): string[] {
  const people = [cleanEmail(message.sender), cleanEmail(message.receiver)].filter(Boolean);
  return Array.from(new Set(people));
}

function ensureMessageShape(message: any) {
  const sender = cleanEmail(message.sender);
  const receiver = cleanEmail(message.receiver);
  if (!message.conversationId && sender && receiver) {
    message.conversationId = sender === SUPPORT_DESK || receiver === SUPPORT_DESK
      ? `support:${sender === SUPPORT_DESK ? receiver : sender}`
      : pairId(sender, receiver);
  }
  if (!message.userEmail) {
    message.userEmail = sender === SUPPORT_DESK ? receiver : sender;
  }
  if (!message.createdAtIso) message.createdAtIso = message.createdAtIso || new Date().toISOString();
  if (message.deleted === undefined) message.deleted = false;
  if (!Array.isArray(message.readBy)) message.readBy = message.read ? [receiver] : [];
  if (!message.status) message.status = 'delivered';
  return message;
}

function visibleMessage(message: any) {
  const copy = { ...message };
  if (copy.deleted) {
    copy.text = '';
    copy.fileUrl = null;
  }
  return copy;
}

function canAccessConversation(db: any, email: string, conversationId: string) {
  const user = findUser(db, email);
  if (!user || user.isBanned) return false;
  if (isAdminRole(user.role) && (conversationId.startsWith('support:') || conversationId.startsWith('dm:'))) {
    return true;
  }
  if (conversationId === `support:${email}`) return true;
  if (conversationId.startsWith('dm:')) {
    const parts = conversationId.slice(3).split('|');
    return parts.includes(email);
  }
  return false;
}

const defaultTimeline = () => ([
  { key: 'created', title: 'ثبت پرونده', done: true, date: new Date().toISOString().slice(0, 16).replace('T', ' ') },
  { key: 'review', title: 'بررسی واسط', done: false, date: '' },
  { key: 'payment', title: 'پرداخت', done: false, date: '' },
  { key: 'delivery', title: 'تحویل اکانت', done: false, date: '' },
  { key: 'done', title: 'تکمیل', done: false, date: '' },
]);

function caseParticipants(item: any) {
  return [item.buyerEmail, item.sellerEmail, item.manager, SUPPORT_DESK]
    .map(cleanEmail)
    .filter(Boolean);
}

function canAccessCase(db: any, item: any, email: string) {
  const user = findUser(db, email);
  if (!user || user.isBanned) return false;
  if (isAdminRole(user.role)) return true;
  return caseParticipants(item).includes(email);
}

function publicCase(item: any, email: string) {
  const copy = { ...item, chat: (item.chat || []).map((m: any) => ({ ...m, text: m.deleted ? '' : m.text })) };
  if (!isAdminRole(findRoleSafe(email, item)) && !copy._adminViewer) {
    delete copy.internalNotes;
  }
  return copy;
}

function findRoleSafe(email: string, item: any) {
  return item?._viewerRole || '';
}

export function registerRealtime(app: Express, deps: {
  loadDatabase: () => any;
  saveDatabase: (db: any) => void;
  normalizeDatabase: (db: any) => void;
}) {
  const { loadDatabase, saveDatabase, normalizeDatabase } = deps;

  const withDb = () => {
    const db = loadDatabase();
    normalizeDatabase(db);
    if (!Array.isArray(db.chatMessages)) db.chatMessages = [];
    if (!Array.isArray(db.cases)) db.cases = [];
    db.chatMessages.forEach(ensureMessageShape);
    return db;
  };

  app.get('/api/auth/google/config', (req, res) => {
    pruneMaps();
    const nonce = crypto.randomBytes(16).toString('hex');
    nonces.set(nonce, Date.now() + 5 * 60 * 1000);
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
    res.json({
      enabled: Boolean(clientId),
      clientId,
      nonce,
    });
  });

  app.post('/api/auth/google', async (req, res) => {
    const ip = req.ip || 'local';
    if (!rateLimit(`google:${ip}`, 12, 60_000)) {
      return res.status(429).json({ error: 'تعداد تلاش‌های ورود بیش از حد مجاز است.' });
    }
    try {
      const identity = await verifyGoogle(req.body?.credential, req.body?.nonce);
      const db = withDb();
      const bySub = db.users.find((u: any) => u.googleSub && u.googleSub === identity.sub);
      if (bySub) {
        if (bySub.isBanned) return res.status(403).json({ error: 'حساب کاربری مسدود است.' });
        return res.json(publicUser(bySub));
      }
      const byEmail = findUser(db, identity.email);
      if (byEmail) {
        return res.status(409).json({
          error: 'حسابی با این ایمیل وجود دارد. برای اتصال گوگل، رمز عبور فعلی را تأیید کنید.',
          needsLink: true,
          email: byEmail.email,
        });
      }
      const user = {
        email: identity.email,
        password: crypto.createHash('sha256').update(crypto.randomBytes(24).toString('hex')).digest('hex'),
        role: 'USER',
        username: identity.email.split('@')[0],
        mobile: '',
        walletBalance: 0,
        isVerifiedEmail: true,
        isVerifiedMobile: false,
        isBanned: false,
        googleSub: identity.sub,
        orders: [],
        notifications: [],
        avatar: identity.picture || '',
        usernameFromGoogle: identity.name || '',
      };
      db.users.push(user);
      saveDatabase(db);
      res.json(publicUser(user));
    } catch (error: any) {
      const status = error.status || 401;
      res.status(status).json({ error: error.message || 'ورود با گوگل ناموفق بود.' });
    }
  });

  app.post('/api/auth/google/link', async (req, res) => {
    try {
      const identity = await verifyGoogle(req.body?.credential, req.body?.nonce);
      const password = String(req.body?.password || '');
      if (!password) return res.status(400).json({ error: 'رمز عبور حساب فعلی لازم است.' });
      const db = withDb();
      const user = findUser(db, identity.email);
      if (!user) return res.status(404).json({ error: 'حسابی با این ایمیل پیدا نشد.' });
      const hashed = crypto.createHash('sha256').update(password).digest('hex');
      const passwordOk = user.password === password || user.password === hashed;
      if (!passwordOk) return res.status(401).json({ error: 'رمز عبور نادرست است. حساب‌ها ادغام نشدند.' });
      if (user.googleSub && user.googleSub !== identity.sub) {
        return res.status(409).json({ error: 'این حساب به هویت گوگل دیگری متصل است.' });
      }
      user.googleSub = identity.sub;
      user.isVerifiedEmail = true;
      saveDatabase(db);
      res.json(publicUser(user));
    } catch (error: any) {
      res.status(error.status || 401).json({ error: error.message || 'اتصال گوگل ناموفق بود.' });
    }
  });

  app.get('/api/chat/conversations', (req, res) => {
    const email = cleanEmail(req.query.email);
    const db = withDb();
    const user = findUser(db, email);
    if (!user) return res.status(401).json({ error: 'کاربر معتبر نیست.' });
    const grouped = new Map<string, any>();
    for (const raw of db.chatMessages) {
      const message = ensureMessageShape(raw);
      if (!message.conversationId || !canAccessConversation(db, email, message.conversationId)) continue;
      const current = grouped.get(message.conversationId);
      if (!current || String(message.createdAtIso) > String(current.last.createdAtIso)) {
        grouped.set(message.conversationId, { last: message });
      }
    }
    if (!isAdminRole(user.role) && !grouped.has(`support:${email}`)) {
      grouped.set(`support:${email}`, { last: null });
    }
    if (isAdminRole(user.role)) {
      for (const person of db.users) {
        if (isAdminRole(person.role) || person.isBanned) continue;
        const id = `support:${cleanEmail(person.email)}`;
        if (!grouped.has(id)) grouped.set(id, { last: null });
      }
    }
    const conversations = Array.from(grouped.entries()).map(([id, value]) => {
      const other = otherParty(id, email);
      const unread = db.chatMessages.filter((m: any) =>
        m.conversationId === id && !m.deleted && cleanEmail(m.sender) !== email && !(m.readBy || []).includes(email)
      ).length;
      return {
        id,
        email: other,
        username: displayName(db, other),
        lastMessage: value.last && !value.last.deleted ? value.last.text : value.last?.deleted ? '' : '',
        lastAt: value.last?.createdAtIso || '',
        unread,
        online: Boolean(findUser(db, other)?.isOnline),
      };
    }).sort((a, b) => String(b.lastAt).localeCompare(String(a.lastAt)));
    res.json(conversations);
  });

  app.get('/api/chat/messages', (req, res) => {
    const email = cleanEmail(req.query.email);
    const conversationId = String(req.query.conversationId || '');
    const after = String(req.query.after || '');
    const db = withDb();
    if (!canAccessConversation(db, email, conversationId)) {
      return res.status(403).json({ error: 'دسترسی به این گفتگو مجاز نیست.' });
    }
    let messages = db.chatMessages
      .filter((m: any) => m.conversationId === conversationId)
      .map(visibleMessage);
    if (after) messages = messages.filter((m: any) => String(m.createdAtIso) > after);
    messages.sort((a: any, b: any) => String(a.createdAtIso).localeCompare(String(b.createdAtIso)));
    res.json(messages);
  });

  app.post('/api/chat/messages', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const ip = req.ip || email || 'local';
    if (!rateLimit(`msg:${ip}`, 30, 60_000)) {
      return res.status(429).json({ error: 'پیام‌ها خیلی سریع ارسال می‌شوند. کمی بعد دوباره تلاش کنید.' });
    }
    const db = withDb();
    const user = findUser(db, email);
    if (!user || user.isBanned) return res.status(401).json({ error: 'کاربر معتبر نیست.' });

    let conversationId = String(req.body?.conversationId || '');
    let receiver = cleanEmail(req.body?.receiver);
    if (!conversationId && !receiver) {
      conversationId = `support:${email}`;
      receiver = SUPPORT_DESK;
    }
    if (conversationId.startsWith('support:')) {
      const owner = conversationId.slice('support:'.length);
      receiver = email === owner ? SUPPORT_DESK : owner;
      if (!isAdminRole(user.role) && owner !== email) {
        return res.status(403).json({ error: 'دسترسی به این گفتگو مجاز نیست.' });
      }
    } else if (conversationId.startsWith('dm:')) {
      const parts = conversationId.slice(3).split('|');
      if (!parts.includes(email) && !isAdminRole(user.role)) {
        return res.status(403).json({ error: 'دسترسی به این گفتگو مجاز نیست.' });
      }
      receiver = parts.find((p) => p !== email) || receiver;
    } else if (receiver) {
      conversationId = receiver === SUPPORT_DESK || email === SUPPORT_DESK
        ? `support:${email === SUPPORT_DESK ? receiver : email}`
        : pairId(email, receiver);
    }
    if (!receiver || receiver === email) {
      return res.status(400).json({ error: 'گیرنده پیام نامعتبر است.' });
    }
    if (!findUser(db, receiver) && receiver !== SUPPORT_DESK) {
      return res.status(404).json({ error: 'گیرنده پیدا نشد.' });
    }

    const clientMessageId = String(req.body?.clientMessageId || '');
    if (clientMessageId) {
      const existing = db.chatMessages.find((m: any) => m.clientMessageId === clientMessageId && m.conversationId === conversationId);
      if (existing) return res.json({ success: true, message: visibleMessage(existing), duplicate: true });
    }
    const text = escapeText(req.body?.text);
    const replyToId = req.body?.replyToId ? String(req.body.replyToId) : null;
    if (!text && !req.body?.fileUrl) return res.status(400).json({ error: 'متن پیام خالی است.' });
    if (replyToId && !db.chatMessages.some((m: any) => m.id === replyToId && m.conversationId === conversationId)) {
      return res.status(400).json({ error: 'پیام پاسخ پیدا نشد.' });
    }
    const now = new Date();
    const message = ensureMessageShape({
      id: `msg-${now.getTime()}-${crypto.randomBytes(3).toString('hex')}`,
      clientMessageId: clientMessageId || undefined,
      conversationId,
      sender: email,
      receiver,
      senderName: user.username || email.split('@')[0],
      text,
      replyToId,
      fileUrl: req.body?.fileUrl || null,
      userEmail: conversationId.startsWith('support:') ? conversationId.slice(8) : email,
      timestamp: now.toISOString().slice(0, 16).replace('T', ' '),
      createdAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAtIso: now.toISOString(),
      read: false,
      readBy: [email],
      status: 'delivered',
      deleted: false,
      editedAt: null,
    });
    db.chatMessages.push(message);
    saveDatabase(db);
    emitChat({ type: 'message', conversationId, participants: participantsOf(message), message: visibleMessage(message) });
    res.json({ success: true, message: visibleMessage(message) });
  });

  app.post('/api/chat/messages/:id/edit', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const db = withDb();
    const message = db.chatMessages.find((m: any) => m.id === req.params.id);
    if (!message) return res.status(404).json({ error: 'پیام پیدا نشد.' });
    if (cleanEmail(message.sender) !== email) return res.status(403).json({ error: 'فقط فرستنده می‌تواند پیام را ویرایش کند.' });
    if (message.deleted) return res.status(400).json({ error: 'پیام حذف شده است.' });
    if (Date.now() - new Date(message.createdAtIso || 0).getTime() > EDIT_WINDOW_MS) {
      return res.status(403).json({ error: 'مهلت ویرایش این پیام تمام شده است.' });
    }
    message.text = escapeText(req.body?.text);
    message.editedAt = new Date().toISOString();
    saveDatabase(db);
    emitChat({ type: 'edit', conversationId: message.conversationId, participants: participantsOf(message), message: visibleMessage(message) });
    res.json({ success: true, message: visibleMessage(message) });
  });

  app.post('/api/chat/messages/:id/delete', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const db = withDb();
    const message = db.chatMessages.find((m: any) => m.id === req.params.id);
    if (!message) return res.status(404).json({ error: 'پیام پیدا نشد.' });
    if (cleanEmail(message.sender) !== email) return res.status(403).json({ error: 'فقط فرستنده می‌تواند پیام را حذف کند.' });
    message.deleted = true;
    message.text = '';
    message.deletedAt = new Date().toISOString();
    saveDatabase(db);
    emitChat({ type: 'delete', conversationId: message.conversationId, participants: participantsOf(message), message: visibleMessage(message) });
    res.json({ success: true, message: visibleMessage(message) });
  });

  app.post('/api/chat/read', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const conversationId = String(req.body?.conversationId || '');
    const db = withDb();
    if (!canAccessConversation(db, email, conversationId)) {
      return res.status(403).json({ error: 'دسترسی به این گفتگو مجاز نیست.' });
    }
    const changed: any[] = [];
    for (const message of db.chatMessages) {
      if (message.conversationId !== conversationId || message.deleted) continue;
      if (cleanEmail(message.sender) === email) continue;
      if (!Array.isArray(message.readBy)) message.readBy = [];
      if (!message.readBy.includes(email)) {
        message.readBy.push(email);
        message.read = true;
        message.status = 'read';
        changed.push(visibleMessage(message));
      }
    }
    if (changed.length) {
      saveDatabase(db);
      const participants = Array.from(new Set(changed.flatMap((m) => participantsOf(m))));
      emitChat({ type: 'read', conversationId, participants, messages: changed });
    }
    res.json({ success: true, messages: changed });
  });

  app.get('/api/chat/stream', (req, res) => {
    const email = cleanEmail(req.query.email);
    const db = withDb();
    if (!findUser(db, email)) return res.status(401).end();
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`data: ${JSON.stringify({ type: 'ready' })}\n\n`);
    const unsubscribe = onChat((event) => {
      const participants = (event.participants || []).map(cleanEmail);
      const admin = isAdminRole(findUser(withDb(), email)?.role);
      if (participants.includes(email) || (admin && String(event.conversationId || '').startsWith('support:'))) {
        res.write(`data: ${JSON.stringify(event)}\n\n`);
      }
    });
    const ping = setInterval(() => res.write(': ping\n\n'), 20000);
    req.on('close', () => {
      clearInterval(ping);
      unsubscribe();
    });
  });

  app.get('/api/cases', (req, res) => {
    const email = cleanEmail(req.query.email);
    const db = withDb();
    const user = email ? findUser(db, email) : null;
    if (email && !user) return res.status(401).json({ error: 'کاربر معتبر نیست.' });
    const list = db.cases.filter((item: any) => !email || isAdminRole(user?.role) || canAccessCase(db, item, email));
    res.json(list.map((item: any) => ({ ...item, internalNotes: isAdminRole(user?.role) ? item.internalNotes : undefined })));
  });

  app.post('/api/cases', (req, res) => {
    const email = cleanEmail(req.body?.userEmail);
    const db = withDb();
    const user = findUser(db, email);
    if (!user) return res.status(401).json({ error: 'برای ثبت پرونده ابتدا وارد شوید.' });
    const id = `IRA-2026-${Math.floor(Math.random() * 900000 + 100000)}`;
    const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const item = {
      id,
      buyerEmail: email,
      sellerEmail: cleanEmail(req.body?.sellerEmail),
      manager: SUPPORT_DESK,
      status: 'Pending_Review',
      priority: 'Normal',
      paymentStatus: 'Awaiting',
      authStatus: 'Pending',
      createdAt: now,
      details: req.body?.details || {},
      timeline: defaultTimeline(),
      internalNotes: [],
      chat: [{
        id: `case-msg-${Date.now()}`,
        sender: 'system',
        senderName: 'سامانه',
        text: 'گفتگوی امن پرونده باز شد. هر دو طرف در همین صفحه می‌مانند.',
        createdAt: now,
        createdAtIso: new Date().toISOString(),
        readBy: [],
      }],
    };
    db.cases.unshift(item);
    saveDatabase(db);
    emitChat({ type: 'case', caseId: id, participants: caseParticipants(item), case: item });
    res.json({ success: true, case: item });
  });

  app.get('/api/cases/:id', (req, res) => {
    const email = cleanEmail(req.query.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پرونده پیدا نشد.' });
    if (!canAccessCase(db, item, email)) return res.status(403).json({ error: 'دسترسی به این پرونده مجاز نیست.' });
    const user = findUser(db, email);
    const payload = { ...item };
    if (!isAdminRole(user?.role)) delete payload.internalNotes;
    res.json(payload);
  });

  app.post('/api/cases/:id/message', (req, res) => {
    const email = cleanEmail(req.body?.sender || req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پرونده پیدا نشد.' });
    if (!canAccessCase(db, item, email)) return res.status(403).json({ error: 'دسترسی به این پرونده مجاز نیست.' });
    const user = findUser(db, email);
    if (!user) return res.status(401).json({ error: 'کاربر معتبر نیست.' });
    const clientMessageId = String(req.body?.clientMessageId || '');
    if (clientMessageId) {
      const existing = (item.chat || []).find((m: any) => m.clientMessageId === clientMessageId);
      if (existing) return res.json({ success: true, case: item, message: existing, duplicate: true });
    }
    const text = escapeText(req.body?.text);
    if (!text && !req.body?.fileUrl) return res.status(400).json({ error: 'متن پیام خالی است.' });
    const now = new Date();
    const message = {
      id: `case-msg-${now.getTime()}-${crypto.randomBytes(2).toString('hex')}`,
      clientMessageId: clientMessageId || undefined,
      sender: email,
      senderName: user.username || email.split('@')[0],
      text,
      replyToId: req.body?.replyToId || null,
      fileUrl: req.body?.fileUrl || null,
      fileName: req.body?.fileName || null,
      fileType: req.body?.fileType || null,
      createdAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAtIso: now.toISOString(),
      readBy: [email],
      status: 'delivered',
      deleted: false,
    };
    item.chat = item.chat || [];
    item.chat.push(message);
    saveDatabase(db);
    emitChat({ type: 'case-message', caseId: item.id, participants: caseParticipants(item), message, case: item });
    res.json({ success: true, case: item, message });
  });

  app.post('/api/cases/:id/message/:messageId/edit', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    const message = item?.chat?.find((m: any) => m.id === req.params.messageId);
    if (!item || !message) return res.status(404).json({ error: 'پیام پیدا نشد.' });
    if (cleanEmail(message.sender) !== email) return res.status(403).json({ error: 'فقط فرستنده می‌تواند ویرایش کند.' });
    if (Date.now() - new Date(message.createdAtIso || 0).getTime() > EDIT_WINDOW_MS) {
      return res.status(403).json({ error: 'مهلت ویرایش تمام شده است.' });
    }
    message.text = escapeText(req.body?.text);
    message.editedAt = new Date().toISOString();
    saveDatabase(db);
    emitChat({ type: 'case-message', caseId: item.id, participants: caseParticipants(item), message, case: item });
    res.json({ success: true, case: item, message });
  });

  app.post('/api/cases/:id/message/:messageId/delete', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    const message = item?.chat?.find((m: any) => m.id === req.params.messageId);
    if (!item || !message) return res.status(404).json({ error: 'پیام پیدا نشد.' });
    if (cleanEmail(message.sender) !== email) return res.status(403).json({ error: 'فقط فرستنده می‌تواند حذف کند.' });
    message.deleted = true;
    message.text = '';
    saveDatabase(db);
    emitChat({ type: 'case-message', caseId: item.id, participants: caseParticipants(item), message, case: item });
    res.json({ success: true, case: item, message });
  });

  app.post('/api/cases/:id/read', (req, res) => {
    const email = cleanEmail(req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پرونده پیدا نشد.' });
    if (!canAccessCase(db, item, email)) return res.status(403).json({ error: 'دسترسی مجاز نیست.' });
    for (const message of item.chat || []) {
      if (cleanEmail(message.sender) === email || message.sender === 'system') continue;
      message.readBy = Array.isArray(message.readBy) ? message.readBy : [];
      if (!message.readBy.includes(email)) message.readBy.push(email);
      message.status = 'read';
    }
    saveDatabase(db);
    emitChat({ type: 'case-read', caseId: item.id, participants: caseParticipants(item), case: item });
    res.json({ success: true, case: item });
  });

  app.post('/api/cases/:id/status', (req, res) => {
    const email = cleanEmail(req.body?.userEmail || req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پرونده پیدا نشد.' });
    const user = findUser(db, email);
    if (!user || !isAdminRole(user.role)) return res.status(403).json({ error: 'فقط مدیر می‌تواند وضعیت را تغییر دهد.' });
    if (req.body?.status) item.status = String(req.body.status);
    if (req.body?.priority) item.priority = String(req.body.priority);
    if (req.body?.paymentStatus) item.paymentStatus = String(req.body.paymentStatus);
    if (req.body?.authStatus) item.authStatus = String(req.body.authStatus);
    saveDatabase(db);
    res.json({ success: true, case: item });
  });

  app.post('/api/cases/:id/manager', (req, res) => {
    const email = cleanEmail(req.body?.userEmail || req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پرونده پیدا نشد.' });
    const user = findUser(db, email);
    if (!user || !isAdminRole(user.role)) return res.status(403).json({ error: 'فقط مدیر می‌تواند کارشناس را تعیین کند.' });
    item.manager = cleanEmail(req.body?.manager) || SUPPORT_DESK;
    saveDatabase(db);
    res.json({ success: true, case: item });
  });

  app.post('/api/cases/:id/internal-notes', (req, res) => {
    const email = cleanEmail(req.body?.adminEmail || req.body?.email);
    const db = withDb();
    const item = db.cases.find((c: any) => c.id === req.params.id);
    if (!item) return res.status(404).json({ error: 'پرونده پیدا نشد.' });
    const user = findUser(db, email);
    if (!user || !isAdminRole(user.role)) return res.status(403).json({ error: 'یادداشت داخلی فقط برای مدیر است.' });
    item.internalNotes = item.internalNotes || [];
    item.internalNotes.push({
      id: `note-${Date.now()}`,
      adminEmail: email,
      text: escapeText(req.body?.text),
      createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
    });
    saveDatabase(db);
    res.json({ success: true, case: item });
  });
}

function otherParty(conversationId: string, email: string) {
  if (conversationId.startsWith('support:')) {
    const owner = conversationId.slice('support:'.length);
    return email === owner ? SUPPORT_DESK : owner;
  }
  if (conversationId.startsWith('dm:')) {
    const parts = conversationId.slice(3).split('|');
    return parts.find((p) => p !== email) || parts[0];
  }
  return conversationId;
}

async function verifyGoogle(credential: unknown, nonce: unknown) {
  pruneMaps();
  const nonceKey = String(nonce || '');
  const nonceExp = nonces.get(nonceKey);
  if (!nonceExp || nonceExp < Date.now()) {
    const error: any = new Error('نشست ورود گوگل منقضی یا نامعتبر است. دوباره تلاش کنید.');
    error.status = 400;
    throw error;
  }
  nonces.delete(nonceKey);
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  if (!clientId) {
    const error: any = new Error('شناسه گوگل در سرور تنظیم نشده است.');
    error.status = 503;
    throw error;
  }
  const token = String(credential || '');
  if (!token) {
    const error: any = new Error('توکن گوگل دریافت نشد.');
    error.status = 400;
    throw error;
  }
  const digest = crypto.createHash('sha256').update(token).digest('hex');
  if (usedTokens.has(digest)) {
    const error: any = new Error('این توکن قبلاً استفاده شده است.');
    error.status = 401;
    throw error;
  }
  const client = new OAuth2Client(clientId);
  const ticket = await client.verifyIdToken({ idToken: token, audience: clientId });
  const payload = ticket.getPayload();
  if (!payload?.sub || !payload.email) {
    const error: any = new Error('هویت گوگل ناقص است.');
    error.status = 401;
    throw error;
  }
  if (payload.iss !== 'accounts.google.com' && payload.iss !== 'https://accounts.google.com') {
    const error: any = new Error('صادرکننده توکن گوگل معتبر نیست.');
    error.status = 401;
    throw error;
  }
  if (!payload.email_verified) {
    const error: any = new Error('ایمیل گوگل تأیید نشده است.');
    error.status = 401;
    throw error;
  }
  usedTokens.set(digest, Date.now() + 10 * 60 * 1000);
  return {
    sub: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name: payload.name || '',
    picture: payload.picture || '',
  };
}
