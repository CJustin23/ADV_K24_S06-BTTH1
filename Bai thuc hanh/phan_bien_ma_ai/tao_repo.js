// Dựng repo todo-ai cho bài phản biện mã AI. Đứng trong thư mục phan_bien_ma_ai rồi gõ:  node tao_repo.js
// Repo có 3 commit: todo-api của nhóm, file quy ước CLAUDE.md của nhóm, và phần agent làm theo
// yêu cầu của Nam (yeu_cau_cua_nam.txt, phien_agent.txt). Tác giả và ngày cố định nên mã commit
// giống nhau trên mọi máy. Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const day = __dirname;
const goc = path.join(day, '..', 'starter', 'todo-api_goc');
const dich = path.resolve(process.argv[2] || path.join(day, 'todo-ai'));
if (fs.existsSync(dich)) {
  console.log(`Đã có ${dich}. Muốn dựng lại từ đầu thì đổi tên hoặc xóa thư mục đó trước.`);
  process.exit(1);
}

function chep(nguon, toi) {
  for (const muc of fs.readdirSync(nguon, { withFileTypes: true })) {
    const a = path.join(nguon, muc.name);
    const b = path.join(toi, muc.name);
    if (muc.isDirectory()) {
      fs.mkdirSync(b, { recursive: true });
      chep(a, b);
    } else fs.copyFileSync(a, b);
  }
}

function git(args, nguoi, email, ngay) {
  const env = { ...process.env };
  if (nguoi) {
    Object.assign(env, {
      GIT_AUTHOR_NAME: nguoi, GIT_AUTHOR_EMAIL: email, GIT_AUTHOR_DATE: ngay,
      GIT_COMMITTER_NAME: nguoi, GIT_COMMITTER_EMAIL: email, GIT_COMMITTER_DATE: ngay,
    });
  }
  return execFileSync('git', ['-c', 'core.autocrlf=false', '-c', 'core.quotepath=false', ...args], {
    cwd: dich, env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  });
}

fs.mkdirSync(dich, { recursive: true });
git(['init', '-q', '-b', 'main']);
git(['config', 'core.autocrlf', 'false']);
git(['config', 'core.quotepath', 'false']);

chep(goc, dich);
git(['add', '-A']);
git(['commit', '-q', '-m', 'Chuẩn bị: todo-api của nhóm chị Linh'], 'Linh', 'linh@example.com', '2026-12-14T08:00:00+07:00');

fs.copyFileSync(path.join(day, 'nguon', 'CLAUDE.md'), path.join(dich, 'CLAUDE.md'));
git(['add', '-A']);
git(['commit', '-q', '-m', 'Thêm file quy ước CLAUDE.md'], 'Bình', 'binh@example.com', '2026-12-14T09:00:00+07:00');

chep(path.join(day, 'nguon', 'ban_agent'), dich);
git(['add', '-A']);
git(['commit', '-q', '-m', 'Thêm GET /tasks/upcoming: việc sắp đến hạn', '-m',
  'Endpoint mới trả việc chưa xong đến hạn trong days ngày tới, mỗi việc kèm số ngày còn lại.\nnpm test qua hết. Đã làm theo CLAUDE.md.'],
'Nam', 'nam@example.com', '2026-12-14T09:40:00+07:00');

console.log(`Đã dựng repo ${dich}`);
console.log(git(['log', '--oneline']).trim());
