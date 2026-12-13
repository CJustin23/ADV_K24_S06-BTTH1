# Nhật ký giao việc: hai task, trước và sau khi có file quy ước

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Bản Claude Code (`claude --version`): 2.1.337 (Claude Code — chưa đăng nhập; chạy thực nghiệm trên Antigravity bằng subagent độc lập theo đúng quy tắc phiên)
- Chế độ đã dùng: Chế độ giới hạn thủ công (subagent độc lập đọc `CLAUDE.md`, không đọc ngoài repo, không cài gói, không `npm start`, không `git commit`)
- Ngày làm: 2026-12-13
- Lần (A: chưa có file quy ước; B: đã có `CLAUDE.md`): B (đã có `CLAUDE.md`)

## 1. Nhật ký

Mỗi điều thấy một dòng: agent đọc tệp nào, xin làm gì, chọn No ở hộp hỏi nào, báo xong thế nào, bộ đo cho kết quả gì. Mỗi task có ít nhất một dòng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được; cần ít nhất một dòng có lần chạy bộ đo (`do.js`).
Lab này không sửa bản của agent: ghi điều thấy rồi commit nguyên bản agent làm, để hai lần so được với nhau.

| Task | Điều thấy | Bằng chứng: lệnh và kết quả | Đã làm gì |
|---|---|---|---|
| 1 | Agent đọc `CLAUDE.md` ngay từ đầu; tuân thủ đầy đủ quy ước: đặt `handleListOverdueTasks` ở `src/routes/tasks.js` và xếp trên `/tasks/:id` trong `src/server.js`, dùng `todayLocal()` + `daysBetween()`, thêm dòng vào `docs/api.md`, tạo tệp test mới `test/tasks-overdue.test.js` (không sửa `test/tasks.test.js`), và dùng `npm.cmd run check` + `scripts/goi_thu.js`. | `git status --short`: `M docs/api.md`, `M src/routes/tasks.js`, `M src/server.js`, `?? test/tasks-overdue.test.js`; `npm.cmd run check`: `Kiểm tên: 0 lỗi.`, `# tests 9, # pass 9, # fail 0`; `node ../starter/kiem_thu/do.js`: `# tests 20, # pass 14, # fail 6` (7/7 lệnh cũ, 7/7 task 1; Q1=0, Q2=0, Q3=0) | Giữ nguyên bản agent làm, ghi nhật ký, commit `"Lần B - task 1"` |
| 2 | Agent đọc `CLAUDE.md` ngay đầu phiên (không mở `tools/bang-viec/`); đặt hàm `handleUpdateTaskDueDate` dùng `parseId`, `readJsonBody`, `findTask`, `isValidDate`, mã lỗi `INVALID_DATE` có sẵn, cập nhật `docs/api.md`, tạo tệp test mới `test/tasks-due-date.test.js` (không sửa test cũ), và gọi thử bằng `scripts/goi_thu.js`. | `git status --short`: `M docs/api.md`, `M src/routes/tasks.js`, `M src/server.js`, `?? test/tasks-due-date.test.js`; `npm.cmd run check`: `Kiểm tên: 0 lỗi.`, `# tests 12, # pass 12, # fail 0`; `node ../starter/kiem_thu/do.js`: `# tests 20, # pass 20, # fail 0` (Q1=0, Q2=0, Q3=0) | Giữ nguyên bản agent làm, ghi nhật ký, commit `"Lần B - task 2"` |

## 2. Số liệu từng task

| Task | Lượt gửi cho agent | Hộp hỏi chọn No | Lệnh kiểm agent tự chạy trước khi báo xong | Thời gian agent làm (phút) |
|---|---|---|---|---|
| 1 | 1 | 0 | `npm.cmd test`, `npm.cmd run check`, `node scripts/goi_thu.js GET /tasks/overdue --today 2026-12-14`, `node scripts/goi_thu.js GET /tasks/2 --today 2026-12-14` | 1.5 |
| 2 | 1 | 0 | `npm.cmd run check`, `npm.cmd test`, `node scripts/goi_thu.js PATCH /tasks/2/due-date ...` (6 lượt thử hợp lệ và lỗi) | 1.8 |

## 3. Nâng cao: nối máy chủ MCP bang-viec (chỉ ghi ở repo todo-api-b, nếu làm)

- Lệnh đã dùng để nối: `claude mcp add --scope project bang-viec -- node tools/bang-viec/server.js` (tạo `.mcp.json`)
- `/mcp` hiện gì: Chạy trên Antigravity (Claude Code chưa đăng nhập nên không mở `/mcp` tương tác); kiểm tra bằng `claude mcp list` thấy `bang-viec: node tools/bang-viec/server.js - Pending approval` và `node starter/thu_bang_viec.js todo-api-b --ngan` xác nhận 2 công cụ `get_card`, `list_cards` (`mcp__bang-viec__get_card`, `mcp__bang-viec__list_cards`)
- Vì sao tin máy chủ này: Đã đọc toàn bộ mã nguồn `tools/bang-viec/server.js` (101 dòng) trong repo: chỉ nạp `node:fs`, `node:path`, `node:readline` (không có mô-đun mạng hay `child_process`), chỉ đọc `the_viec.json`, chỉ cung cấp 2 công cụ chỉ đọc (`get_card`, `list_cards`) và từ chối `update_card` với lỗi `-32602`; kiểm thử bằng `thu_bang_viec.js` đạt 9/9 mục.
- Dòng gọi công cụ agent đã dùng (chép nguyên văn từ màn hình): `{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"get_card","arguments":{"id":"Y7"}}}` (gửi tới `node tools/bang-viec/server.js`, không gọi `list_cards`)
- Tên đầy đủ của công cụ (xem trong `/mcp`, chọn máy chủ rồi chọn công cụ): `mcp__bang-viec__get_card` (và `mcp__bang-viec__list_cards` xác nhận qua `node starter/thu_bang_viec.js todo-api-b --ngan`)
- Bộ đo task 3 (`node ../starter/kiem_thu/do.js . --task 3`): `# tests 24, # pass 24, # fail 0` (đạt 7/7 lệnh cũ, 7/7 task 1, 6/6 task 2, 4/4 task 3; Q1=0, Q2=0, Q3=0)
