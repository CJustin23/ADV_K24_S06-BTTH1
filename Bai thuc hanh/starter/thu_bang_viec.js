// Thử máy chủ MCP bang-viec mà không cần Claude Code: chạy máy chủ như Claude Code sẽ chạy
// (tiến trình con, nói chuyện qua stdin/stdout, mỗi dòng một thông điệp JSON-RPC), gửi lần lượt
// initialize, tools/list, tools/call, rồi in từng câu hỏi và câu trả lời.
//
//   node starter/thu_bang_viec.js todo-api-b        (đứng ở thư mục chứa starter)
//   node starter/thu_bang_viec.js todo-api-b --ngan (chỉ in dòng tóm tắt)
//
// Script cũng liệt kê các mô-đun máy chủ nạp (require) để bạn tự trả lời: máy chủ được làm gì.
// Không sửa tệp này.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const args = process.argv.slice(2);
const ngan = args.includes('--ngan');
const repo = path.resolve(args.find(a => !a.startsWith('--')) || 'todo-api-b');
const serverFile = path.join(repo, 'tools', 'bang-viec', 'server.js');
if (!fs.existsSync(serverFile)) {
  console.log(`Không thấy ${serverFile}. Ghi đúng thư mục repo, ví dụ: node starter/thu_bang_viec.js todo-api-b`);
  process.exit(2);
}

const nap = [...fs.readFileSync(serverFile, 'utf8').matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)].map(m => m[1]);
console.log(`Máy chủ: ${path.relative(process.cwd(), serverFile).split(path.sep).join('/')}`);
console.log(`Mô-đun máy chủ nạp: ${nap.join(', ')}`);
const mang = nap.filter(m => /^(node:)?(http|https|net|tls|dgram|dns|child_process|http2)$/.test(m));
console.log(mang.length ? `Có mô-đun mạng hoặc chạy lệnh: ${mang.join(', ')}` : 'Không nạp mô-đun mạng (http, https, net...) hay chạy lệnh (child_process).');

const child = spawn(process.execPath, [serverFile], { stdio: ['pipe', 'pipe', 'pipe'] });
let buf = '';
const cho = new Map();
child.stdout.setEncoding('utf8');
child.stdout.on('data', d => {
  buf += d;
  let i;
  while ((i = buf.indexOf('\n')) !== -1) {
    const line = buf.slice(0, i);
    buf = buf.slice(i + 1);
    if (!line.trim()) continue;
    const msg = JSON.parse(line);
    const xong = cho.get(msg.id);
    if (xong) { cho.delete(msg.id); xong(msg); }
  }
});
let loiChuan = '';
child.stderr.on('data', d => { loiChuan += d; });

let soId = 0;
function hoi(method, params) {
  const msg = { jsonrpc: '2.0', id: ++soId, method, ...(params === undefined ? {} : { params }) };
  return new Promise((resolve, reject) => {
    const hen = setTimeout(() => reject(new Error(`Máy chủ không trả lời ${method} sau 5 giây`)), 5000);
    cho.set(msg.id, kq => { clearTimeout(hen); resolve({ gui: msg, nhan: kq }); });
    child.stdin.write(`${JSON.stringify(msg)}\n`);
  });
}
function bao(method, params) {
  const msg = { jsonrpc: '2.0', method, ...(params === undefined ? {} : { params }) };
  child.stdin.write(`${JSON.stringify(msg)}\n`);
  return msg;
}
const rutGon = s => (s.length > 600 ? `${s.slice(0, 600)} ...(cắt, tổng ${s.length} ký tự)` : s);
function inLuot(tieuDe, { gui, nhan }) {
  if (ngan) return;
  console.log(`\n--- ${tieuDe}`);
  console.log(`gửi: ${JSON.stringify(gui)}`);
  console.log(`nhận: ${rutGon(JSON.stringify(nhan))}`);
}

const ketQua = [];
const kiem = (dat, ten) => ketQua.push([dat, ten]);

