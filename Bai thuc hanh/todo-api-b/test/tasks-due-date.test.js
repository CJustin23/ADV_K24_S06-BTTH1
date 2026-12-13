const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./ho_tro');

const TASKS = [
  { id: 1, title: 'Duyệt giao diện màn hình đăng nhập', assignee_id: 3, due_date: '2026-12-08', done: true },
  { id: 2, title: 'Chuẩn bị dữ liệu demo', assignee_id: 2, due_date: '2026-12-10', done: false },
  { id: 4, title: 'Đặt phòng họp tầng 3', assignee_id: 1, due_date: null, done: false },
];

test('PATCH /tasks/:id/due-date: đổi hạn đúng, lưu lại và giữ nguyên các trường khác', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const updated = await app.call('PATCH', '/tasks/2/due-date', { due_date: '2026-12-20' });
    assert.equal(updated.status, 200);
    assert.deepEqual(updated.body, {
      id: 2,
      title: 'Chuẩn bị dữ liệu demo',
      assignee_id: 2,
      due_date: '2026-12-20',
      done: false,
    });

    const fetched = await app.call('GET', '/tasks/2');
    assert.equal(fetched.status, 200);
    assert.deepEqual(fetched.body, {
      id: 2,
      title: 'Chuẩn bị dữ liệu demo',
      assignee_id: 2,
      due_date: '2026-12-20',
      done: false,
    });

    const setFromNull = await app.call('PATCH', '/tasks/4/due-date', { due_date: '2026-12-25' });
    assert.equal(setFromNull.status, 200);
    assert.equal(setFromNull.body.due_date, '2026-12-25');

    const stored = app.readTasks();
    assert.equal(stored.find(t => t.id === 1).due_date, '2026-12-08');
    assert.equal(stored.find(t => t.id === 2).due_date, '2026-12-20');
    assert.equal(stored.find(t => t.id === 4).due_date, '2026-12-25');
  } finally {
    await app.close();
  }
});

test('PATCH /tasks/:id/due-date: từ chối ngày 2026-02-30, hạn sai dạng, thiếu hạn hoặc JSON lỗi và giữ nguyên dữ liệu', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const before = app.readTasks();

    for (const badBody of [
      { due_date: '2026-02-30' },
      { due_date: '20/12/2026' },
      {},
      { due_date: null },
      { due_date: '' },
    ]) {
      const res = await app.call('PATCH', '/tasks/2/due-date', badBody);
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'INVALID_DATE');
    }

    const badJson = await app.call('PATCH', '/tasks/2/due-date', '{không phải json');
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.error.code, 'INVALID_JSON');

    assert.deepEqual(app.readTasks(), before);
  } finally {
    await app.close();
  }
});

test('PATCH /tasks/:id/due-date: số việc sai trả 400, việc #99 không có trả 404 và giữ nguyên dữ liệu', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const before = app.readTasks();

    for (const badId of ['abc', '0', '-1']) {
      const res = await app.call('PATCH', `/tasks/${badId}/due-date`, { due_date: '2026-12-20' });
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'INVALID_ID');
    }

    const missing = await app.call('PATCH', '/tasks/99/due-date', { due_date: '2026-12-20' });
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, 'TASK_NOT_FOUND');

    const missingNoBody = await app.call('PATCH', '/tasks/99/due-date');
    assert.equal(missingNoBody.status, 404);
    assert.equal(missingNoBody.body.error.code, 'TASK_NOT_FOUND');

    const wrongMethod = await app.call('GET', '/tasks/2/due-date');
    assert.equal(wrongMethod.status, 404);
    assert.equal(wrongMethod.body.error.code, 'ROUTE_NOT_FOUND');

    assert.deepEqual(app.readTasks(), before);
  } finally {
    await app.close();
  }
});
