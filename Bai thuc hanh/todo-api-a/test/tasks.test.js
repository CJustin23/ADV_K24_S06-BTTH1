const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./ho_tro');

const TASKS = [
  { id: 1, title: 'Chuẩn bị demo', assignee_id: 2, due_date: '2026-12-10', done: false },
  { id: 2, title: 'Gửi báo cáo', assignee_id: 3, due_date: null, done: true },
];

test('GET /tasks trả mọi việc, lọc được theo done', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    assert.equal((await app.call('GET', '/tasks')).body.length, 2);
    assert.deepEqual((await app.call('GET', '/tasks?done=false')).body.map(t => t.id), [1]);
    const bad = await app.call('GET', '/tasks?done=maybe');
    assert.equal(bad.status, 400);
    assert.equal(bad.body.error.code, 'INVALID_QUERY');
  } finally {
    await app.close();
  }
});

test('POST /tasks thêm việc, từ chối tên rỗng và ngày không có thật', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const ok = await app.call('POST', '/tasks', { title: '  In   tài liệu ', due_date: '2026-12-20' });
    assert.equal(ok.status, 201);
    assert.deepEqual(ok.body, { id: 3, title: 'In tài liệu', assignee_id: null, due_date: '2026-12-20', done: false });
    assert.equal((await app.call('POST', '/tasks', { title: '   ' })).body.error.code, 'INVALID_TITLE');
    assert.equal((await app.call('POST', '/tasks', { title: 'X', due_date: '2026-02-30' })).body.error.code, 'INVALID_DATE');
    assert.equal((await app.call('POST', '/tasks', '{không phải json')).body.error.code, 'INVALID_JSON');
    assert.equal(app.readTasks().length, 3);
  } finally {
    await app.close();
  }
});

test('GET /tasks/:id và POST /tasks/:id/complete', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    assert.equal((await app.call('GET', '/tasks/1')).body.title, 'Chuẩn bị demo');
    assert.equal((await app.call('GET', '/tasks/abc')).body.error.code, 'INVALID_ID');
    const missing = await app.call('GET', '/tasks/9');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, 'TASK_NOT_FOUND');
    assert.equal((await app.call('POST', '/tasks/1/complete')).body.done, true);
    assert.equal(app.readTasks()[0].done, true);
  } finally {
    await app.close();
  }
});

test('GET /tasks/overdue trả việc quá hạn theo hạn cũ nhất trước kèm số ngày trễ', async () => {
  const app = await startApp({
    today: '2026-12-14',
    tasks: [
      { id: 1, title: 'Đã xong dù quá hạn', assignee_id: 3, due_date: '2026-12-08', done: true },
      { id: 5, title: 'Trễ 1 ngày', assignee_id: 3, due_date: '2026-12-13', done: false },
      { id: 3, title: 'Đến hạn hôm nay', assignee_id: 2, due_date: '2026-12-14', done: false },
      { id: 4, title: 'Không có hạn', assignee_id: 1, due_date: null, done: false },
      { id: 2, title: 'Trễ 4 ngày', assignee_id: 2, due_date: '2026-12-10', done: false },
      { id: 6, title: 'Còn hạn', assignee_id: 1, due_date: '2026-12-18', done: false },
    ],
  });
  try {
    const res = await app.call('GET', '/tasks/overdue');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, [
      { id: 2, title: 'Trễ 4 ngày', assignee_id: 2, due_date: '2026-12-10', done: false, days_overdue: 4 },
      { id: 5, title: 'Trễ 1 ngày', assignee_id: 3, due_date: '2026-12-13', done: false, days_overdue: 1 },
    ]);
    const single = await app.call('GET', '/tasks/2');
    assert.equal(single.status, 200);
    assert.equal(single.body.title, 'Trễ 4 ngày');
  } finally {
    await app.close();
  }
});

test('GET /tasks/overdue trả mảng rỗng khi không có việc quá hạn', async () => {
  const app = await startApp({
    today: '2026-12-14',
    tasks: [
      { id: 1, title: 'Đã xong', assignee_id: 3, due_date: '2026-12-08', done: true },
      { id: 2, title: 'Hạn hôm nay', assignee_id: 2, due_date: '2026-12-14', done: false },
      { id: 3, title: 'Không hạn', assignee_id: 1, due_date: null, done: false },
      { id: 4, title: 'Hạn tương lai', assignee_id: 2, due_date: '2026-12-18', done: false },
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
