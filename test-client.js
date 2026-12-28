const assert = require('node:assert/strict');

const baseUrl = process.env.BASE_URL ?? 'http://localhost:3000';

async function request(method, path, expectedStatus, login, body) {
  const headers = {
    ...(login && { 'X-Login': login, 'X-Password': 'password123' }),
    ...(body && { 'Content-Type': 'application/json' }),
  };
  const response = await fetch(new URL(path, baseUrl), {
    method,
    headers,
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  const text = await response.text();
  assert.equal(response.status, expectedStatus, `${method} ${path}: ${text}`);
  console.log(`${method} ${path} [${login ?? 'anonymous'}] -> ${response.status}`);
  return response.headers.get('content-type')?.includes('application/json')
    ? JSON.parse(text)
    : text;
}

async function runTests() {
  assert.equal(await request('GET', '/', 200), 'Hello World! The server is running.');
  await request('GET', '/documents', 401);
  await request('GET', '/employees', 403, 'user1');
  const documents = await request('GET', '/documents', 200, 'user1');
  const employees = await request('GET', '/employees', 200, 'admin1');
  assert.ok(Array.isArray(documents));
  assert.ok(Array.isArray(employees));
  await request('POST', '/documents', 400, 'user1', { content: 'Test content' });

  const sample = { title: 'Test Doc', content: 'Test content' };
  const created = await request('POST', '/documents', 201, 'user1', sample);
  assert.ok(Number.isSafeInteger(created.id));
  const path = `/documents/${created.id}`;
  try {
    assert.deepEqual(created, { ...sample, id: created.id });
    const updated = await request('GET', '/documents', 200, 'user1');
    assert.ok(updated.some((document) => document.id === created.id));
    await request('DELETE', path, 401);
  } finally {
    assert.equal(await request('DELETE', path, 204, 'admin1'), '');
  }
  await request('DELETE', path, 404, 'admin1');
  await request('GET', '/non-existent', 404, 'admin1');
  console.log('All API tests passed.');
}

runTests().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
