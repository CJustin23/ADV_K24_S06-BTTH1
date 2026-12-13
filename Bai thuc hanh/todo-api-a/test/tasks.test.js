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

test('PATCH /tasks/:id/due-date đổi hạn đúng và giữ nguyên các trường khác', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const res = await app.call('PATCH', '/tasks/2/due-date', {
      due_date: '2026-12-20',
      title: 'Không được đổi',
      done: false,
      assignee_id: 1,
    });
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, {
      id: 2,
      title: 'Gửi báo cáo',
      assignee_id: 3,
      due_date: '2026-12-20',
      done: true,
    });

    const got = await app.call('GET', '/tasks/2');
    assert.equal(got.status, 200);
    assert.deepEqual(got.body, res.body);

    const res1 = await app.call('PATCH', '/tasks/1/due-date', { due_date: '2026-12-25' });
    assert.equal(res1.status, 200);
    assert.deepEqual(res1.body, {
      id: 1,
      title: 'Chuẩn bị demo',
      assignee_id: 2,
      due_date: '2026-12-25',
      done: false,
    });
    assert.equal((await app.call('GET', '/tasks/1')).body.due_date, '2026-12-25');
    assert.deepEqual(app.readTasks().map(t => t.due_date), ['2026-12-25', '2026-12-20']);
  } finally {
    await app.close();
  }
});

test('PATCH /tasks/:id/due-date trả lỗi 400/404 và giữ nguyên dữ liệu khi đầu vào không hợp lệ', async () => {
  const app = await startApp({ tasks: TASKS });
  try {
    const feb30 = await app.call('PATCH', '/tasks/1/due-date', { due_date: '2026-02-30' });
    assert.equal(feb30.status, 400);
    assert.equal(feb30.body.error.code, 'INVALID_DATE');

    const badFormat = await app.call('PATCH', '/tasks/1/due-date', { due_date: '20/12/2026' });
    assert.equal(badFormat.status, 400);
    assert.equal(badFormat.body.error.code, 'INVALID_DATE');

    const missingField = await app.call('PATCH', '/tasks/1/due-date', {});
    assert.equal(missingField.status, 400);
    assert.equal(missingField.body.error.code, 'INVALID_DATE');

    const emptyBody = await app.call('PATCH', '/tasks/1/due-date');
    assert.equal(emptyBody.status, 400);
    assert.equal(emptyBody.body.error.code, 'INVALID_DATE');

    const nullDate = await app.call('PATCH', '/tasks/1/due-date', { due_date: null });
    assert.equal(nullDate.status, 400);
    assert.equal(nullDate.body.error.code, 'INVALID_DATE');

    const badJson = await app.call('PATCH', '/tasks/1/due-date', '{không phải json');
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.error.code, 'INVALID_JSON');

    const arrayBody = await app.call('PATCH', '/tasks/1/due-date', '[]');
    assert.equal(arrayBody.status, 400);
    assert.equal(arrayBody.body.error.code, 'INVALID_JSON');

    const badId = await app.call('PATCH', '/tasks/abc/due-date', { due_date: '2026-12-20' });
    assert.equal(badId.status, 400);
    assert.equal(badId.body.error.code, 'INVALID_ID');

    const zeroId = await app.call('PATCH', '/tasks/0/due-date', { due_date: '2026-12-20' });
    assert.equal(zeroId.status, 400);
    assert.equal(zeroId.body.error.code, 'INVALID_ID');

    const missingTask = await app.call('PATCH', '/tasks/99/due-date', { due_date: '2026-12-20' });
    assert.equal(missingTask.status, 404);
    assert.equal(missingTask.body.error.code, 'TASK_NOT_FOUND');

    const missingTaskEmptyBody = await app.call('PATCH', '/tasks/99/due-date', {});
    assert.equal(missingTaskEmptyBody.status, 404);
    assert.equal(missingTaskEmptyBody.body.error.code, 'TASK_NOT_FOUND');

    assert.deepEqual(app.readTasks(), TASKS);
  } finally {
    await app.close();
  }
});
