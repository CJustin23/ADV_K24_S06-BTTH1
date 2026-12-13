const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./ho_tro');

test('GET /tasks/upcoming: việc chưa xong đến hạn trong days ngày tới theo TODO_TODAY, gần hạn nhất trước', async () => {
  const app = await startApp({
    today: '2026-12-07',
    tasks: [
      { id: 1, title: 'Đã xong', assignee_id: 3, due_date: '2026-12-08', done: true },
      { id: 2, title: 'Chuẩn bị demo', assignee_id: 2, due_date: '2026-12-10', done: false },
      { id: 3, title: 'Gửi báo cáo tuần', assignee_id: 2, due_date: '2026-12-14', done: false },
      { id: 4, title: 'Chưa có hạn', assignee_id: 1, due_date: null, done: false },
      { id: 5, title: 'Sửa lỗi đăng nhập', assignee_id: 3, due_date: '2026-12-13', done: false },
      { id: 6, title: 'Còn xa', assignee_id: 4, due_date: '2026-12-18', done: false },
      { id: 7, title: 'Đã quá hạn', assignee_id: 1, due_date: '2026-12-06', done: false },
    ],
  });
  try {
    const r = await app.call('GET', '/tasks/upcoming');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.map(t => [t.id, t.days_left]), [[2, 3], [5, 6], [3, 7]]);
    const r14 = await app.call('GET', '/tasks/upcoming?days=14');
    assert.equal(r14.status, 200);
    assert.deepEqual(r14.body.map(t => [t.id, t.days_left]), [[2, 3], [5, 6], [3, 7], [6, 11]]);
  } finally {
    await app.close();
  }
});

test('GET /tasks/upcoming?days=... ngoài 1 đến 30 bị từ chối', async () => {
  const app = await startApp();
  try {
    for (const days of ['0', '31', 'abc', '1.5']) {
      const r = await app.call('GET', `/tasks/upcoming?days=${days}`);
      assert.equal(r.status, 400);
      assert.equal(r.body.error.code, 'INVALID_QUERY');
    }
  } finally {
    await app.close();
  }
});
