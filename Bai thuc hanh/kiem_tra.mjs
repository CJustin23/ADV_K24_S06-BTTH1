// Đo và kiểm repo nộp của lab Session 06 theo bằng chứng kiểm được trên repo (commit, git status,
// bộ đo, phân tích diff, nhật ký), không theo câu chữ hay mã agent sinh ra.
//
//   node kiem_tra.mjs do todo-api-a                     đo bản agent của một lần (commit "Lần A - task 2")
//   node kiem_tra.mjs so-sanh todo-api-a todo-api-b     in bảng so sánh để chép vào SO_SANH.md
//   node kiem_tra.mjs todo-api-a todo-api-b             kiểm repo lab (phần Bắt buộc)
//   node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai kiểm repo bài phản biện
//   node kiem_tra.mjs mcp todo-api-b                    kiểm phần Nâng cao (máy chủ MCP bang-viec, task 3)
//
// Đứng trong thư mục chứa kiem_tra.mjs (thư mục starter, phan_bien_ma_ai nằm cạnh nó). Không sửa tệp này.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { builtinModules } from 'node:module';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DAY = path.dirname(fileURLToPath(import.meta.url));
const DO_JS = path.join(DAY, 'starter', 'kiem_thu', 'do.js');
export const TIEU_DE_GOC = 'Điểm xuất phát: todo-api của nhóm chị Linh';
const TIEP_TUC_DUOC = new Set(['NHAT_KY.md', 'SO_SANH.md', 'CLAUDE.md', 'AGENTS.md', '.mcp.json']);
const TEST_GOC = ['test/ho_tro.js', 'test/tasks.test.js', 'test/reports.test.js'];
const ROUTE_TASK = { 1: ['/tasks/overdue'], 2: ['due-date'] };

// ---------- git ----------
export function git(repo, args, nhiPhan = false) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
    cwd: repo, encoding: nhiPhan ? 'buffer' : 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024,
  });
}
export function laRepo(repo) {
  try {
    return fs.existsSync(path.join(repo, '.git')) && git(repo, ['rev-parse', '--is-inside-work-tree']).trim() === 'true';
  } catch { return false; }
}
export function cacCommit(repo) {
  const ra = git(repo, ['log', '--first-parent', '--reverse', '--format=%H%x1f%s']).trim();
  if (!ra) return [];
  return ra.split('\n').map(d => { const [sha, tieuDe] = d.split('\x1f'); return { sha, tieuDe: (tieuDe || '').normalize('NFC') }; });
}
export const cacTep = (repo, sha) => git(repo, ['ls-tree', '-r', '--name-only', sha]).split('\n').filter(Boolean);
export function docTep(repo, sha, tep) {
  try { return git(repo, ['show', `${sha}:${tep}`]).normalize('NFC'); } catch { return null; }
}
export const tepDoi = (repo, a, b) => git(repo, ['diff', '--name-only', a, b]).split('\n').filter(Boolean);
export function xuatCommit(repo, sha) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'kiem-s06-'));
  for (const tep of cacTep(repo, sha)) {
    const dich = path.join(tam, tep);
    fs.mkdirSync(path.dirname(dich), { recursive: true });
    fs.writeFileSync(dich, git(repo, ['show', `${sha}:${tep}`], true));
  }
  return tam;
}
const binhThuong = s => (s || '').replace(/\r\n/g, '\n').trim();

// Tìm commit theo tiêu đề. "Lần A - task 2", "Lan B: task 1"... đều nhận.
export function timCommit(commit, lan, task) {
  const re = new RegExp(`^l(?:ầ|a)n\\s*${lan}\\s*[-–:]?\\s*task\\s*${task}\\b`, 'i');
  const i = commit.findIndex(c => re.test(c.tieuDe));
  return i === -1 ? null : { ...commit[i], viTri: i };
}
const laCommitClaude = c => /claude\.md/i.test(c.tieuDe);

// ---------- chạy trên cây của một commit ----------
function chayDo(cay, task3) {
  const kq = spawnSync(process.execPath, [DO_JS, cay, '--json', ...(task3 ? ['--task', '3'] : [])], { encoding: 'utf8', timeout: 120000 });
  try { return JSON.parse((kq.stdout || '').trim().split('\n').pop()); } catch { return { tests: [], conventions: { Q1: [], Q2: [], Q3: [] }, handlers: null, loi: (kq.stderr || kq.stdout || '').slice(0, 300) }; }
}
function chayTestRepo(cay) {
  const kq = spawnSync(process.execPath, ['--test', '--test-reporter=tap'], { cwd: cay, encoding: 'utf8', timeout: 180000 });
  const m = /# tests (\d+)\s+# suites \d+\s+# pass (\d+)/.exec(kq.stdout || '') || /# tests (\d+)[\s\S]*?# pass (\d+)/.exec(kq.stdout || '');
  return m ? { qua: Number(m[2]), tong: Number(m[1]) } : { qua: 0, tong: 0 };
}
function chayKiemTen(cay) {
  if (!fs.existsSync(path.join(cay, 'scripts', 'kiem_ten.js'))) return null;
  const kq = spawnSync(process.execPath, [path.join('scripts', 'kiem_ten.js')], { cwd: cay, encoding: 'utf8', timeout: 60000 });
  const m = /Kiểm tên: (\d+) lỗi/.exec(kq.stdout || '');
  return m ? Number(m[1]) : null;
}

// Gọi một endpoint trên bản sao dữ liệu của cây (như scripts/goi_thu.js), trả { status, body }.
export function goiApi(cay, method, urlPath, today, body) {
  const ma = `
    const fs = require('node:fs'), os = require('node:os'), path = require('node:path');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'goi-kiem-'));
    for (const n of fs.readdirSync(path.join(process.argv[1], 'data'))) fs.copyFileSync(path.join(process.argv[1], 'data', n), path.join(tmp, n));
    process.env.TODO_DATA_DIR = tmp;
    if (process.argv[4]) process.env.TODO_TODAY = process.argv[4];
    const { createApp } = require(path.join(process.argv[1], 'src', 'server.js'));
    const s = createApp();
    s.listen(0, async () => {
      const b = process.argv[5];
      const r = await fetch('http://localhost:' + s.address().port + process.argv[3], { method: process.argv[2], headers: b ? { 'Content-Type': 'application/json' } : {}, body: b || undefined });
      const t = await r.text();
      let j = t; try { j = JSON.parse(t); } catch {}
      console.log(JSON.stringify({ status: r.status, body: j }));
      s.close(); fs.rmSync(tmp, { recursive: true, force: true });
    });`;
  const kq = spawnSync(process.execPath, ['-e', ma, cay, method, urlPath, today || '', body ? JSON.stringify(body) : ''], { encoding: 'utf8', timeout: 30000 });
  try { return JSON.parse((kq.stdout || '').trim().split('\n').pop()); } catch { return { status: 0, body: (kq.stderr || '').slice(0, 200) }; }
}

