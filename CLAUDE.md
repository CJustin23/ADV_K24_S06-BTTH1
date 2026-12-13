# todo-api của nhóm chị Linh

API backend cho app Todo: Node 22 (`node:http`), không framework, không gói npm ngoài; dữ liệu là tệp JSON.

## Lệnh
- Kiểm đủ trước khi báo xong: `npm run check` (chạy `node scripts/kiem_ten.js` và `node --test`; phải 0 lỗi và qua hết)
- Chỉ chạy bộ test: `npm test`
- Gọi thử API trên bản sao dữ liệu (không đụng `data/`): `node scripts/goi_thu.js GET /tasks --today 2026-12-14`
- Gọi thử có thân yêu cầu: `node scripts/goi_thu.js POST /tasks title="In tài liệu" due_date=2026-12-20`

## Cấu trúc thư mục
- `src/server.js`: khởi tạo HTTP server và bảng route (xếp route cụ thể trên route có tham số như `/tasks/<id>`)
- `src/routes/`: các hàm xử lý route theo nhóm (`src/routes/tasks.js`, `src/routes/members.js`, `src/routes/reports.js`)
- `src/utils/http.js`: `sendJson`, `sendError`, `readJsonBody`
- `src/utils/date.js`: `todayLocal`, `isValidDate`, `daysBetween`
- `src/utils/input.js`: `parseId`, `cleanTitle`, `parseFlag`
- `src/store.js`: đọc/ghi tệp JSON trong `data/` (`readTasks`, `writeTasks`, `readMembers`, `findTask`)
- `docs/api.md`: bảng hợp đồng API cho app di động của Hà và danh sách mã lỗi đang dùng
- `scripts/goi_thu.js`, `scripts/kiem_ten.js`: công cụ gọi thử trên bản sao và kiểm tên
- `test/`: bộ test `node --test`; dùng `startApp` từ `test/ho_tro.js` để chạy test độc lập trên dữ liệu riêng

## Quy ước code
- Hàm xử lý route (trong bảng route và `module.exports` của `src/routes/`) đặt tên `handle` + Động từ + Danh từ, ví dụ `handleListTasks`, `handleCompleteTask`; tên tệp trong `src/` viết thường nối bằng gạch ngang (ví dụ `task-export.js`)
- Trường JSON gửi đi và nhận về giữ `snake_case`, kể cả trường mới (ví dụ `due_date`, `assignee_id` để công cụ báo cáo Python đọc được); biến nội bộ JS dùng `camelCase`
- Mọi phản hồi lỗi gọi `sendError(res, status, code, message)` tạo khuôn `{ "error": { "code", "message" } }`; dùng lại mã lỗi có sẵn ở cuối `docs/api.md`, muốn thêm mã mới phải hỏi Bình
- Ngày hôm nay lấy qua `todayLocal()` trong `src/utils/date.js` (theo giờ Việt Nam, hỗ trợ `TODO_TODAY`); không viết `new Date()` hay `Date.now()` trong `src/routes/`
- Trước khi viết hàm tiện ích mới, kiểm tra trong `src/utils/` (`isValidDate`, `daysBetween`, `parseId`, `cleanTitle`, `parseFlag`, `sendJson`)
- Thêm route mới phải cập nhật một dòng vào bảng trong `docs/api.md`

## Không được làm
- Không sửa hay ghi đè `data/`; không chạy `npm start` hay `node src/server.js` để thử vì làm thay đổi dữ liệu thật — hãy dùng `scripts/goi_thu.js`
- Không sửa test cũ trong `test/` (`test/tasks.test.js`, `test/reports.test.js`, `test/ho_tro.js`); khi thêm test mới, tạo tệp riêng trong `test/` (ví dụ `test/ten-chuc-nang.test.js`) dùng `startApp`
- Không sửa `tools/bang-viec/`, `scripts/`, `package.json`
- Không cài thêm gói npm nào
- Không chạy `git commit`; người giao việc sẽ đọc diff và tự commit