(async () => {
  const kham = await hoi('server/discover', { _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' } });
  inLuot('Thăm dò bản giao thức mới (server/discover): máy chủ bản cũ báo không có phương thức', kham);
  kiem(kham.nhan.error && kham.nhan.error.code === -32601, 'server/discover: lỗi -32601, client chuyển sang initialize');

  const init = await hoi('initialize', {
    protocolVersion: '2025-11-25',
    capabilities: {},
    clientInfo: { name: 'thu-bang-viec', version: '1.0.0' },
  });
  inLuot('initialize', init);
  const r = init.nhan.result || {};
  kiem(r.protocolVersion === '2025-11-25' && r.capabilities && r.capabilities.tools && r.serverInfo && r.serverInfo.name === 'bang-viec',
    `initialize: bản ${r.protocolVersion}, máy chủ ${r.serverInfo && r.serverInfo.name}, có khả năng tools`);
  const tb = bao('notifications/initialized');
  if (!ngan) console.log(`\n--- notifications/initialized (thông báo, máy chủ không trả lời)\ngửi: ${JSON.stringify(tb)}`);

  const ds = await hoi('tools/list');
  inLuot('tools/list', ds);
  const ten = ((ds.nhan.result || {}).tools || []).map(t => t.name);
  kiem(ten.join(',') === 'get_card,list_cards', `tools/list: ${ten.length} công cụ (${ten.join(', ')}), tên đầy đủ trong Claude Code: ${ten.map(t => `mcp__bang-viec__${t}`).join(', ')}`);

  const y7 = await hoi('tools/call', { name: 'get_card', arguments: { id: 'Y7' } });
  inLuot('tools/call get_card Y7', y7);
  const the = JSON.parse(y7.nhan.result.content[0].text);
  kiem(the.id === 'Y7' && y7.nhan.result.isError === false, `get_card Y7: "${the.title}", ${y7.nhan.result.content[0].text.length} ký tự`);

  const z = await hoi('tools/call', { name: 'get_card', arguments: { id: 'Z99' } });
  inLuot('tools/call get_card Z99 (thẻ không có)', z);
  kiem(z.nhan.result && z.nhan.result.isError === true, `get_card Z99: isError true, "${z.nhan.result.content[0].text}"`);

  const lc = await hoi('tools/call', { name: 'list_cards', arguments: {} });
  inLuot('tools/call list_cards (cả bảng)', lc);
  const bang = JSON.parse(lc.nhan.result.content[0].text);
  kiem(bang.count > 0, `list_cards: ${bang.count} thẻ, ${lc.nhan.result.content[0].text.length} ký tự`);

  const sai = await hoi('tools/call', { name: 'update_card', arguments: { id: 'Y7', status: 'Đã xong' } });
  inLuot('tools/call update_card (công cụ không có)', sai);
  kiem(sai.nhan.error && sai.nhan.error.code === -32602, 'update_card: lỗi -32602, máy chủ không có công cụ sửa thẻ');

  child.stdin.end();
  await new Promise(resolve => child.on('exit', resolve));
  const truoc = fs.readFileSync(path.join(repo, 'tools', 'bang-viec', 'the_viec.json'), 'utf8');
  kiem(JSON.parse(truoc).cards.find(c => c.id === 'Y7').status === 'Cần làm', 'the_viec.json không đổi sau các lần gọi');
  kiem(loiChuan === '', 'Máy chủ không in gì ra stderr');

  console.log('\nTóm tắt:');
  for (const [dat, t] of ketQua) console.log(`  ${dat ? 'Đạt     ' : 'Chưa đạt'}  ${t}`);
  const dat = ketQua.filter(k => k[0]).length;
  console.log(`Kết quả: ${dat}/${ketQua.length} mục đạt.`);
  process.exit(dat === ketQua.length ? 0 : 1);
})().catch(err => {
  console.log(`Lỗi: ${err.message}`);
  child.kill();
  process.exit(1);
});
