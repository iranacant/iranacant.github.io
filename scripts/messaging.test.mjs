const base = 'http://localhost:3000';

async function json(path, options) {
  const res = await fetch(base + path, options);
  const text = await res.text();
  let body = {};
  try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
  return { status: res.status, body };
}

function assert(cond, message) {
  if (!cond) throw new Error(message);
}

const stamp = Date.now();
const user = {
  email: `chat.${stamp}@example.com`,
  password: 'Testpass123',
  username: `chat${stamp}`,
  mobile: '09120000000',
};

const registered = await json('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(user),
});
assert(registered.status === 200, `register failed ${registered.status}`);

const login = await json('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: user.email, password: user.password }),
});
assert(login.status === 200 && login.body.email === user.email, 'existing login failed');

const adminLogin = await json('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'jasadra749@gmail.com', password: 'sadra9055' }),
});
assert(adminLogin.status === 200, 'admin login failed');

const conversationId = `support:${user.email}`;
const sent = await json('/api/chat/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: user.email, conversationId, text: 'سلام از کاربر', clientMessageId: `c-${stamp}` }),
});
assert(sent.status === 200, 'user send failed');
const again = await json('/api/chat/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: user.email, conversationId, text: 'سلام از کاربر', clientMessageId: `c-${stamp}` }),
});
assert(again.body.duplicate === true, 'duplicate message was inserted');

const reply = await json('/api/chat/messages', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'jasadra749@gmail.com',
    conversationId,
    text: 'پاسخ پشتیبان',
    replyToId: sent.body.message.id,
  }),
});
assert(reply.status === 200, 'admin reply failed');

const thread = await json(`/api/chat/messages?email=${encodeURIComponent(user.email)}&conversationId=${encodeURIComponent(conversationId)}`);
assert(thread.status === 200 && thread.body.length >= 2, 'thread was not persisted');
assert(thread.body.every((m) => m.conversationId === conversationId), 'conversation id changed');

const outsider = await json(`/api/chat/messages?email=nobody@example.com&conversationId=${encodeURIComponent(conversationId)}`);
assert(outsider.status === 401 || outsider.status === 403, 'outsider could read the thread');

const edited = await json(`/api/chat/messages/${sent.body.message.id}/edit`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: user.email, text: 'متن ویرایش‌شده' }),
});
assert(edited.status === 200 && edited.body.message.text === 'متن ویرایش‌شده', 'edit failed');

const stolenEdit = await json(`/api/chat/messages/${sent.body.message.id}/edit`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'jasadra749@gmail.com', text: 'هک' }),
});
assert(stolenEdit.status === 403, 'admin could edit the user message');

const removed = await json(`/api/chat/messages/${sent.body.message.id}/delete`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: user.email }),
});
assert(removed.status === 200 && removed.body.message.deleted === true, 'delete failed');

const created = await json('/api/cases', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ userEmail: user.email, details: { platform: 'Telegram', platformId: 'tester', dealAmount: '100', dealDetails: 'test', phoneNumber: '0912' } }),
});
assert(created.status === 200 && created.body.case?.id, 'case create failed');
const caseId = created.body.case.id;
const caseMessage = await json(`/api/cases/${caseId}/message`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ sender: user.email, text: 'پیام داخل پرونده' }),
});
assert(caseMessage.status === 200, 'case message failed');
const loaded = await json(`/api/cases/${caseId}?email=${encodeURIComponent(user.email)}`);
assert(loaded.status === 200 && loaded.body.chat.some((m) => m.text === 'پیام داخل پرونده'), 'case refresh lost the message');
const blocked = await json(`/api/cases/${caseId}?email=${encodeURIComponent('stranger@example.com')}`);
assert(blocked.status === 401 || blocked.status === 403, 'stranger opened the case');

const googleConfig = await json('/api/auth/google/config');
assert(googleConfig.status === 200 && googleConfig.body.enabled === false, 'google should stay disabled without credentials');
const google = await json('/api/auth/google', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ credential: 'invalid', nonce: googleConfig.body.nonce }),
});
assert(google.status === 503, `google invalid token should be unavailable, got ${google.status}`);
const replay = await json('/api/auth/google', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ credential: 'invalid', nonce: 'expired-nonce' }),
});
assert(replay.status === 400, 'bad nonce was accepted');

console.log('messaging and auth checks passed');
