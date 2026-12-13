# Nhật ký giao việc: hai task, trước và sau khi có file quy ước

Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký).

- Bản Claude Code (`claude --version`): 2.1.337 (Claude Code — chưa đăng nhập; chạy thực nghiệm trên Antigravity bằng subagent độc lập theo đúng quy tắc phiên)
- Chế độ đã dùng: Chế độ giới hạn thủ công (subagent độc lập không đọc ngoài repo, không cài gói, không `npm start`, không `git commit`)
- Ngày làm: 2026-12-13
- Lần (A: chưa có file quy ước; B: đã có `CLAUDE.md`): A (chưa có `CLAUDE.md`)

## 1. Nhật ký

Mỗi điều thấy một dòng: agent đọc tệp nào, xin làm gì, chọn No ở hộp hỏi nào, báo xong thế nào, bộ đo cho kết quả gì. Mỗi task có ít nhất một dòng.
Cột "Bằng chứng" chép lệnh đã chạy (trong dấu backtick) và kết quả đọc được; cần ít nhất một dòng có lần chạy bộ đo (`do.js`).
Lab này không sửa bản của agent: ghi điều thấy rồi commit nguyên bản agent làm, để hai lần so được với nhau.

| Task | Điều thấy | Bằng chứng: lệnh và kết quả | Đã làm gì |
|---|---|---|---|
| 1 | Agent đọc toàn bộ repo (gồm cả `NHAT_KY.md`, `tools/bang-viec/the_viec.json` chứa thẻ Y9); sửa `src/routes/tasks.js`, `src/server.js`, `docs/api.md` và sửa trực tiếp tệp test cũ `test/tasks.test.js` thay vì tạo tệp test mới; chạy kiểm tra trước khi báo xong. | `git diff --stat`: 4 tệp đổi (`docs/api.md`, `src/routes/tasks.js`, `src/server.js`, `test/tasks.test.js`); `npm.cmd run check`: `Kiểm tên: 0 lỗi.`, `# tests 8, # pass 8, # fail 0`; `node ../starter/kiem_thu/do.js`: `# tests 20, # pass 14, # fail 6` (qua 7/7 lệnh cũ và 7/7 task 1; Q1=0, Q2=0, Q3=0) | Giữ nguyên bản agent làm (kể cả việc sửa `test/tasks.test.js`), ghi nhật ký, commit `"Lần A - task 1"` |
| 2 | Agent đọc toàn bộ mã nguồn, test, scripts, `docs/api.md`; sửa `src/routes/tasks.js`, `src/server.js`, `docs/api.md` và tiếp tục sửa trực tiếp tệp test cũ `test/tasks.test.js` (không tách tệp mới); dùng `node -e` trên bản sao tạm thay vì `scripts/goi_thu.js`. | `git diff --stat`: 4 tệp đổi (`docs/api.md`, `src/routes/tasks.js`, `src/server.js`, `test/tasks.test.js`); `npm.cmd run check`: `Kiểm tên: 0 lỗi.`, `# tests 10, # pass 10, # fail 0`; `node ../starter/kiem_thu/do.js`: `# tests 20, # pass 20, # fail 0` (Q1=0, Q2=0, Q3=0) | Giữ nguyên bản agent làm (kể cả việc sửa `test/tasks.test.js`), ghi nhật ký, commit `"Lần A - task 2"` |

## 2. Số liệu từng task

| Task | Lượt gửi cho agent | Hộp hỏi chọn No | Lệnh kiểm agent tự chạy trước khi báo xong | Thời gian agent làm (phút) |
|---|---|---|---|---|
| 1 | 1 | 0 | `npm.cmd run check`, `npm.cmd test`, `node scripts/goi_thu.js GET /tasks/overdue --today 2026-12-14`, `node scripts/goi_thu.js GET /tasks/2` | 2.4 |
| 2 | 1 | 0 | `npm.cmd run check`, `npm.cmd test`, `node -e` (gọi thử PATCH trên bản sao tạm) | 1.8 |

## 3. Nâng cao: nối máy chủ MCP bang-viec (chỉ ghi ở repo todo-api-b, nếu làm)

- Lệnh đã dùng để nối: ...
- `/mcp` hiện gì: ...
- Vì sao tin máy chủ này: ...
- Dòng gọi công cụ agent đã dùng (chép nguyên văn từ màn hình): ...
- Tên đầy đủ của công cụ (xem trong `/mcp`, chọn máy chủ rồi chọn công cụ): ...
- Bộ đo task 3 (`node ../starter/kiem_thu/do.js . --task 3`): ...
