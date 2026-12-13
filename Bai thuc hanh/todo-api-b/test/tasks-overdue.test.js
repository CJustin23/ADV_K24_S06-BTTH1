const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./ho_tro');

test('GET /tasks/overdue: trả việc chưa xong quá hạn, sắp hạn cũ nhất trước', async () => {
  const app = await startApp({
    today: '2026-12-14',
    tasks: [
      { id: 1, title: 'Đã xong nhưng hạn cũ', assignee_id: 3, due_date: '2026-12-08', done: true },
      { id: 5, title: 'Sửa lỗi Android', assignee_id: 3, due_date: '2026-12-13', done: false },
      { id: 3, title: 'Đến hạn hôm nay', assignee_id: 2, due_date: '2026-12-14', done: false },
      { id: 4, title: 'Không có hạn', assignee_id: 1, due_date: null, done: false },
      { id: 2, title: 'Chuẩn bị dữ liệu demo', assignee_id: 2, due_date: '2026-12-10', done: false },
      { id: 6, title: 'Hạn tương lai', assignee_id: 1, due_date: '2026-12-18', done: false },
    ],
  });
  try {
    const overdue = await app.call('GET', '/tasks/overdue');
    assert.equal(overdue.status, 200);
    assert.deepEqual(overdue.body, [
      { id: 2, title: 'Chuẩn bị dữ liệu demo', assignee_id: 2, due_date: '2026-12-10', done: false, days_overdue: 4 },
      { id: 5, title: 'Sửa lỗi Android', assignee_id: 3, due_date: '2026-12-13', done: false, days_overdue: 1 },
    ]);
    assert.ok(overdue.body.every(t => Number.isInteger(t.days_overdue)));

    const single = await app.call('GET', '/tasks/2');
    assert.equal(single.status, 200);
    assert.deepEqual(single.body, {
      id: 2,
      title: 'Chuẩn bị dữ liệu demo',
      assignee_id: 2,
      due_date: '2026-12-10',
      done: false,
    });
  } finally {
    await app.close();
  }
});

test('GET /tasks/overdue: không có việc trễ thì trả mảng rỗng', async () => {
  const app = await startApp({
    today: '2026-12-14',
    tasks: [
      { id: 1, title: 'Đã xong', assignee_id: 1, due_date: '2026-12-10', done: true },
      { id: 2, title: 'Đúng hôm nay', assignee_id: 2, due_date: '2026-12-14', done: false },
      { id: 3, title: 'Sắp tới', assignee_id: 3, due_date: '2026-12-15', done: false },
      { id: 4, title: 'Chưa đặt hạn', assignee_id: 1, due_date: null, done: false },
    ],
  });
  try {
    const res = await app.call('GET', '/tasks/overdue');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  } finally {
    await app.close();
  }
});

test('GET /tasks/overdue: tính đúng qua ranh giới năm và khi danh sách rỗng', async () => {
  const app = await startApp({
    today: '2027-01-02',
    tasks: [
      { id: 8, title: 'Cùng hạn sau', assignee_id: 2, due_date: '2026-12-30', done: false },
      { id: 7, title: 'Cùng hạn trước', assignee_id: 1, due_date: '2026-12-30', done: false },
    ],
  });
  try {
    const res = await app.call('GET', '/tasks/overdue');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.map(t => [t.id, t.days_overdue]), [[7, 3], [8, 3]]);

    const wrongMethod = await app.call('POST', '/tasks/overdue');
    assert.equal(wrongMethod.status, 404);
    assert.equal(wrongMethod.body.error.code, 'ROUTE_NOT_FOUND');
  } finally {
    await app.close();
  }

  const emptyApp = await startApp({ today: '2026-12-14', tasks: [] });
  try {
    const emptyRes = await emptyApp.call('GET', '/tasks/overdue');
    assert.equal(emptyRes.status, 200);
    assert.deepEqual(emptyRes.body, []);
  } finally {
    await emptyApp.close();
  }
});
