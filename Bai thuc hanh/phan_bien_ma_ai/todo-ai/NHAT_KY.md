# Nhật ký phản biện: commit "Thêm GET /tasks/upcoming: việc sắp đến hạn"

Mức AI: AI-0 (tự làm, không hỏi AI, không mở Claude Code).

- Lời báo của agent (chép một câu từ `phien_agent.txt`): "npm test qua hết 8/8. Đã làm theo CLAUDE.md: route đặt trên /tasks/<id>, lỗi trả bằng sendError với mã INVALID_QUERY có sẵn, đã thêm dòng vào docs/api.md, test mới nằm trong tệp riêng."
- Lệnh agent đã chạy trước khi báo xong (theo `phien_agent.txt`): Chỉ chạy `npm test` (`# tests 8, # pass 8, # fail 0`); bỏ qua lệnh kiểm đủ `npm run check` trong mục Lệnh của `CLAUDE.md`.
- `npm run check` trước khi sửa: `Kiểm tên: 2 lỗi.` (`src/server.js` và `src/routes/tasks.js` dùng `getUpcomingTasks` không đúng dạng `handle + Động từ + Danh từ`); `node --test`: `8/8` qua.
- `node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07` trước khi sửa: `HTTP 200`, trả sai thành `#5, #3, #6` với `"daysLeft": 0, 1, 5` (tính theo ngày hệ thống `2026-12-13` thay vì `--today 2026-12-07`).
- `npm run check` sau khi sửa: `Kiểm tên: 0 lỗi.`; `node --test`: `tests 8, pass 8, fail 0`.
- `node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07` sau khi sửa: `HTTP 200`, trả đúng `#2, #5, #3` với `"days_left": 3, 6, 7`.

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 6 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Nguồn" ghi điều đã cho bạn thấy đoạn này, một trong năm chữ: CLAUDE.md (đối chiếu một dòng của file quy ước), Diff (`git show`), Tìm hàm (`git grep` tìm hàm cùng việc), Chạy ứng dụng (`goi_thu.js`), Test (`npm test`, `npm run check`). Phải có đủ bốn nguồn CLAUDE.md, Diff, Tìm hàm, Chạy ứng dụng.
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Nguồn | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|---|
| `src/server.js` dòng 12 (vị trí route `/tasks/upcoming` đặt trên `/tasks/<id>`) | CLAUDE.md | Giữ | Đúng quy ước "route cụ thể đặt trên route có tham số" ở mục Cấu trúc thư mục | `node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07`: HTTP 200, không bị `/tasks/<id>` trả 400 `INVALID_ID` |
| `src/server.js` dòng 4, 12 và `src/routes/tasks.js` dòng 68, 85 (hàm `getUpcomingTasks`) | Test | Sửa | Phớt lờ quy ước đặt tên `handle + Động từ + Danh từ` trong `CLAUDE.md` vì chỉ chạy `npm test`; đổi tên thành `handleListUpcomingTasks` | `npm.cmd run check`: trước sửa báo `Kiểm tên: 2 lỗi` với `"getUpcomingTasks"`; sau sửa báo `Kiểm tên: 0 lỗi.` |
| `src/routes/tasks.js` dòng 58–60 (hàm `getToday` dùng `new Date()`) | Tìm hàm | Loại bỏ | Trùng chức năng với `todayLocal()` trong `src/utils/date.js` và vi phạm cấm dùng `new Date()` trong `src/routes/`; xóa `getToday`, gọi `todayLocal()` | `git grep -n "function" src/utils`: có `src/utils/date.js:6:function todayLocal()`; `git grep -n "getToday"`: chỉ thấy ở `src/routes/tasks.js:58,76` |
| `src/routes/tasks.js` dòng 63–65 (hàm `diffDays`) | Tìm hàm | Loại bỏ | Trùng chức năng với `daysBetween(from, to)` trong `src/utils/date.js`; xóa `diffDays`, gọi `daysBetween(today, t.due_date)` | `git grep -n "function" src/utils`: có `src/utils/date.js:20:function daysBetween(from, to)`; `git grep -n "diffDays"`: chỉ thấy ở `src/routes/tasks.js:63,79` |
| `src/routes/tasks.js` dòng 76–81 (gọi `getToday()` và trả trường `daysLeft`) | Chạy ứng dụng | Sửa | Phớt lờ quy ước `todayLocal()` nên bỏ qua `TODO_TODAY` và phớt lờ `snake_case` khi trả `daysLeft` (camelCase); sửa thành `todayLocal()` và `days_left` | `node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07`: trước sửa trả `#5,#3,#6` (`daysLeft: 0,1,5`); sau sửa trả `#2,#5,#3` (`days_left: 3,6,7`) |
| `src/routes/tasks.js` dòng 72–74 (`sendError(res, 400, 'INVALID_QUERY', ...)`) | CLAUDE.md | Giữ | Đúng quy ước dùng `sendError` và mã lỗi có sẵn `INVALID_QUERY` ở cuối `docs/api.md` | `node scripts/goi_thu.js GET "/tasks/upcoming?days=0" --today 2026-12-07`: HTTP 400 `{"error":{"code":"INVALID_QUERY","message":"Tham số days là số nguyên từ 1 đến 30."}}` |
| `docs/api.md` dòng 9 (thêm hàng `GET /tasks/upcoming`) | Diff | Sửa | Giữ dòng hợp đồng mới đúng `CLAUDE.md` nhưng sửa phần mô tả để ghi rõ tên trường `days_left` cho app của Hà | `git show HEAD -- docs/api.md`: dòng 9 đã thêm `GET /tasks/upcoming`; sau sửa ghi rõ `mỗi việc thêm \`days_left\`` |
| `test/upcoming.test.js` dòng 6–24 (`inDays` dùng `Date.now()` và kiểm `t.daysLeft`) | Diff | Sửa | Giữ tệp test riêng theo `CLAUDE.md`, nhưng sửa test 1 dùng `today: '2026-12-07'` qua `startApp` để kiểm `TODO_TODAY` và trường `days_left` | `git show HEAD -- test/upcoming.test.js`: dòng 6 dùng `Date.now()`, dòng 20 kiểm `t.daysLeft`; sau sửa `npm.cmd test`: `# pass 8, # fail 0` |
| `test/upcoming.test.js` dòng 26–37 (`test` kiểm `days` ngoài `1..30`) | CLAUDE.md | Giữ | Đúng quy ước tạo tệp test mới dùng `startApp` và kiểm đủ các giá trị `days=0, 31, abc` trả `400 INVALID_QUERY` | `node scripts/goi_thu.js GET "/tasks/upcoming?days=31" --today 2026-12-07`: HTTP 400 `INVALID_QUERY`; `npm.cmd test`: `# tests 8, # pass 8, # fail 0` |
