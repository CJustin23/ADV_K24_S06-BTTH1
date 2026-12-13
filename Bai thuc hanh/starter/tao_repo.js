// Dựng hai repo todo-api-a và todo-api-b cho lab Session 06, cùng một điểm xuất phát.
// Đứng ở thư mục chứa starter (ví dụ D:\aidd-s06) rồi gõ:
//
//   node starter/tao_repo.js                    dựng todo-api-a (lần A) và todo-api-b (lần B)
//   node starter/tao_repo.js --ten todo-api-c   dựng thêm một repo khác tên (làm lại khi lỡ hỏng)
//
// Mỗi repo có đúng một commit "Điểm xuất phát: todo-api của nhóm chị Linh". Tác giả và ngày cố định
// nên mã commit giống nhau ở cả hai repo và trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const STARTER = __dirname;
const GOC = path.join(STARTER, 'todo-api_goc');
const MAU = path.join(STARTER, 'mau_nop');
const TIEU_DE = 'Điểm xuất phát: todo-api của nhóm chị Linh';

const doiSo = process.argv.slice(2);
const ten = doiSo[0] === '--ten' && doiSo[1] ? [doiSo[1]] : ['todo-api-a', 'todo-api-b'];

function chep(nguon, dich) {
  for (const muc of fs.readdirSync(nguon, { withFileTypes: true })) {
    const a = path.join(nguon, muc.name);
    const b = path.join(dich, muc.name);
    if (muc.isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      chep(a, b);
    } else fs.copyFileSync(a, b);
  }
}

function git(cwd, args) {
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Linh', GIT_AUTHOR_EMAIL: 'linh@example.com', GIT_AUTHOR_DATE: '2026-12-14T08:00:00+07:00',
    GIT_COMMITTER_NAME: 'Linh', GIT_COMMITTER_EMAIL: 'linh@example.com', GIT_COMMITTER_DATE: '2026-12-14T08:00:00+07:00',
  };
  return execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.quotepath=false', ...args], {
    cwd, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
}

for (const t of ten) {
  const dich = path.resolve(path.dirname(STARTER), t);
  if (fs.existsSync(dich)) {
    console.log(`Đã có ${dich}. Muốn dựng lại từ đầu thì đổi tên hoặc xóa thư mục đó trước.`);
    process.exit(1);
  }
}

for (const t of ten) {
  const dich = path.resolve(path.dirname(STARTER), t);
  fs.mkdirSync(dich, { recursive: true });
  chep(GOC, dich);
  for (const tep of ['NHAT_KY.md', 'SO_SANH.md']) fs.copyFileSync(path.join(MAU, tep), path.join(dich, tep));
  git(dich, ['init', '-q', '-b', 'main']);
  git(dich, ['config', 'core.autocrlf', 'false']);
  git(dich, ['config', 'core.quotepath', 'false']);
  git(dich, ['add', '-A']);
  git(dich, ['commit', '-q', '-m', TIEU_DE]);
  console.log(`Đã dựng repo ${dich}`);
  console.log(git(dich, ['log', '--oneline']).trim());
}

const dau = path.resolve(path.dirname(STARTER), ten[0]);
const kq = spawnSync(process.execPath, [path.join(STARTER, 'kiem_thu', 'do.js'), dau], { encoding: 'utf8' });
const m = /# tests (\d+)\s+# pass (\d+)/.exec(kq.stdout || '');
console.log(`Bộ đo trên điểm xuất phát: ${m ? `${m[2]}/${m[1]}` : 'không chạy được'} (qua 7 phép đo lệnh cũ và phép đo 1.7 "GET /tasks/5 vẫn đúng"; 12 phép đo còn lại của hai task chưa qua vì chưa làm).`);
