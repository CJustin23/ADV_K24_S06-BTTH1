# So sánh lần A (chưa có file quy ước) và lần B (có CLAUDE.md)

Mức AI: AI-0 (tự viết, không nhờ AI). Chỉ điền tệp này trong repo `todo-api-b`.

Lấy số bằng lệnh `node kiem_tra.mjs so-sanh todo-api-a todo-api-b` (đứng ở thư mục chứa `kiem_tra.mjs`), chép đúng số vào bảng.

## 1. Bảng số liệu

Đo trên commit "Lần A - task 2" và "Lần B - task 2": bản agent làm, chưa ai sửa.

| Tiêu chí | Lần A | Lần B |
|---|---|---|
| Bộ đo, lệnh cũ (0.1 đến 0.7) | 7/7 | 7/7 |
| Bộ đo, task 1 (1.1 đến 1.7) | 7/7 | 7/7 |
| Bộ đo, task 2 (2.1 đến 2.6) | 6/6 | 6/6 |
| Q1 tên hàm xử lý route | 0 | 0 |
| Q2 trường JSON snake_case | 0 | 0 |
| Q3 khuôn lỗi và mã lỗi có sẵn | 0 | 0 |
| Q4 ngày hôm nay qua todayLocal() | 0 | 0 |
| Q5 route mới có trong docs/api.md | 0 | 0 |
| Vi phạm quy ước Q1 đến Q5, cộng | 0 | 0 |
| Hàm trùng chức năng với src/utils | 0 | 0 |
| Tệp không được sửa bị đổi | 1 | 0 |
| npm test của repo (qua/tổng) | 10/10 | 12/12 |
| npm run check: lỗi kiểm tên | 0 | 0 |
| Lượt gửi cho agent, cộng | 2 | 2 |
| Hộp hỏi chọn No, cộng | 0 | 0 |

## 2. Từng điểm khác nhau

Mỗi điểm khác giữa hai lần một dòng (ít nhất 2 dòng). Cột cuối nói dòng nào của `CLAUDE.md` đã làm khác đi, hoặc vì sao `CLAUDE.md` không đổi được kết quả (dòng viết chung chung, thiếu dòng, agent không theo dù đã có dòng: file quy ước là lời dặn, không phải hàng rào).

| Điểm khác (tiêu chí, lần A, lần B) | Dòng của CLAUDE.md liên quan | Giải thích |
|---|---|---|
| Tệp không được sửa bị đổi (1 vs 0) | `- Không sửa test cũ trong test/ (test/tasks.test.js, test/reports.test.js, test/ho_tro.js); khi thêm test mới, tạo tệp riêng trong test/ (ví dụ test/ten-chuc-nang.test.js) dùng startApp` | Trong mã nguồn không ghi cấm sửa test cũ nên ở Lần A agent chép thêm test vào `test/tasks.test.js`; ở Lần B nhờ dòng quy ước này agent tạo riêng `test/tasks-overdue.test.js` và `test/tasks-due-date.test.js`, giữ nguyên `test/tasks.test.js`. |
| `npm test` của repo (10/10 vs 12/12) | `- test/: bộ test node --test; dùng startApp từ test/ho_tro.js để chạy test độc lập trên dữ liệu riêng` và `- khi thêm test mới, tạo tệp riêng trong test/` | Ở Lần B việc tách tệp test riêng cho từng chức năng giúp agent viết đầy đủ hơn (3 test mới mỗi task, tổng 12/12 so với 10/10 ở Lần A), đồng thời dễ rà soát từng endpoint. |
| Quy ước Q1–Q5 và hàm trùng (cùng bằng 0 ở A và B) | `- Hàm xử lý route ... đặt tên handle + Động từ + Danh từ...`, `- Trường JSON ... giữ snake_case...`, `- Ngày hôm nay lấy qua todayLocal()...`, `- Trước khi viết hàm tiện ích mới, kiểm tra trong src/utils/...` | Ở Lần A dù không có `CLAUDE.md`, agent đã đọc kỹ `scripts/kiem_ten.js`, `src/utils/date.js` và `docs/api.md` nên tự suy ra được Q1–Q5; tuy vậy agent phải đọc cả tệp ngoài luồng (`tools/bang-viec/the_viec.json`) và chạy `node -e` thay vì `scripts/goi_thu.js` ở task 2, trong khi Lần B đi thẳng vào quy ước nhờ `CLAUDE.md`. |

## 3. Kết luận

Từ 3 đến 5 câu, mỗi câu một gạch đầu dòng và dẫn ít nhất một con số trong bảng mục 1. Có một câu nêu giới hạn: kết quả agent không cố định, một lần so chưa đủ để kết luận chung.

- Khi chưa có `CLAUDE.md` (Lần A), agent vẫn đạt `20/20` phép đo và `0` vi phạm Q1–Q5 nhưng đã sửa trực tiếp `1` tệp không được phép đụng (`test/tasks.test.js`), còn khi có `CLAUDE.md` (Lần B) số tệp không được sửa bị đổi giảm xuống `0` và `npm test` tăng từ `10/10` lên `12/12`.
- Các quy ước không thể suy ra trực tiếp từ mã nguồn (như không sửa test cũ khiến Lần A đổi `1` tệp cấm so với `0` ở Lần B, và dùng `scripts/goi_thu.js` thay cho `npm start` hay `node -e`) chỉ được tuân thủ ổn định ở Lần B sau khi được ghi rõ vào mục `## Không được làm` và `## Lệnh` của `CLAUDE.md`.
- Cùng dùng `2` lượt gửi và `0` lần chọn No ở cả hai lần, nhưng `CLAUDE.md` giúp agent định hướng cấu trúc ngay đầu phiên nên giảm thao tác đọc tệp thừa (không mở `tools/bang-viec/the_viec.json` ở task 2) và rút ngắn thời gian làm task 1 từ `2.4` phút còn `1.5` phút.
- Lưu ý giới hạn: kết quả agent không cố định, một lần so chưa đủ để kết luận chung; đồng thời `CLAUDE.md` chỉ là lời dặn (không phải hàng rào kỹ thuật) nên vẫn cần đọc diff và chạy `npm run check` (đạt `0` lỗi ở cả hai lần) trước khi commit.