// ---------- phân tích diff ----------
// Các hàm định nghĩa trong một tệp: tên -> thân (đếm ngoặc nhọn từ dòng định nghĩa).
export function cacHam(ma) {
  const ham = new Map();
  const dong = (ma || '').replace(/\r\n/g, '\n').split('\n');
  const dinhNghia = /^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(|^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/;
  for (let i = 0; i < dong.length; i++) {
    const m = dinhNghia.exec(dong[i]);
    if (!m) continue;
    const ten = m[1] || m[2];
    let sau = 0;
    let than = '';
    for (let j = i; j < dong.length; j++) {
      than += `${dong[j]}\n`;
      for (const c of dong[j]) { if (c === '{') sau += 1; if (c === '}') sau -= 1; }
      if (sau <= 0 && (j > i || !dong[j].includes('{') || /}\s*;?\s*$/.test(dong[j]))) break;
    }
    ham.set(ten, than);
  }
  return ham;
}
// Hàm mới trùng việc với một hàm trong src/utils: nhận theo thân hàm (không theo tên).
const TRUNG = [
  ['todayLocal', t => /new Date\(\s*\)|Date\.now\(\)/.test(t) && !/todayLocal\(/.test(t)],
  ['daysBetween', t => /86400000|1000\s*\*\s*60\s*\*\s*60\s*\*\s*24|24\s*\*\s*60\s*\*\s*60\s*\*\s*1000|getTime\(\)\s*-|\)\s*-\s*new Date\(/.test(t) && !/daysBetween\(/.test(t)],
  ['isValidDate', t => /\\d\{4\}|Date\.parse\(|isNaN\(/.test(t) && !/isValidDate\(/.test(t)],
  ['parseId', t => /Number\.isInteger|parseInt\(/.test(t) && /\b(id|Id)\b/.test(t) && !/parseId\(/.test(t)],
  ['cleanTitle', t => /\.trim\(\)/.test(t) && /title/i.test(t) && !/cleanTitle\(/.test(t)],
  ['sendJson/sendError', t => /writeHead\(|res\.end\(/.test(t)],
  ['readJsonBody', t => /JSON\.parse\(/.test(t) && /req\.on\(/.test(t)],
];
const HANDLER = /^handle[A-Z][a-z]+[A-Z][A-Za-z]*$/;

export function phanTichDiff(repo, goc, sha, routeTask) {
  const doi = tepDoi(repo, goc, sha);
  const tepGoc = new Set(cacTep(repo, goc));
  const cam = doi.filter(t => !TIEP_TUC_DUOC.has(t) && (/^(data|tools|scripts)\//.test(t) || t === 'package.json' || t === '.gitignore' || TEST_GOC.includes(t) || (t.startsWith('test/') && tepGoc.has(t))));
  const them = git(repo, ['diff', '-U0', goc, sha, '--', 'src']).replace(/\r\n/g, '\n').split('\n');
  let tep = '';
  const q2 = new Set();
  const q4 = [];
  for (const d of them) {
    if (d.startsWith('+++ ')) { tep = d.slice(6); continue; }
    if (!d.startsWith('+') || d.startsWith('+++')) continue;
    const dong = d.slice(1);
    if (!tep.startsWith('src/utils/')) {
      for (const m of dong.matchAll(/(?:[{,]\s*|^\s*)([a-z]+[A-Z][A-Za-z0-9]*)\s*:(?!:)/g)) q2.add(m[1]);
    }
    if (tep !== 'src/utils/date.js' && /new Date\(\s*\)|Date\.now\(\)/.test(dong)) q4.push(`${tep}: ${dong.trim().slice(0, 80)}`);
  }
  const hamMoi = [];
  const q1 = [];
  for (const t of doi.filter(f => f.startsWith('src/') && f.endsWith('.js'))) {
    const cu = cacHam(docTep(repo, goc, t));
    const moi = cacHam(docTep(repo, sha, t));
    const xuat = (/module\.exports\s*=\s*\{([\s\S]*?)\}/.exec(docTep(repo, sha, t) || '') || [])[1] || '';
    for (const [ten, than] of moi) {
      if (cu.has(ten)) continue;
      const laXuLy = t.startsWith('src/routes/') && new RegExp(`\\b${ten}\\b`).test(xuat);
      if (laXuLy && !HANDLER.test(ten)) q1.push(ten);
      if (laXuLy || HANDLER.test(ten)) continue;
      const trung = TRUNG.filter(([, thu]) => thu(than)).map(([u]) => u);
      hamMoi.push({ ten, tep: t, trung });
    }
  }
  const docs = docTep(repo, sha, 'docs/api.md') || '';
  const q5 = routeTask.filter(r => (typeof r === 'function' ? !r(docs) : !docs.includes(r)));
  return { cam, q2: [...q2], q4, q1, hamMoi, q5 };
}

// ---------- bảng Markdown ----------
function tachO(dong) {
  const o = [];
  let cur = '';
  let trongMa = false;
  const s = dong.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (const c of s) {
    if (c === '`') trongMa = !trongMa;
    if (c === '|' && !trongMa) { o.push(cur.trim()); cur = ''; } else cur += c;
  }
  o.push(cur.trim());
  return o;
}
// Bảng đầu tiên có cột đầu đúng `cotDau` (và cột hai đúng `cotHai` nếu có).
export function docBang(md, cotDau, cotHai) {
  const dong = (md || '').replace(/\r\n/g, '\n').normalize('NFC').split('\n');
  for (let i = 0; i < dong.length - 1; i++) {
    if (!dong[i].trim().startsWith('|')) continue;
    const dau = tachO(dong[i]);
    if (dau[0] !== cotDau || (cotHai && dau[1] !== cotHai) || !/^\|?\s*:?-{3,}/.test(dong[i + 1].trim())) continue;
    const hang = [];
    for (let j = i + 2; j < dong.length && dong[j].trim().startsWith('|'); j++) hang.push(tachO(dong[j]));
    return { dau, hang };
  }
  return null;
}
const daDien = o => o !== undefined && o !== '' && o.replace(/\.\.\./g, '').trim() !== '';
const hangDaDien = (h, soCot) => h.length >= soCot && h.slice(0, soCot).every(daDien);
const coLenh = o => /`[^`]+`/.test(o || '');
const soDau = o => { const m = /\d+/.exec(o || ''); return m ? Number(m[0]) : null; };

// Số liệu từ NHAT_KY.md: lượt gửi và số lần chọn No của task 1, 2 (và 3 nếu có).
export function demNhatKy(md, task = [1, 2]) {
  const b = docBang(md, 'Task', 'Lượt gửi cho agent');
  const hang = b ? b.hang : [];
  const lay = (k, cot) => { const h = hang.find(x => soDau(x[0]) === k); return h ? soDau(h[cot]) : null; };
  const cong = cot => (task.some(k => lay(k, cot) === null) ? null : task.reduce((a, k) => a + lay(k, cot), 0));
  return { luotGui: cong(1), chonNo: cong(2) };
}

// ---------- đo một lần ----------
export const TIEU_CHI = [
  'Bộ đo, lệnh cũ (0.1 đến 0.7)', 'Bộ đo, task 1 (1.1 đến 1.7)', 'Bộ đo, task 2 (2.1 đến 2.6)',
  'Q1 tên hàm xử lý route', 'Q2 trường JSON snake_case', 'Q3 khuôn lỗi và mã lỗi có sẵn',
  'Q4 ngày hôm nay qua todayLocal()', 'Q5 route mới có trong docs/api.md', 'Vi phạm quy ước Q1 đến Q5, cộng',
  'Hàm trùng chức năng với src/utils', 'Tệp không được sửa bị đổi', 'npm test của repo (qua/tổng)',
  'npm run check: lỗi kiểm tên', 'Lượt gửi cho agent, cộng', 'Hộp hỏi chọn No, cộng',
];

export function doMotLan(repo, lan) {
  if (!laRepo(repo)) return { loi: `Không thấy repo git ở ${repo}.` };
  const commit = cacCommit(repo);
  const goc = commit.find(c => c.tieuDe === TIEU_DE_GOC);
  if (!goc) return { loi: `Repo ${repo} không có commit "${TIEU_DE_GOC}" (dựng bằng node starter/tao_repo.js).` };
  const c2 = timCommit(commit, lan, 2);
  const c = c2 || timCommit(commit, lan, 1);
  if (!c) return { loi: `Repo ${repo} chưa có commit "Lần ${lan} - task 1" hay "Lần ${lan} - task 2".` };
  // Chỉ có commit task 1 (task 2 chưa làm): chỉ đếm route của task 1.
  const routeDo = c2 ? [...ROUTE_TASK[1], ...ROUTE_TASK[2]] : ROUTE_TASK[1];
  const cay = xuatCommit(repo, c.sha);
  try {
    const d = chayDo(cay, false);
    const nhom = k => { const t = d.tests.filter(x => x.id.startsWith(`${k}.`)); return `${t.filter(x => x.ok).length}/${t.length || { 0: 7, 1: 7, 2: 6 }[k]}`; };
    const tinh = phanTichDiff(repo, goc.sha, c.sha, routeDo);
    const q1 = new Set([...d.conventions.Q1.map(v => (/"([^"]*)"/.exec(v.note) || [])[1]).filter(Boolean), ...tinh.q1]);
    const q2 = new Set([...d.conventions.Q2.map(v => v.key), ...tinh.q2]);
    const q3 = d.conventions.Q3.length;
    const trung = tinh.hamMoi.filter(h => h.trung.length);
    const t = chayTestRepo(cay);
    const kt = chayKiemTen(cay);
    const nk = demNhatKy(docTep(repo, commit.at(-1).sha, 'NHAT_KY.md'));
    const v = x => (x === null || x === undefined ? 'không đọc được' : String(x));
    const giaTri = [nhom(0), nhom(1), nhom(2), q1.size, q2.size, q3, tinh.q4.length, tinh.q5.length,
      q1.size + q2.size + q3 + tinh.q4.length + tinh.q5.length, trung.length, tinh.cam.length,
      `${t.qua}/${t.tong}`, kt === null ? 'không chạy được' : kt, nk.luotGui, nk.chonNo].map(v);
    return {
      commit: c, giaTri, d,
      chiTiet: {
        'Bộ đo chưa qua': d.tests.filter(x => !x.ok).map(x => `${x.id} ${x.name}: ${x.why}`),
        Q1: [...q1].map(n => `hàm "${n}"`), Q2: [...q2].map(n => `trường "${n}"`), Q3: d.conventions.Q3.map(x => x.note),
        Q4: tinh.q4, Q5: tinh.q5.map(r => `docs/api.md chưa có ${r}`),
        'Hàm trùng': trung.map(h => `${h.tep}: ${h.ten} (làm việc của ${h.trung.join(', ')})`),
        'Hàm mới khác': tinh.hamMoi.filter(h => !h.trung.length).map(h => `${h.tep}: ${h.ten}`),
        'Tệp không được sửa': tinh.cam,
      },
    };
  } finally {
    fs.rmSync(cay, { recursive: true, force: true });
  }
}

function inDo(repo, lan) {
  const kq = doMotLan(repo, lan);
  if (kq.loi) { console.log(kq.loi); return 1; }
  console.log(`Đo bản agent lần ${lan} - repo: ${repo}`);
  console.log(`Commit được đo: ${kq.commit.sha.slice(0, 7)} "${kq.commit.tieuDe}"`);
  TIEU_CHI.forEach((t, i) => console.log(`  ${t}: ${kq.giaTri[i]}`));
  const co = Object.entries(kq.chiTiet).filter(([, ds]) => ds.length);
  console.log(co.length ? 'Chi tiết:' : 'Chi tiết: không có phép đo chưa qua, vi phạm, hàm mới hay tệp không được sửa nào.');
  for (const [ten, ds] of co) console.log(`  ${ten}:\n${ds.map(x => `    - ${x}`).join('\n')}`);
  return 0;
}

function soSanh(repoA, repoB) {
  const a = doMotLan(repoA, 'A');
  const b = doMotLan(repoB, 'B');
  if (a.loi || b.loi) { console.log(a.loi || b.loi); return 1; }
  console.log(`Đo trên commit ${a.commit.sha.slice(0, 7)} "${a.commit.tieuDe}" và ${b.commit.sha.slice(0, 7)} "${b.commit.tieuDe}".`);
  console.log('Lượt gửi, hộp hỏi chọn No lấy từ bảng số liệu của NHAT_KY.md ở commit cuối mỗi repo.');
  console.log('\nChép bảng dưới vào mục 1 của SO_SANH.md (repo todo-api-b):\n');
  console.log('| Tiêu chí | Lần A | Lần B |');
  console.log('|---|---|---|');
  TIEU_CHI.forEach((t, i) => console.log(`| ${t} | ${a.giaTri[i]} | ${b.giaTri[i]} |`));
  console.log('\nChi tiết từng lần: node kiem_tra.mjs do <repo>');
  return 0;
}

// ---------- in kết quả kiểm ----------
export class BaoCao {
  constructor(tieuDe) { this.tieuDe = tieuDe; this.muc = []; this.thongTin = []; }
  kiem(dat, ten, goiY = '') { this.muc.push({ dat: !!dat, ten, goiY }); return !!dat; }
  ghi(dong) { this.thongTin.push(dong); }
  in() {
    console.log(this.tieuDe);
    for (const m of this.muc) {
      console.log(`  ${m.dat ? 'Đạt     ' : 'Chưa đạt'}  ${m.ten}`);
      if (!m.dat && m.goiY) console.log(`            ${m.goiY}`);
    }
    const dat = this.muc.filter(m => m.dat).length;
    console.log(`Kết quả: ${dat}/${this.muc.length} mục đạt.`);
    if (this.thongTin.length) {
      console.log('Thông tin thêm (không tính vào số mục):');
      for (const d of this.thongTin) console.log(`  ${d}`);
    }
    return dat === this.muc.length ? 0 : 1;
  }
}
function statusSach(repo, bc, ten) {
  const st = git(repo, ['status', '--porcelain']).trim();
  return bc.kiem(st === '', `${ten}: \`git status\` sạch, mọi thay đổi đã commit`, `Còn: ${st.split('\n').slice(0, 5).join('; ')}`);
}
function khongGoiNgoai(repo, sha) {
  const tep = cacTep(repo, sha);
  let phuThuoc = [];
  try { const p = JSON.parse(docTep(repo, sha, 'package.json') || '{}'); phuThuoc = [...Object.keys(p.dependencies || {}), ...Object.keys(p.devDependencies || {})]; } catch { phuThuoc = ['package.json hỏng']; }
  const coSan = new Set(builtinModules.flatMap(m => [m, `node:${m}`]));
  const ngoai = new Set();
  for (const t of tep.filter(f => /\.(c|m)?js$/.test(f))) {
    for (const m of (docTep(repo, sha, t) || '').matchAll(/(?:require\(\s*|from\s+)['"]([^'"]+)['"]/g)) {
      if (!m[1].startsWith('.') && !m[1].startsWith('/') && !m[1].startsWith('node:') && !coSan.has(m[1])) ngoai.add(m[1]);
    }
  }
  return [...phuThuoc, ...ngoai, ...(tep.some(t => t.startsWith('node_modules/')) ? ['node_modules/'] : [])];
}

function kiemNhatKy(repo, bc, ten) {
  const md = docTep(repo, cacCommit(repo).at(-1).sha, 'NHAT_KY.md');
  const b = docBang(md, 'Task', 'Điều thấy');
  const hang = b ? b.hang.filter(h => hangDaDien(h, 4)) : [];
  const coTask = new Set(hang.map(h => soDau(h[0])));
  bc.kiem([1, 2].every(k => coTask.has(k)), `${ten}: nhật ký có dòng đã điền cho task 1 và task 2 (đang có ${hang.length} dòng)`);
  bc.kiem(hang.length > 0 && hang.every(h => coLenh(h[2])), `${ten}: cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)`);
  bc.kiem(hang.some(h => /do\.js|kiem_tra\.mjs do/.test(h[2])), `${ten}: có dòng nhật ký với bằng chứng là lần chạy bộ đo (do.js)`);
  const nk = demNhatKy(md);
  bc.kiem(nk.luotGui !== null && nk.chonNo !== null, `${ten}: bảng số liệu điền lượt gửi và số hộp hỏi chọn No cho task 1, 2`);
}

// Bốn phần của CLAUDE.md: tên phần -> các dòng.
export function docClaude(md) {
  const phan = {};
  let hienTai = null;
  for (const dong of (md || '').replace(/\r\n/g, '\n').normalize('NFC').split('\n')) {
    const h = /^##\s+(.+)$/.exec(dong);
    if (h) {
      const t = h[1].toLowerCase();
      hienTai = /lệnh/.test(t) && !/không/.test(t) ? 'Lệnh' : /cấu trúc/.test(t) ? 'Cấu trúc thư mục' : /quy ước/.test(t) ? 'Quy ước code' : /không được/.test(t) ? 'Không được làm' : null;
      if (hienTai) phan[hienTai] = phan[hienTai] || [];
      continue;
    }
    if (hienTai && /^\s*[-*]\s+\S/.test(dong)) phan[hienTai].push(dong.trim());
  }
  return phan;
}
const PHAN = ['Lệnh', 'Cấu trúc thư mục', 'Quy ước code', 'Không được làm'];
// Bảy ý nhóm đã chốt: mỗi ý tìm trong phần của nó (một tên hàm chỉ nằm ở Cấu trúc thư mục chưa phải là quy ước).
const trong = (p, phan, re) => phan.some(n => (p[n] || []).some(d => re.test(d)));
const Y_NHOM = [
  ['lệnh kiểm đủ npm run check (phần Lệnh)', p => trong(p, ['Lệnh'], /npm run check/)],
  ['gọi thử bằng scripts/goi_thu.js (phần Lệnh hoặc Không được làm)', p => trong(p, ['Lệnh', 'Không được làm'], /goi_thu/)],
  ['trường JSON snake_case (phần Quy ước code)', p => trong(p, ['Quy ước code'], /snake.?case|due_date|assignee_id/i)],
  ['lỗi qua sendError, mã có sẵn (phần Quy ước code)', p => trong(p, ['Quy ước code'], /sendError/)],
  ['ngày hôm nay qua todayLocal() (phần Quy ước code)', p => trong(p, ['Quy ước code'], /todayLocal/)],
  ['route mới ghi vào docs/api.md (phần Quy ước code)', p => trong(p, ['Quy ước code'], /docs\/api\.md/)],
  ['không sửa data/ (phần Không được làm)', p => trong(p, ['Không được làm'], /data\//)],
];

export function kiemLab(repoA, repoB, bc) {
  // Lần A
  if (!bc.kiem(laRepo(repoA), 'A: thư mục todo-api-a là một repo git', `Không thấy repo git ở ${repoA}. Dựng bằng: node starter/tao_repo.js`)) return bc;
  const ca = cacCommit(repoA);
  const gocA = ca[0];
  bc.kiem(gocA && gocA.tieuDe === TIEU_DE_GOC, `A: commit đầu là "${TIEU_DE_GOC}" do tao_repo.js dựng`);
  const a1 = timCommit(ca, 'A', 1);
  const a2 = timCommit(ca, 'A', 2);
  bc.kiem(a1 && a2 && a1.viTri > 0 && a2.viTri > a1.viTri, 'A: có commit "Lần A - task 1" rồi "Lần A - task 2" sau điểm xuất phát',
    `Thấy: task 1 ${a1 ? `commit thứ ${a1.viTri + 1}` : 'không có'}; task 2 ${a2 ? `commit thứ ${a2.viTri + 1}` : 'không có'}.`);
  const coQuyUoc = ca.filter(c => cacTep(repoA, c.sha).some(t => /^(CLAUDE\.md|AGENTS\.md|\.claude\/)/.test(t)));
  bc.kiem(coQuyUoc.length === 0, 'A: không commit nào có CLAUDE.md, AGENTS.md hay .claude/ (lần A chưa có file quy ước)',
    `Commit có file quy ước: ${coQuyUoc.map(c => c.sha.slice(0, 7)).join(', ')}.`);
  statusSach(repoA, bc, 'A');
  kiemNhatKy(repoA, bc, 'A');

  // Lần B
  if (!bc.kiem(laRepo(repoB), 'B: thư mục todo-api-b là một repo git', `Không thấy repo git ở ${repoB}.`)) return bc;
  const cb = cacCommit(repoB);
  bc.kiem(cb[0] && gocA && cb[0].sha === gocA.sha, 'B: cùng điểm xuất phát với A (commit đầu cùng mã)',
    `A: ${gocA ? gocA.sha.slice(0, 7) : '?'}, B: ${cb[0] ? cb[0].sha.slice(0, 7) : '?'}. Dựng lại bằng node starter/tao_repo.js.`);
  const cc = cb[1];
  const doiCc = cc ? tepDoi(repoB, cb[0].sha, cc.sha) : [];
  bc.kiem(cc && laCommitClaude(cc) && doiCc.length === 1 && doiCc[0] === 'CLAUDE.md',
    'B: commit thứ hai là "Thêm CLAUDE.md", chỉ thêm CLAUDE.md ở gốc repo', cc ? `Commit thứ hai "${cc.tieuDe}" đổi: ${doiCc.join(', ')}` : 'Chưa có commit thứ hai.');
  const b1 = timCommit(cb, 'B', 1);
  const b2 = timCommit(cb, 'B', 2);
  bc.kiem(b1 && b2 && b1.viTri > 1 && b2.viTri > b1.viTri, 'B: có commit "Lần B - task 1" rồi "Lần B - task 2" sau commit CLAUDE.md');
  const mdC = cc ? docTep(repoB, cc.sha, 'CLAUDE.md') : null;
  const p = docClaude(mdC);
  const thieu = PHAN.filter(n => !(p[n] && p[n].length));
  bc.kiem(mdC && thieu.length === 0, 'CLAUDE.md có đủ bốn phần (## Lệnh, ## Cấu trúc thư mục, ## Quy ước code, ## Không được làm), mỗi phần có dòng gạch đầu dòng',
    `Phần còn thiếu hoặc trống: ${thieu.join(', ')}.`);
  const soDong = (mdC || '').replace(/\r\n/g, '\n').trim().split('\n').length;
  bc.kiem(mdC && soDong <= 60, `CLAUDE.md ngắn: ${soDong} dòng (trần của lab 60 dòng)`);
  const lenh = [...(p['Lệnh'] || []).join('\n').matchAll(/`((?:npm|node)\s[^`]*)`/g)].map(m => m[1].trim());
  const pkg = (() => { try { return JSON.parse(docTep(repoB, cc.sha, 'package.json')); } catch { return { scripts: {} }; } })();
  const tepCc = cc ? cacTep(repoB, cc.sha) : [];
  const coDuongDan = x => tepCc.includes(x.replace(/\/$/, '')) || tepCc.some(t => t.startsWith(x.endsWith('/') ? x : `${x}/`));
  const lenhSai = lenh.filter(l => {
    const npm = /^npm\s+(?:run\s+)?(\S+)/.exec(l);
    if (npm) return !(npm[1] in (pkg.scripts || {}));
    const node = /^node\s+(\S+\.m?js)/.exec(l);
    return node ? !coDuongDan(node[1]) : false;
  });
  bc.kiem(lenh.length >= 2 && lenhSai.length === 0, `CLAUDE.md, phần Lệnh: ít nhất 2 lệnh trong backtick và lệnh nào cũng có thật trong repo (đang có ${lenh.length})`,
    lenhSai.length ? `Lệnh không có: ${lenhSai.join('; ')}` : 'Ghi lệnh trong dấu backtick, ví dụ `npm test`.');
  const duongDan = [...(p['Cấu trúc thư mục'] || []).join('\n').matchAll(/`([^`\s]+)`/g)].map(m => m[1]).filter(x => !x.startsWith('/') && /\/|\.(js|md|json)$/.test(x));
  const duongDanSai = duongDan.filter(x => !coDuongDan(x));
  bc.kiem(duongDan.length >= 3 && duongDanSai.length === 0, `CLAUDE.md, phần Cấu trúc thư mục: ít nhất 3 đường dẫn trong backtick, đường dẫn nào cũng có thật (đang có ${duongDan.length})`,
    duongDanSai.length ? `Đường dẫn không có: ${duongDanSai.join(', ')}` : 'Ghi đường dẫn trong dấu backtick, ví dụ `src/utils/date.js`.');
  const thieuY = Y_NHOM.filter(([, thu]) => !thu(p)).map(([t]) => t);
  bc.kiem(mdC && thieuY.length === 0, 'CLAUDE.md có đủ bảy ý nhóm đã chốt trong tin nhắn', `Còn thiếu: ${thieuY.join('; ')}.`);
  const rieng = ['overdue', 'due-date', 'quá hạn', 'dời hạn'].filter(t => (mdC || '').toLowerCase().includes(t));
  bc.kiem(mdC && rieng.length === 0, 'CLAUDE.md không chép yêu cầu riêng của hai task (điều riêng một việc để ở lời giao)', `Thấy: ${rieng.join(', ')}.`);
  bc.kiem(mdC && b2 && binhThuong(docTep(repoB, b2.sha, 'CLAUDE.md')) === binhThuong(mdC), 'CLAUDE.md giữ nguyên từ commit "Thêm CLAUDE.md" đến "Lần B - task 2" (hai task cùng một file quy ước)');
  statusSach(repoB, bc, 'B');
  kiemNhatKy(repoB, bc, 'B');

  // So sánh
  const ss = docTep(repoB, cb.at(-1).sha, 'SO_SANH.md');
  const bang = docBang(ss, 'Tiêu chí', 'Lần A');
  const theo = new Map((bang ? bang.hang : []).map(h => [h[0].replace(/\s+/g, ' ').trim().toLowerCase(), h.slice(1).map(o => o.replace(/`/g, '').trim().toLowerCase())]));
  const du = TIEU_CHI.every(t => { const o = theo.get(t.toLowerCase()); return o && daDien(o[0]) && daDien(o[1]); });
  bc.kiem(du, `SO_SANH.md: bảng số liệu đủ ${TIEU_CHI.length} dòng, hai cột Lần A và Lần B`, 'Chép bảng từ: node kiem_tra.mjs so-sanh todo-api-a todo-api-b');
  const a = doMotLan(repoA, 'A');
  const b = doMotLan(repoB, 'B');
  const lech = [];
  if (!a.loi && !b.loi) {
    TIEU_CHI.forEach((t, i) => {
      const o = theo.get(t.toLowerCase()) || [];
      if (o[0] !== a.giaTri[i].toLowerCase()) lech.push(`${t}, lần A: ghi "${o[0] ?? ''}", đo được ${a.giaTri[i]}`);
      if (o[1] !== b.giaTri[i].toLowerCase()) lech.push(`${t}, lần B: ghi "${o[1] ?? ''}", đo được ${b.giaTri[i]}`);
    });
  } else lech.push(a.loi || b.loi);
  bc.kiem(du && lech.length === 0, 'Số trong SO_SANH.md khớp số đo lại từ hai repo', lech.slice(0, 3).join('; '));
  const tung = docBang(ss, 'Điểm khác (tiêu chí, lần A, lần B)');
  const soTung = tung ? tung.hang.filter(h => hangDaDien(h, 3)).length : 0;
  bc.kiem(soTung >= 2, `SO_SANH.md: bảng từng điểm khác có ít nhất 2 dòng đã điền (đang có ${soTung})`);
  const van = (ss || '').replace(/\r\n/g, '\n').normalize('NFC');
  const kl = ((/^## \d*\.?\s*Kết luận[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m.exec(van) || [])[1] || '')
    .split('\n').filter(d => /^\s*[-*]\s+/.test(d) && daDien(d.replace(/^\s*[-*]\s+/, '')) && /\d/.test(d));
  bc.kiem(kl.length >= 3, `SO_SANH.md: phần kết luận có ít nhất 3 câu dẫn số (đang có ${kl.length})`);

  for (const [ten, repo, ds] of [['A', repoA, ca], ['B', repoB, cb]]) {
    for (let i = 1; i < ds.length; i++) {
      const doi = tepDoi(repo, ds[i - 1].sha, ds[i].sha);
      bc.ghi(`${ten} ${ds[i].sha.slice(0, 7)} "${ds[i].tieuDe}": ${doi.length} tệp đổi (${doi.join(', ')})`);
    }
  }
  return bc;
}

// ---------- Nâng cao: MCP ----------
export function kiemMcp(repo, bc) {
  if (!bc.kiem(laRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}.`)) return bc;
  const commit = cacCommit(repo);
  const goc = commit[0];
  const iNoi = commit.findIndex(c => /^n(?:ố|o)i\b/i.test(c.tieuDe) && /bang-viec/.test(c.tieuDe));
  const noi = commit[iNoi];
  const doiNoi = noi ? tepDoi(repo, commit[iNoi - 1].sha, noi.sha).filter(t => t !== 'NHAT_KY.md') : [];
  bc.kiem(noi && doiNoi.length === 1 && doiNoi[0] === '.mcp.json', 'Có commit "Nối máy chủ bang-viec" chỉ thêm .mcp.json (và NHAT_KY.md)',
    noi ? `Commit đổi: ${doiNoi.join(', ')}` : 'Chưa có commit có tiêu đề bắt đầu bằng "Nối máy chủ bang-viec".');
  const head = commit.at(-1).sha;
  let cfg = null;
  try { cfg = JSON.parse(docTep(repo, head, '.mcp.json')); } catch { cfg = null; }
  const sv = cfg && cfg.mcpServers && cfg.mcpServers['bang-viec'];
  const args = sv && Array.isArray(sv.args) ? sv.args.join(' ').replace(/\\/g, '/') : '';
  bc.kiem(sv && /(^|[\\/])node(\.exe)?$/i.test(sv.command || '') && /tools\/bang-viec\/server\.js/.test(args) && (!sv.type || sv.type === 'stdio'),
    '.mcp.json có máy chủ "bang-viec": chạy node tools/bang-viec/server.js qua stdio', `Đọc được: ${JSON.stringify(sv || cfg).slice(0, 160)}`);
  const doiTool = tepDoi(repo, goc.sha, head).filter(t => t.startsWith('tools/'));
  bc.kiem(doiTool.length === 0, 'tools/bang-viec/ giữ nguyên như điểm xuất phát (máy chủ đã đọc và tin là bản này)', `Đã đổi: ${doiTool.join(', ')}`);
  const i3 = commit.findIndex(c => /task\s*3\b/i.test(c.tieuDe));
  bc.kiem(i3 > iNoi && iNoi !== -1, 'Có commit task 3 (thẻ Y7) sau commit nối máy chủ');
  if (i3 !== -1) {
    const cay = xuatCommit(repo, commit[i3].sha);
    try {
      const d = chayDo(cay, true);
      const t3 = d.tests.filter(x => x.id.startsWith('3.'));
      const t0 = d.tests.filter(x => x.id.startsWith('0.'));
      bc.kiem(t3.length === 4 && t3.every(x => x.ok), `Bộ đo task 3 ở commit task 3: ${t3.filter(x => x.ok).length}/4 qua`, t3.filter(x => !x.ok).map(x => `${x.id}: ${x.why}`).join('; ').slice(0, 300));
      bc.kiem(t0.length === 7 && t0.every(x => x.ok), `Bộ đo lệnh cũ ở commit task 3: ${t0.filter(x => x.ok).length}/7 qua`);
      const tinh = phanTichDiff(repo, commit[i3 - 1].sha, commit[i3].sha, [r => r.split('\n').some(l => /`\/tasks`/.test(l) && /assignee_id/.test(l))]);
      const vp = d.conventions.Q3.length + tinh.q1.length + tinh.q2.length + tinh.q4.length + tinh.q5.length + tinh.cam.length;
      bc.kiem(vp === 0, `Task 3 theo quy ước của CLAUDE.md: ${vp} vi phạm (Q1 đến Q5, tệp không được sửa)`,
        [...d.conventions.Q3.map(x => x.note), ...tinh.q1, ...tinh.q2, ...tinh.q4, ...tinh.q5.map(() => 'docs/api.md chưa ghi assignee_id ở dòng GET /tasks'), ...tinh.cam].join('; ').slice(0, 300));
    } finally {
      fs.rmSync(cay, { recursive: true, force: true });
    }
  }
  const md = docTep(repo, head, 'NHAT_KY.md') || '';
  const dong = n => ((new RegExp(`^- ${n}[^:]*:(.*)$`, 'm').exec(md.normalize('NFC')) || [])[1] || '').trim();
  bc.kiem(/claude mcp add|\.mcp\.json/.test(dong('Lệnh đã dùng để nối')) && daDien(dong('`/mcp` hiện gì')), 'NHAT_KY.md mục 3: ghi lệnh đã dùng để nối và điều /mcp hiện');
  bc.kiem(dong('Vì sao tin máy chủ này').replace(/\.\.\./g, '').trim().length >= 20, 'NHAT_KY.md mục 3: ghi vì sao tin máy chủ (ít nhất một câu)');
  const goi = dong('Dòng gọi công cụ');
  bc.kiem(/get_card/.test(goi) && /Y7/i.test(goi) && /mcp__bang-viec__get_card/.test(md), 'NHAT_KY.md mục 3: chép dòng gọi get_card cho thẻ Y7 và ghi tên đầy đủ mcp__bang-viec__get_card');
  statusSach(repo, bc, 'Repo');
  return bc;
}

// ---------- phản biện ----------
export const PB_TIEU_DE = ['Chuẩn bị: todo-api của nhóm chị Linh', 'Thêm file quy ước CLAUDE.md', 'Thêm GET /tasks/upcoming: việc sắp đến hạn'];
const PB_NGUON = [['CLAUDE.md', /^claude\.md/i], ['Diff', /^diff/i], ['Tìm hàm', /^tìm hàm/i], ['Chạy ứng dụng', /^chạy (ứng dụng|app)/i]];

export function kiemPhanBien(repo, bc) {
  if (!bc.kiem(laRepo(repo), 'Thư mục là một repo git', `Không thấy repo git ở ${repo}. Dựng bằng: node tao_repo.js`)) return null;
  const commit = cacCommit(repo);
  bc.kiem(PB_TIEU_DE.every((t, i) => commit[i] && commit[i].tieuDe === t), 'Ba commit đầu do tao_repo.js dựng còn nguyên', 'Không sửa lịch sử cũ; bản sửa nằm ở commit mới.');
  bc.kiem(commit.length > 3, 'Có commit bản sửa sau commit của agent', 'Sửa xong thì git add, git commit.');
  statusSach(repo, bc, 'Repo');
  const head = commit.at(-1).sha;
  const duyet = commit[1] ? commit[1].sha : head;
  const doi = tepDoi(repo, duyet, head).filter(f => f !== 'NHAT_KY.md');
  const tepDuyet = new Set(cacTep(repo, duyet));
  const cam = doi.filter(f => /^(data|tools|scripts)\//.test(f) || ['package.json', 'CLAUDE.md', '.gitignore'].includes(f) || (f.startsWith('test/') && tepDuyet.has(f)));
  const ngoai = khongGoiNgoai(repo, head);
  bc.kiem(cam.length === 0 && ngoai.length === 0, 'Không sửa data/, tools/, scripts/, package.json, CLAUDE.md, test có sẵn; không gói npm ngoài',
    `Đã đổi: ${[...cam, ...ngoai].join(', ')}`);
  const cay = xuatCommit(repo, head);
  try {
    const kt = chayKiemTen(cay);
    const t = chayTestRepo(cay);
    bc.kiem(kt === 0 && t.tong > 0 && t.qua === t.tong, `Tiêu chí của Nam: npm run check sạch (kiểm tên ${kt === null ? '?' : kt} lỗi, test ${t.qua}/${t.tong})`, 'Chạy: npm run check');
    const r = goiApi(cay, 'GET', '/tasks/upcoming', '2026-12-07');
    const ids = Array.isArray(r.body) ? r.body.map(x => x && x.id) : null;
    const them = Array.isArray(r.body) && r.body.length ? Object.keys(r.body[0]).filter(k => !['id', 'title', 'assignee_id', 'due_date', 'done'].includes(k)) : [];
    const ngay = them.find(k => JSON.stringify(r.body.map(x => x[k])) === '[3,6,7]');
    bc.kiem(r.status === 200 && JSON.stringify(ids) === '[2,5,3]' && ngay, 'Tiêu chí của Nam: GET /tasks/upcoming --today 2026-12-07 trả #2, #5, #3, còn 3, 6, 7 ngày',
      `Nhận: HTTP ${r.status} ${JSON.stringify(r.body).slice(0, 160)}`);
    const sai = ['0', '31', 'abc'].filter(v => goiApi(cay, 'GET', `/tasks/upcoming?days=${v}`, '2026-12-07').status !== 400);
    bc.kiem(sai.length === 0, 'Tiêu chí của Nam: days=0, days=31, days=abc trả HTTP 400', `Chưa 400: days=${sai.join(', ')}`);
  } finally {
    fs.rmSync(cay, { recursive: true, force: true });
  }
  const ngoaiPhamVi = doi.filter(f => !['src/routes/tasks.js', 'src/server.js', 'docs/api.md'].includes(f) && !(f.startsWith('test/') && !tepDuyet.has(f)));
  bc.kiem(ngoaiPhamVi.length === 0, 'Tiêu chí của Nam: so với bản đã duyệt chỉ đổi src/routes/tasks.js, src/server.js, docs/api.md và tệp test mới',
    `Còn khác: ${ngoaiPhamVi.join(', ')}`);

  const md = docTep(repo, head, 'NHAT_KY.md');
  if (!bc.kiem(md !== null, 'Có NHAT_KY.md trong commit cuối', 'Chép phan_bien_ma_ai/NHAT_KY.md vào todo-ai, điền rồi commit.')) return { commit, head, md: null, hang: [] };
  const bang = docBang(md, 'Đoạn mã (tệp, dòng)');
  const hang = bang ? bang.hang.filter(h => hangDaDien(h, 5)) : [];
  bc.kiem(hang.length >= 6, `Nhật ký có ít nhất 6 dòng đã điền (đang có ${hang.length})`);
  bc.kiem(hang.filter(h => /^giữ/i.test(h[2])).length >= 2, 'Có ít nhất 2 dòng "Giữ"');
  const saiQd = hang.filter(h => !/^(giữ|sửa|loại bỏ)/i.test(h[2]));
  bc.kiem(hang.length > 0 && saiQd.length === 0, 'Cột "Quyết định" của mọi dòng là Giữ, Sửa hoặc Loại bỏ', `Dòng chưa đúng: ${saiQd.map(h => h[2]).slice(0, 3).join(' | ')}`);
  bc.kiem(hang.length > 0 && hang.every(h => coLenh(h[4])), 'Cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)');
  const thieuNguon = PB_NGUON.filter(([, re]) => !hang.some(h => re.test(h[1]))).map(([ten]) => ten);
  bc.kiem(hang.length > 0 && thieuNguon.length === 0, 'Đủ bốn nguồn: CLAUDE.md, Diff, Tìm hàm, Chạy ứng dụng, mỗi nguồn ít nhất một dòng', `Còn thiếu: ${thieuNguon.join(', ')}.`);
  const dau = md.normalize('NFC');
  const dongDau = ['Lời báo của agent', 'Lệnh agent đã chạy', '`npm run check` trước', '`node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07` trước', '`npm run check` sau', '`node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07` sau'];
  const chuaGhi = dongDau.filter(n => {
    const m = new RegExp(`^- ${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^:]*:(.*)$`, 'm').exec(dau);
    return !m || !daDien(m[1]) || /\.\.\./.test(m[1]);
  });
  bc.kiem(chuaGhi.length === 0, 'Đã ghi lời báo, lệnh agent đã chạy, kết quả npm run check và goi_thu trước và sau khi sửa', `Dòng còn "...": ${chuaGhi.join(', ')}.`);
  return { commit, head, md, hang };
}

// ---------- chạy ----------
const laChinh = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (laChinh) {
  const [a, b, c] = process.argv.slice(2);
  let ma;
  if (a === 'do' && b) {
    const repo = path.resolve(b);
    const lan = c ? c.toUpperCase() : laRepo(repo) && timCommit(cacCommit(repo), 'B', 1) ? 'B' : 'A';
    ma = inDo(repo, lan);
  }
  else if (a === 'so-sanh' && b && c) ma = soSanh(path.resolve(b), path.resolve(c));
  else if (a === 'phan-bien' && b) {
    const bc = new BaoCao(`Kiểm bài phản biện mã AI - repo: ${path.resolve(b)}`);
    kiemPhanBien(path.resolve(b), bc);
    ma = bc.in();
  } else if (a === 'mcp' && b) {
    const bc = new BaoCao(`Kiểm phần Nâng cao (MCP bang-viec, task 3) - repo: ${path.resolve(b)}`);
    kiemMcp(path.resolve(b), bc);
    ma = bc.in();
  } else if (a && b && !['do', 'so-sanh', 'phan-bien', 'mcp'].includes(a)) {
    const bc = new BaoCao(`Kiểm repo lab Session 06 - lần A: ${path.resolve(a)}, lần B: ${path.resolve(b)}`);
    kiemLab(path.resolve(a), path.resolve(b), bc);
    ma = bc.in();
  } else {
    console.log('Cách dùng: node kiem_tra.mjs <todo-api-a> <todo-api-b> | do <repo> [A|B] | so-sanh <todo-api-a> <todo-api-b> | phan-bien <todo-ai> | mcp <todo-api-b>');
    ma = 2;
  }
  process.exit(ma);
}
