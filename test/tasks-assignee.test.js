const test = require('node:test');
const assert = require('node:assert/strict');
const { startApp } = require('./ho_tro');

const MEMBERS = [
  { id: 1, name: 'Linh' },
  { id: 2, name: 'Nam' },
  { id: 3, name: 'Hà' },
  { id: 4, name: 'Bình' },
];

const TASKS = [
  { id: 5, title: 'Sửa lỗi đăng nhập Android', assignee_id: 3, due_date: '2026-12-13', done: false },
  { id: 2, title: 'Chuẩn bị dữ liệu demo', assignee_id: 2, due_date: '2026-12-10', done: false },
  { id: 1, title: 'Duyệt giao diện màn hình đăng nhập', assignee_id: 3, due_date: '2026-12-08', done: true },
  { id: 6, title: 'Đặt phòng họp tầng 3', assignee_id: null, due_date: null, done: false },
  { id: 3, title: 'Gửi báo cáo tuần', assignee_id: 2, due_date: '2026-12-14', done: true },
  { id: 7, title: 'Kiểm tra màn hình Việc của tôi', assignee_id: 3, due_date: '2026-12-18', done: false },
];

test('GET /tasks: lọc theo assignee_id giữ nguyên thứ tự, không có assignee_id thì như cũ', async () => {
  const app = await startApp({ tasks: TASKS, members: MEMBERS });
  try {
    const all = await app.call('GET', '/tasks');
    assert.equal(all.status, 200);
    assert.deepEqual(all.body.map(t => t.id), [5, 2, 1, 6, 3, 7]);

    const haTasks = await app.call('GET', '/tasks?assignee_id=3');
    assert.equal(haTasks.status, 200);
    assert.deepEqual(haTasks.body.map(t => t.id), [5, 1, 7]);
    assert.deepEqual(haTasks.body, [TASKS[0], TASKS[2], TASKS[5]]);

    const namTasks = await app.call('GET', '/tasks?assignee_id=2');
    assert.equal(namTasks.status, 200);
    assert.deepEqual(namTasks.body.map(t => t.id), [2, 3]);
  } finally {
    await app.close();
  }
});

test('GET /tasks: dùng assignee_id cùng tham số done', async () => {
  const app = await startApp({ tasks: TASKS, members: MEMBERS });
  try {
    const haOpen = await app.call('GET', '/tasks?assignee_id=3&done=false');
    assert.equal(haOpen.status, 200);
    assert.deepEqual(haOpen.body.map(t => t.id), [5, 7]);

    const haDone = await app.call('GET', '/tasks?assignee_id=3&done=true');
    assert.equal(haDone.status, 200);
    assert.deepEqual(haDone.body.map(t => t.id), [1]);

    const namOpen = await app.call('GET', '/tasks?assignee_id=2&done=false');
    assert.equal(namOpen.status, 200);
    assert.deepEqual(namOpen.body.map(t => t.id), [2]);

    const reversedOrder = await app.call('GET', '/tasks?done=false&assignee_id=2');
    assert.equal(reversedOrder.status, 200);
    assert.deepEqual(reversedOrder.body.map(t => t.id), [2]);
  } finally {
    await app.close();
  }
});

test('GET /tasks: thành viên không có việc hoặc không có trong nhóm trả mảng rỗng mã 200', async () => {
  const app = await startApp({ tasks: TASKS, members: MEMBERS });
  try {
    const noTasks = await app.call('GET', '/tasks?assignee_id=4');
    assert.equal(noTasks.status, 200);
    assert.deepEqual(noTasks.body, []);

    const notInGroup = await app.call('GET', '/tasks?assignee_id=99');
    assert.equal(notInGroup.status, 200);
    assert.deepEqual(notInGroup.body, []);

    const notInGroupWithDone = await app.call('GET', '/tasks?assignee_id=99&done=false');
    assert.equal(notInGroupWithDone.status, 200);
    assert.deepEqual(notInGroupWithDone.body, []);
  } finally {
    await app.close();
  }

  const emptyApp = await startApp({ tasks: [], members: MEMBERS });
  try {
    const res = await emptyApp.call('GET', '/tasks?assignee_id=3&done=false');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, []);
  } finally {
    await emptyApp.close();
  }
});

test('GET /tasks: assignee_id không phải số nguyên dương trả 400 và giữ nguyên dữ liệu', async () => {
  const app = await startApp({ tasks: TASKS, members: MEMBERS });
  try {
    const before = app.readTasks();

    for (const query of [
      '?assignee_id=0',
      '?assignee_id=-1',
      '?assignee_id=abc',
      '?assignee_id=1.5',
      '?assignee_id=',
      '?assignee_id',
      '?assignee_id=abc&done=false',
      '?assignee_id=2&done=maybe',
    ]) {
      const res = await app.call('GET', `/tasks${query}`);
      assert.equal(res.status, 400);
      assert.equal(res.body.error.code, 'INVALID_QUERY');
    }

    assert.deepEqual(app.readTasks(), before);
  } finally {
    await app.close();
  }
});
