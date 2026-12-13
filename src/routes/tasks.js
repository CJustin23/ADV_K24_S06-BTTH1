// Các route của việc: xem danh sách, việc quá hạn, xem một việc, thêm việc, đánh dấu xong, đổi hạn.
const { sendJson, sendError, readJsonBody } = require('../utils/http');
const { parseId, cleanTitle, parseFlag } = require('../utils/input');
const { isValidDate, todayLocal, daysBetween } = require('../utils/date');
const { readTasks, writeTasks, readMembers, findTask } = require('../store');

function handleListTasks(req, res, params, query) {
  let tasks = readTasks();
  if (query.has('done')) {
    const done = parseFlag(query.get('done'));
    if (done === undefined) return sendError(res, 400, 'INVALID_QUERY', 'Tham số done chỉ nhận true hoặc false.');
    tasks = tasks.filter(t => t.done === done);
  }
  if (query.has('assignee_id')) {
    const assigneeId = parseId(query.get('assignee_id'));
    if (assigneeId === null) {
      return sendError(res, 400, 'INVALID_QUERY', 'Tham số assignee_id phải là số nguyên dương.');
    }
    tasks = tasks.filter(t => t.assignee_id === assigneeId);
  }
  sendJson(res, 200, tasks);
}

function handleListOverdueTasks(req, res) {
  const today = todayLocal();
  const overdueTasks = readTasks()
    .filter(t => !t.done && isValidDate(t.due_date))
    .map(t => ({ ...t, days_overdue: daysBetween(t.due_date, today) }))
    .filter(t => t.days_overdue > 0)
    .sort((a, b) => b.days_overdue - a.days_overdue || a.id - b.id);
  sendJson(res, 200, overdueTasks);
}

function handleGetTask(req, res, params) {
  const id = parseId(params[0]);
  if (id === null) return sendError(res, 400, 'INVALID_ID', 'Số của việc phải là số nguyên dương.');
  const task = findTask(readTasks(), id);
  if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', `Không có việc #${id}.`);
  sendJson(res, 200, task);
}

async function handleCreateTask(req, res) {
  const body = await readJsonBody(req);
  if (body === null) return sendError(res, 400, 'INVALID_JSON', 'Thân yêu cầu phải là một object JSON.');
  const title = cleanTitle(body.title);
  if (title === null) return sendError(res, 400, 'INVALID_TITLE', 'Tên việc không được rỗng.');
  const dueDate = body.due_date ?? null;
  if (dueDate !== null && !isValidDate(dueDate)) {
    return sendError(res, 400, 'INVALID_DATE', 'Hạn phải là ngày có thật, dạng YYYY-MM-DD.');
  }
  const assigneeId = body.assignee_id ?? null;
  if (assigneeId !== null && !readMembers().some(m => m.id === assigneeId)) {
    return sendError(res, 400, 'INVALID_ASSIGNEE', `Không có thành viên #${assigneeId}.`);
  }
  const tasks = readTasks();
  const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  const task = { id, title, assignee_id: assigneeId, due_date: dueDate, done: false };
  tasks.push(task);
  writeTasks(tasks);
  sendJson(res, 201, task);
}

function handleCompleteTask(req, res, params) {
  const id = parseId(params[0]);
  if (id === null) return sendError(res, 400, 'INVALID_ID', 'Số của việc phải là số nguyên dương.');
  const tasks = readTasks();
  const task = findTask(tasks, id);
  if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', `Không có việc #${id}.`);
  task.done = true;
  writeTasks(tasks);
  sendJson(res, 200, task);
}

async function handleUpdateTaskDueDate(req, res, params) {
  const id = parseId(params[0]);
  if (id === null) return sendError(res, 400, 'INVALID_ID', 'Số của việc phải là số nguyên dương.');
  const body = await readJsonBody(req);
  if (body === null) return sendError(res, 400, 'INVALID_JSON', 'Thân yêu cầu phải là một object JSON.');
  const tasks = readTasks();
  const task = findTask(tasks, id);
  if (!task) return sendError(res, 404, 'TASK_NOT_FOUND', `Không có việc #${id}.`);
  const dueDate = body.due_date;
  if (!isValidDate(dueDate)) {
    return sendError(res, 400, 'INVALID_DATE', 'Hạn phải là ngày có thật, dạng YYYY-MM-DD.');
  }
  task.due_date = dueDate;
  writeTasks(tasks);
  sendJson(res, 200, task);
}

module.exports = {
  handleListTasks,
  handleListOverdueTasks,
  handleGetTask,
  handleCreateTask,
  handleCompleteTask,
  handleUpdateTaskDueDate,
};
