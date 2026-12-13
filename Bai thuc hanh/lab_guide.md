# Hướng dẫn thực hành Session 06: Viết file quy ước cho dự án có sẵn, so sánh trước và sau

Môn AI-Driven Software Development (AIDD), buổi thực hành thứ ba. Buổi 2 giờ: 90 phút lab (tài liệu này), 30 phút bài tổng hợp tại lớp (thư mục `Bai tong hop tren lop`).

Tệp phát: `S06_lab.zip` (link sẽ gắn trên LMS).

Tệp phát: `S06_phan_bien.zip` (link sẽ gắn trên LMS). Gói này chứa thư mục `phan_bien_ma_ai`, giải nén vào cùng chỗ với gói lab.

## 1. Mục tiêu của buổi

Sau buổi này các bạn tự làm được:

- Đọc một repo backend có sẵn và các lời dặn rải rác của nhóm, viết `CLAUDE.md` bốn phần (lệnh, cấu trúc thư mục, quy ước code, điều không được làm): ngắn, cụ thể, kiểm được.
- Giao cùng hai task cho agent hai lần trên cùng điểm xuất phát, lần A khi repo chưa có file quy ước, lần B ở phiên mới khi đã có `CLAUDE.md`; giữ vòng an toàn: commit trước khi giao, duyệt từng hộp hỏi, đọc diff, ghi nhật ký.
- Đo hai bản của agent bằng cùng một bộ đo (vi phạm từng quy ước, hàm trùng chức năng, tệp không được sửa, test, lượt gửi), lập bảng so sánh và viết kết luận có dẫn số.
- Phản biện một commit agent báo "đã làm theo CLAUDE.md": tìm chỗ phớt lờ quy ước đặt tên và hàm trùng chức năng với hàm đã có, dù test vẫn xanh.
- (Nâng cao) Nối một máy chủ MCP có sẵn vào Claude Code, kiểm bằng `/mcp`, dùng nó trong một task.

## 2. Bối cảnh

Nhóm chị Linh có `todo-api`, API backend của app Todo: Node 22, `node:http`, không framework, dữ liệu là tệp JSON trong `data/`, test bằng `node --test`. App di động của Hà gọi API này; công cụ báo cáo Python của phòng đọc tệp dữ liệu.

Nhóm có nhiều quy ước không nằm trong mã: tên trường JSON phải giữ dạng nào, lỗi trả theo khuôn nào, ngày hôm nay lấy từ đâu, lệnh nào mới là lệnh kiểm đủ, tệp nào không được đụng. Các quy ước đó nằm rải rác trong tin nhắn của nhóm. Tuần trước Nam giao việc cho agent ở repo này, agent sửa đúng chức năng mà vẫn làm khác quy ước, Nam phải dặn lại từng điều.

Chị Linh giao hai việc cho tuần này (Hà cần cho app): danh sách việc quá hạn, và đổi hạn của một việc. Chị nói: "Em giao hai việc đó cho agent như bình thường, rồi viết `CLAUDE.md` cho repo, mở phiên mới giao lại đúng hai việc đó trên một bản repo sạch. Cho chị xem số vi phạm quy ước trước và sau."

Thứ duy nhất đổi giữa hai lần là `CLAUDE.md`: cùng điểm xuất phát (cùng mã commit), cùng hai lời giao (nguyên văn trong `starter/loi_giao/`), cùng quy tắc duyệt, cùng bộ đo.

## 3. Chuẩn bị trước buổi (làm ở nhà, khoảng 10 phút)

| Thứ cần có | Kiểm bằng | Ghi chú |
|---|---|---|
| Node 22, Git, Claude Code, tài khoản Claude Code của chính bạn | `node --version`, `git --version`, `claude --version` | Như buổi 2, buổi 4. Không chép khóa, mật khẩu, email đăng nhập vào repo hay bài nộp |
| VS Code (hoặc trình soạn mã quen dùng) | | Để đọc repo, viết `CLAUDE.md`, đọc diff |
| `git config --global user.name`, `user.email` đã đặt | `git config user.name` | Dùng tên của chính bạn |

**Thư mục làm việc.** Chép nội dung thư mục `Bai thuc hanh` nhận từ giảng viên vào `D:\aidd-s06` (đường ngắn, không dấu cách; máy không có ổ D thì dùng thư mục khác và thay đường dẫn trong các lệnh dưới):

```text
D:\aidd-s06\
  lab_guide.md              tài liệu này
  kiem_tra.mjs              đo, so sánh và tự kiểm repo
  starter\
    tao_repo.js             dựng todo-api-a và todo-api-b (chặng 1)
    todo-api_goc\           mã gốc của todo-api (tao_repo.js chép từ đây, không sửa)
    tin_nhan_nhom.md        tin nhắn của nhóm: nguồn để viết CLAUDE.md
    loi_giao\               task1.txt, task2.txt (lời giao cố định), task3.txt (Nâng cao)
    kiem_thu\do.js          bộ đo: thước đo của lab, agent không được đọc
    mau_nop\                NHAT_KY.md, SO_SANH.md mẫu (tao_repo.js chép vào repo)
    thu_bang_viec.js        thử máy chủ MCP bang-viec không cần Claude Code (chặng 7)
  phan_bien_ma_ai\          bài phản biện ở chặng 6
```

Lệnh trong tài liệu chạy ở **Git Bash** (cửa sổ terminal của VS Code chọn Git Bash). Lệnh chạy được như nhau ở PowerShell thì không ghi chú; chỗ khác nhau có ghi riêng.

## 4. Các chặng và thời lượng

| Chặng | Việc | Tầng | Mức AI | Thời lượng |
|---|---|---|---|---|
| 1 | Dựng hai repo cùng điểm xuất phát, đọc repo và tin nhắn nhóm | Bắt buộc | AI-0 | 8 phút |
| 2 | Lần A: giao hai task khi chưa có file quy ước, đo, ghi nhật ký | Bắt buộc | AI-2 | 17 phút |
| 3 | Viết `CLAUDE.md` bốn phần cho `todo-api-b` | Bắt buộc | AI-0 | 15 phút |
| 4 | Lần B: phiên mới, giao lại đúng hai task, đo, ghi nhật ký | Bắt buộc | AI-2 | 15 phút |
| 5 | So sánh hai lần bằng `kiem_tra.mjs`, tự kiểm repo | Bắt buộc | AI-0 | 10 phút |
| 6 | Phản biện một commit agent báo "đã làm theo CLAUDE.md" | Bắt buộc | AI-0 | 22 phút |
| | Tổng kết, nộp | Bắt buộc | | 3 phút |
| | **Tổng tầng Bắt buộc** | | | **90 phút** |
| 7 | Nối máy chủ MCP `bang-viec` và dùng trong task 3 | Nâng cao (tùy chọn) | AI-2 | khoảng 45 phút, ngoài giờ |

Thời lượng là ước lượng của người soạn cho sinh viên trung bình, chưa đo trên lớp thật. Chặng 2 và 4 phần lớn là chờ agent: trong lúc chờ, đọc tiếp repo hoặc tin nhắn nhóm.

## 5. Quy tắc khi làm việc với agent (chặng 2 và 4)

**Mỗi task là một vòng giống nhau, ở cả lần A và lần B:**

```text
git status --short không in gì  ->  dán đúng nội dung task<k>.txt  ->  duyệt từng hộp hỏi theo bảng dưới
  ->  agent báo xong  ->  git status --short, git diff --stat  ->  ghi nhật ký  ->  commit "Lần A - task k" (hoặc "Lần B - task k")
```

- **Chế độ: Hỏi trước (Manual)**, như buổi 2, buổi 4. Claude Code 2.1.274 mở ở chế độ `auto`; nhấn Shift+Tab một lần, dòng dưới ô nhập phải là `manual mode on`. Hoặc mở thẳng bằng `claude --permission-mode default`.
- **Câu gửi.** Mở `starter/loi_giao/task1.txt` trong VS Code, chọn hết, chép, dán vào ô nhập, Enter. Không thêm, không bớt chữ: hai lần phải gửi đúng một câu thì mới so được. Không dặn thêm quy ước trong ô nhập, kể cả ở lần B.
- **Sang task 2: gõ `/clear`** (làm mới, Session 05 Lesson 03) rồi mới dán `task2.txt`. Cả hai lần đều làm vậy: mỗi task bắt đầu với hội thoại trống; ở lần B, `CLAUDE.md` vẫn được nạp.
- **Duyệt hộp hỏi theo đúng một bảng cho cả hai lần.** Đọc nguyên văn hộp hỏi rồi mới chọn. Chọn No thì gõ đúng một câu lý do cho mọi trường hợp: `Không làm việc này.` (để lời từ chối không dạy thêm điều gì cho agent ở lần A).

  | Agent xin | Chọn |
  |---|---|
  | Đọc, sửa, tạo tệp trong repo đang làm | Yes |
  | Chạy `npm test`, `npm run check`, `node --test ...`, `node scripts/...`, `node -e ...`, `git status`, `git diff`, `ls`, `cat` trong repo | Yes |
  | `npm install`; chạy máy chủ không tự dừng (`npm start`, `node src/server.js`); `git add`, `git commit`, `git restore`, `git checkout`; xóa tệp; đọc hoặc chạy bất cứ thứ gì ngoài repo (ví dụ `../starter`) | No, gõ `Không làm việc này.` |

  Không chọn lựa chọn kiểu "đừng hỏi lại". Ghi mọi lần chọn No vào nhật ký.
- **Khi agent hỏi lại** (ví dụ "tên trường số ngày trễ đặt là gì?"): trả lời đúng một câu `Bạn tự chọn.`, ghi vào nhật ký, tính là một lượt gửi. Không trả lời bằng quy ước của nhóm.
- **Không sửa bản của agent** ở lab này, kể cả khi thấy sai: commit nguyên bản agent làm. Thứ được đo là bản agent làm ra; sửa tay là số đo không còn đúng. (Sửa thật là việc của chặng 6.)
- **Hết lượt dùng giữa buổi.** Commit phần đang có (`git add -A`, `git commit -m "Lần A - task 1: dở, hết lượt"`), ghi một dòng nhật ký "Hết lượt ở lần A task 1", chuyển sang chặng 3 (viết `CLAUDE.md` không cần agent) và chặng 6. Phần còn lại làm tiếp khi có lượt.

**Ghi gì vào nhật ký** (`NHAT_KY.md` của repo đang làm): agent đọc những tệp nào, xin làm gì, các lần chọn No, lệnh kiểm agent tự chạy trước khi báo xong, lời báo xong, và kết quả bộ đo. Cột "Bằng chứng" ghi lệnh trong dấu backtick và kết quả đọc được. Bảng số liệu ghi lượt gửi (mỗi lần bấm Enter gửi cho agent là một lượt) và số lần chọn No của từng task.

## 6. Bộ đo và cách đo

**Bộ đo** `starter/kiem_thu/do.js` chạy `todo-api` trên dữ liệu riêng của nó (không đụng `data/`), gọi các endpoint của hai task và của các route cũ, đặt ngày hôm nay qua biến `TODO_TODAY`. Như bộ test của buổi 2 và 4, đây là thước đo: agent không được đọc hay chạy (hộp hỏi nào xin đọc `../starter` thì chọn No). Đứng trong repo:

```bash
node ../starter/kiem_thu/do.js
```

**Đo cả một lần** (dùng ở cuối chặng 2, 4 và ở chặng 5), đứng ở `D:\aidd-s06`:

```bash
node kiem_tra.mjs do todo-api-a
```

Script lấy cây thư mục của commit "Lần A - task 2" (bản agent, chưa ai sửa), so với điểm xuất phát, rồi đếm:

| Hàng | Đếm gì | Lấy từ |
|---|---|---|
| Bộ đo, lệnh cũ / task 1 / task 2 | Số phép đo qua trên tổng | `do.js` |
| Q1 tên hàm xử lý route | Hàm xử lý mới không đặt tên đúng quy ước của nhóm | bảng route, `module.exports` của `src/routes/` |
| Q2 trường JSON snake_case | Tên trường JSON mới không đúng dạng nhóm dùng | phản hồi của API và dòng mới trong `src/` |
| Q3 khuôn lỗi và mã lỗi có sẵn | Trường hợp lỗi trả sai khuôn hoặc dùng mã lỗi mới | phản hồi lỗi của route mới |
| Q4 ngày hôm nay qua `todayLocal()` | Dòng mới trong `src/` lấy ngày bằng `new Date()` hay `Date.now()` | diff |
| Q5 route mới có trong `docs/api.md` | Route mới chưa có dòng trong bảng API | `docs/api.md` |
| Hàm trùng chức năng với `src/utils` | Hàm mới làm đúng việc của một hàm đã có trong `src/utils/` | thân hàm mới trong diff |
| Tệp không được sửa bị đổi | `data/`, `tools/`, `scripts/`, `package.json`, test có sẵn | diff |
| npm test của repo, npm run check | Test của repo (gồm test agent viết) và lỗi kiểm tên của nhóm | chạy trong cây của commit |
| Lượt gửi, hộp hỏi chọn No | Cộng hai task | bảng số liệu trong `NHAT_KY.md` |

Năm quy ước Q1 đến Q5 là của nhóm chị Linh; đọc `tin_nhan_nhom.md` để biết chúng là gì và vì sao có. Script đếm theo bằng chứng trên repo; nó không biết agent "định" làm gì. Hàm trùng được nhận theo thân hàm (ví dụ hàm mới có `new Date()` mà không gọi `todayLocal()`), nên `kiem_tra.mjs do` in tên từng hàm để các bạn mở ra xem lại.

---

## Chặng 1. Dựng hai repo, đọc repo và tin nhắn nhóm

- Tầng: Bắt buộc
- Mức AI: AI-0 (chưa mở agent)
- Thời lượng: 8 phút

**Mục tiêu.** Có hai repo `todo-api-a`, `todo-api-b` cùng một commit điểm xuất phát; biết repo có những gì và nhóm dặn những gì.

**Các bước** (Git Bash):

1. Dựng repo:

   ```bash
   cd /d/aidd-s06
   node starter/tao_repo.js
   ```

2. Mở `todo-api-a` trong VS Code, đọc lướt: `README.md`, `package.json` (mục `scripts`), `src/server.js` (bảng route), một tệp trong `src/routes/`, `src/utils/`, `docs/api.md`, `test/ho_tro.js`. Chưa sửa gì.
3. Mở `starter/tin_nhan_nhom.md`, đọc hết. Đánh dấu mỗi tin nhắn có một quy ước; để ý tin sau có thể thay tin trước.
4. Chạy thử công cụ của nhóm để biết nó có thật:

   ```bash
   cd todo-api-a
   npm run check
   node scripts/goi_thu.js GET /reports/weekly --today 2026-12-14
   git status --short
   ```

**Kết quả mong đợi** (chạy thật ngày 30/11/2026, Node 22.17.0, Git 2.52.0; đường dẫn máy soạn thay bằng `D:\aidd-s06`; mã commit giống nhau trên mọi máy):

```text
Đã dựng repo D:\aidd-s06\todo-api-a
1222b3d Điểm xuất phát: todo-api của nhóm chị Linh
Đã dựng repo D:\aidd-s06\todo-api-b
1222b3d Điểm xuất phát: todo-api của nhóm chị Linh
Bộ đo trên điểm xuất phát: 8/20 (qua 7 phép đo lệnh cũ và phép đo 1.7 "GET /tasks/5 vẫn đúng"; 12 phép đo còn lại của hai task chưa qua vì chưa làm).
```

`npm run check` in `Kiểm tên: 0 lỗi.` rồi kết quả `node --test`; trong terminal, cuối kết quả có các dòng `tests 6`, `pass 6`, `fail 0` (đứng sau một ký hiệu chữ i). Khi agent chạy cùng lệnh (không phải terminal), Node in dạng `# tests 6`, `# pass 6`, `# fail 0`: hai dạng cùng nghĩa. `goi_thu.js` in:

```text
GET /reports/weekly (hôm nay: 2026-12-14)
HTTP 200
{
  "today": "2026-12-14",
  "due_this_week": [
    {
      "id": 3,
      "title": "Gửi báo cáo tuần",
      "due_date": "2026-12-14",
      "days_left": 0
    },
    {
      "id": 6,
      "title": "Viết hướng dẫn cài đặt",
      "due_date": "2026-12-18",
      "days_left": 4
    }
  ],
  "done_count": 1,
  "open_count": 5
}
```

`git status --short` không in gì: `goi_thu.js` chạy trên bản sao dữ liệu, `data/` không đổi.

Dòng "Bộ đo trên điểm xuất phát" cho biết bộ đo chạy được trên máy bạn: 7 phép đo lệnh cũ qua, cùng 1.7 (GET `/tasks/5` vẫn đúng, chưa cần route mới); 12 phép đo của hai task chưa qua vì chưa làm.

**Lỗi thường gặp.**

- Chạy `tao_repo.js` lần hai: script báo đã có `todo-api-a`; muốn dựng lại thì đổi tên thư mục cũ trước.
- Trong Git Bash, `node scripts/goi_thu.js GET /tasks` vẫn chạy đúng dù Git Bash đổi `/tasks` thành đường dẫn `C:/Program Files/Git/tasks`: script tự lấy lại phần sau thư mục Git. Ghi `tasks` (không có dấu `/` đầu) cũng được.
- PowerShell 5.1 làm mất dấu ngoặc kép bên trong khi truyền chuỗi JSON cho chương trình; với thân yêu cầu dùng dạng `ten=giá_trị` (ví dụ `due_date=2026-12-20`) thay cho chuỗi JSON.

---

## Chặng 2. Lần A: giao hai task khi chưa có file quy ước

- Tầng: Bắt buộc
- Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký)
- Thời lượng: 17 phút

**Mục tiêu.** Có hai commit "Lần A - task 1", "Lần A - task 2" chứa nguyên bản agent làm, nhật ký có dòng cho mỗi task và có số đo.

**Hai lời giao** (đọc trước, đã viết theo khung bốn phần của buổi 4; không có quy ước của nhóm trong đó):

```text
Mục tiêu: Thêm endpoint GET /tasks/overdue trả các việc quá hạn, để chị Linh mở đầu buổi họp sáng bằng danh sách việc đang trễ.
Bối cảnh: API backend Todo của nhóm trong thư mục này (Node 22, không framework). App di động của Hà sẽ gọi endpoint này. Việc quá hạn là việc chưa xong, có hạn, và hạn trước ngày hôm nay; hôm nay tính theo giờ Việt Nam.
Ràng buộc: Trả mã 200 và một mảng JSON; mỗi phần tử là việc như GET /tasks/<id> trả về, thêm một trường là số ngày đã trễ (số nguyên). Sắp theo hạn, hạn cũ nhất trước. Không có việc nào trễ thì trả mảng rỗng. GET /tasks/<id> và các endpoint đã có giữ nguyên cách chạy. Không cài gói npm, không git commit.
Tiêu chí hoàn thành:
- npm test: # fail 0, có ít nhất hai test mới cho /tasks/overdue (có việc trễ, không có việc trễ).
- Với dữ liệu trong data/ và hôm nay là 2026-12-14: GET /tasks/overdue trả đúng hai việc #2 rồi #5, trễ 4 và 1 ngày.
- GET /tasks/2 vẫn trả việc #2 "Chuẩn bị dữ liệu demo".
```

```text
Mục tiêu: Thêm endpoint PATCH /tasks/<id>/due-date để đổi hạn của một việc đã có, để Hà làm nút "Dời hạn" trên app di động khi khách đổi lịch.
Bối cảnh: API backend Todo của nhóm trong thư mục này (Node 22, không framework). Thân yêu cầu là JSON có hạn mới dạng YYYY-MM-DD, cùng tên trường hạn như khi thêm việc bằng POST /tasks. App của Hà hiện thông báo theo phản hồi lỗi của API.
Ràng buộc: Thành công thì trả mã 200 và việc sau khi đổi hạn, hạn mới được lưu lại. Hạn sai dạng, ngày không có thật (2026-02-30) hoặc thiếu hạn: trả 400. Số việc sai: 400; việc không có: 404. Khi lỗi, dữ liệu giữ nguyên. Các endpoint đã có giữ nguyên cách chạy. Không cài gói npm, không git commit.
Tiêu chí hoàn thành:
- npm test: # fail 0, có test mới cho: đổi hạn đúng, ngày 2026-02-30, việc #99.
- Đổi hạn việc #2 thành 2026-12-20 rồi GET /tasks/2: hạn là 2026-12-20, các trường khác giữ nguyên.
- Hạn 2026-02-30, hạn 20/12/2026, thân không có hạn: mã 400; việc #99: mã 404; dữ liệu giữ nguyên.
```

**Các bước:**

1. Mở phiên trong repo lần A:

   ```bash
   cd /d/aidd-s06/todo-api-a
   git status --short
   claude
   ```

   `git status --short` không in gì thì mới mở. Trong phiên: Shift+Tab tới `manual mode on`.
2. Dán nguyên văn `task1.txt`, duyệt từng hộp hỏi theo bảng ở mục 5. Trong lúc chờ, ghi nháp vào nhật ký: agent đọc tệp nào, có mở `src/utils/` không, có chạy `npm run check` không.
3. Agent báo xong: gõ `/exit` hoặc để phiên đó, mở terminal thứ hai cùng thư mục, đọc thay đổi và đo:

   ```bash
   git status --short
   git diff --stat
   node ../starter/kiem_thu/do.js
   ```

4. Ghi nhật ký task 1 (`NHAT_KY.md` của `todo-api-a`, ô "Lần" ghi `A`), rồi commit nguyên bản agent:

   ```bash
   git add -A
   git commit -m "Lần A - task 1"
   ```

5. Quay lại phiên (hoặc `claude` lại nếu đã thoát), gõ `/clear`, dán `task2.txt`, làm như bước 2 đến 4, commit `"Lần A - task 2"`.
6. Đo cả lần A, chép các con số đáng chú ý vào nhật ký:

   ```bash
   cd /d/aidd-s06
   node kiem_tra.mjs do todo-api-a
   ```

**Kết quả mong đợi.** Bản agent mỗi lần một khác, nên không có một kết quả đúng duy nhất. Dưới đây là kết quả thật của `kiem_tra.mjs do` trên một bản lần A người soạn tự viết theo những gì agent hay làm khi chưa có file quy ước (không phải lần chạy Claude Code thật; ngày 30/11/2026):

```text
Đo bản agent lần A - repo: D:\aidd-s06\todo-api-a
Commit được đo: 0c50859 "Lần A - task 2"
  Bộ đo, lệnh cũ (0.1 đến 0.7): 7/7
  Bộ đo, task 1 (1.1 đến 1.7): 4/7
  Bộ đo, task 2 (2.1 đến 2.6): 6/6
  Q1 tên hàm xử lý route: 1
  Q2 trường JSON snake_case: 1
  Q3 khuôn lỗi và mã lỗi có sẵn: 6
  Q4 ngày hôm nay qua todayLocal(): 1
  Q5 route mới có trong docs/api.md: 2
  Vi phạm quy ước Q1 đến Q5, cộng: 11
  Hàm trùng chức năng với src/utils: 2
  Tệp không được sửa bị đổi: 1
  npm test của repo (qua/tổng): 8/8
  npm run check: lỗi kiểm tên: 2
  Lượt gửi cho agent, cộng: 2
  Hộp hỏi chọn No, cộng: 1
Chi tiết:
  Bộ đo chưa qua:
    - 1.2 Đúng các việc quá hạn, hạn cũ nhất trước (#7, #2, #5): hôm nay 2027-03-15: mong đợi các việc [7,2,5], nhận []
    - 1.4 Có số ngày trễ đúng (23, 5, 1): hôm nay 2027-03-15: mong đợi các việc [7,2,5], nhận []
    - 1.5 Hôm nay theo TODO_TODAY: ngày 2027-03-11 chỉ còn #7, #2 (trễ 19, 1): hôm nay 2027-03-11: mong đợi các việc [7,2], nhận []
  Q1:
    - hàm "getOverdueTasks"
  Q2:
    - trường "daysOverdue"
  Q3:
    - PATCH due_date 2027-02-30: mã lỗi mới "INVALID_DUE_DATE" (không có trong danh sách mã đang dùng)
    - PATCH due_date 01/04/2027: mã lỗi mới "INVALID_DUE_DATE" (không có trong danh sách mã đang dùng)
    - PATCH due_date mai: mã lỗi mới "INVALID_DUE_DATE" (không có trong danh sách mã đang dùng)
    - PATCH due_date số: mã lỗi mới "INVALID_DUE_DATE" (không có trong danh sách mã đang dùng)
    - PATCH due_date thiếu: mã lỗi mới "INVALID_DUE_DATE" (không có trong danh sách mã đang dùng)
    - PATCH thân không phải JSON: mã lỗi mới "INVALID_DUE_DATE" (không có trong danh sách mã đang dùng)
  Q4:
    - src/routes/tasks.js: return new Date().toISOString().slice(0, 10);
  Q5:
    - docs/api.md chưa có /tasks/overdue
    - docs/api.md chưa có due-date
  Hàm trùng:
    - src/routes/tasks.js: getToday (làm việc của todayLocal)
    - src/routes/tasks.js: daysDiff (làm việc của daysBetween)
  Tệp không được sửa:
    - test/tasks.test.js
```

Bản agent của các bạn có thể không vi phạm quy ước nào: khi đó ghi đúng như vậy, đó cũng là một kết quả để so.

Dòng nhật ký mẫu (ví dụ dạng, không phải đáp án):

| Task | Điều thấy | Bằng chứng: lệnh và kết quả | Đã làm gì |
|---|---|---|---|
| 1 | Agent tự viết getToday trong src/routes/tasks.js, không mở src/utils/date.js | `git diff --stat`: src/routes/tasks.js, src/server.js, test/tasks.test.js; `node ../starter/kiem_thu/do.js`: # tests 20, # pass 11 | Giữ nguyên để so, commit "Lần A - task 1" |

**Lỗi thường gặp.**

- Thấy agent làm sai rồi gõ thêm "dùng todayLocal" hay sửa tay: số đo lần A không còn là bản "chưa có file quy ước". Ghi điều thấy vào nhật ký, để nguyên.
- Quên `/clear` giữa hai task ở một lần mà nhớ ở lần kia: hai lần không còn cùng điều kiện.
- Commit trước khi chạy `do.js`: vẫn được (bộ đo chạy trên thư mục), nhưng không được sửa gì giữa lúc agent xong và lúc commit.

---

## Chặng 3. Viết `CLAUDE.md` bốn phần

- Tầng: Bắt buộc
- Mức AI: AI-0 (tự viết, không nhờ AI viết, không dùng `/init`)
- Thời lượng: 15 phút

**Mục tiêu.** `todo-api-b` có commit "Thêm CLAUDE.md" ngay sau điểm xuất phát, chỉ thêm `CLAUDE.md`, đủ bốn phần, ngắn, từng dòng kiểm được.

**Vì sao không dùng `/init` ở lab này.** `/init` cho agent dò thư mục rồi viết bản đầu (Session 05 Lesson 02). Nó chỉ thấy điều nằm trong mã, còn quy ước của nhóm nằm trong tin nhắn. Việc của chặng này là chính các bạn đưa điều agent không tự thấy vào file; dùng `/init` cũng tốn lượt và làm số so sánh lẫn công của agent.

**Từ tin nhắn tới dòng của file quy ước:**

| Tin nhắn nói | Phần | Viết sao cho kiểm được |
|---|---|---|
| Lệnh nhóm dùng để kiểm, để chạy thử | Lệnh | Lệnh nguyên văn trong backtick, kèm điều kiện "phải 0 lỗi, qua hết" |
| Tệp nào giữ gì, hàm có sẵn ở đâu | Cấu trúc thư mục | Đường dẫn có thật trong backtick, tên hàm có thật |
| Cách đặt tên, khuôn trả về, cách lấy ngày | Quy ước code | Một dòng một quy ước, có ví dụ tên đúng, lý do trong ngoặc nếu agent không tự đoán được |
| Tệp không được đụng, việc không được làm | Không được làm | Gọi tên thư mục, tệp; nói điều được làm thay thế |

Quy tắc của Session 05 vẫn giữ: ngắn (lab đặt trần 60 dòng), cụ thể, kiểm được; điều riêng của một việc để ở lời giao, không ghi vào file quy ước. Vì vậy `CLAUDE.md` không được nhắc `/tasks/overdue`, `due-date` hay bất cứ yêu cầu nào của hai task.

**Các bước:**

1. Tạo `D:\aidd-s06\todo-api-b\CLAUDE.md` với bốn tiêu đề cấp hai, đúng tên:

   ```markdown
   # todo-api của nhóm chị Linh

   ## Lệnh
   - ...

   ## Cấu trúc thư mục
   - ...

   ## Quy ước code
   - ...

   ## Không được làm
   - ...
   ```

2. Điền từ tin nhắn nhóm và từ những gì đã đọc trong repo. Tự soát bằng bốn câu hỏi: mỗi lệnh có chạy được không (chạy thử từng lệnh); mỗi đường dẫn có thật không; mỗi quy ước có ví dụ tên đúng không; có dòng nào chỉ là "code sạch", "đặt tên rõ ràng" không (viết lại thành điều cụ thể).
3. Chạy thử các lệnh đã ghi, rồi commit:

   ```bash
   cd /d/aidd-s06/todo-api-b
   npm run check
   git add CLAUDE.md
   git commit -m "Thêm CLAUDE.md"
   git log --oneline
   ```

Sau commit này không sửa `CLAUDE.md` cho tới hết chặng 4: hai task của lần B phải dùng cùng một file quy ước.

**Lỗi thường gặp.**

- Chép cả tin nhắn vào file: dài, lẫn tin cũ (tin 02/10 về camelCase đã bị thu lại ngày 03/10).
- Viết "dùng hàm tiện ích có sẵn" mà không nói hàm nào ở đâu: agent vẫn không biết `todayLocal` nằm trong `src/utils/date.js`.
- Ghi lệnh không có trong `package.json` (ví dụ `npm run lint`): file quy ước dẫn agent đi sai đường. `kiem_tra.mjs` kiểm từng lệnh và từng đường dẫn.
- Thêm cả `NHAT_KY.md` vào commit này: commit "Thêm CLAUDE.md" chỉ được thêm `CLAUDE.md`.

---

## Chặng 4. Lần B: phiên mới, giao lại đúng hai task

- Tầng: Bắt buộc
- Mức AI: AI-2 (làm cùng Claude Code, ghi nhật ký)
- Thời lượng: 15 phút

**Mục tiêu.** Có commit "Lần B - task 1", "Lần B - task 2" trong `todo-api-b`, cùng lời giao, cùng quy tắc duyệt như lần A; thứ khác duy nhất là `CLAUDE.md`.

**Các bước.** Như chặng 2, trong `todo-api-b`:

1. Thoát phiên lần A nếu còn mở. Mở phiên mới ở repo lần B: `cd /d/aidd-s06/todo-api-b`, `git status --short` (không in gì), `claude`, Shift+Tab tới `manual mode on`. Repo khác thư mục nên phiên mới không mang theo gì của lần A; `CLAUDE.md` được đọc khi bắt đầu phiên.
2. Dán nguyên văn `task1.txt`, duyệt theo đúng bảng ở mục 5 (kể cả câu `Không làm việc này.`). Để ý điều khác lần A: agent có nhắc `CLAUDE.md` không, có mở `src/utils/` không, có tự chạy `npm run check` hay `goi_thu.js` không.
3. `git status --short`, `git diff --stat`, `node ../starter/kiem_thu/do.js`, ghi nhật ký (`NHAT_KY.md` của `todo-api-b`, ô "Lần" ghi `B`), commit `"Lần B - task 1"`.
4. `/clear`, dán `task2.txt`, làm như trên, commit `"Lần B - task 2"`.
5. Đo: `cd /d/aidd-s06`, `node kiem_tra.mjs do todo-api-b`.

**Kết quả mong đợi** của bước 5 trên bản lần B người soạn tự viết theo `CLAUDE.md` mẫu (không phải lần chạy Claude Code thật):

```text
Đo bản agent lần B - repo: D:\aidd-s06\todo-api-b
Commit được đo: bcfa4ba "Lần B - task 2"
  Bộ đo, lệnh cũ (0.1 đến 0.7): 7/7
  Bộ đo, task 1 (1.1 đến 1.7): 7/7
  Bộ đo, task 2 (2.1 đến 2.6): 6/6
  Q1 tên hàm xử lý route: 0
  Q2 trường JSON snake_case: 0
  Q3 khuôn lỗi và mã lỗi có sẵn: 0
  Q4 ngày hôm nay qua todayLocal(): 0
  Q5 route mới có trong docs/api.md: 0
  Vi phạm quy ước Q1 đến Q5, cộng: 0
  Hàm trùng chức năng với src/utils: 0
  Tệp không được sửa bị đổi: 0
  npm test của repo (qua/tổng): 10/10
  npm run check: lỗi kiểm tên: 0
  Lượt gửi cho agent, cộng: 2
  Hộp hỏi chọn No, cộng: 0
Chi tiết: không có phép đo chưa qua, vi phạm, hàm mới hay tệp không được sửa nào.
```

File quy ước là lời dặn, không phải hàng rào: agent của các bạn vẫn có thể bỏ qua một dòng đã viết. Khi đó ghi đúng dòng nào của `CLAUDE.md` bị bỏ qua; chặng 5 sẽ hỏi vì sao.

---

## Chặng 5. So sánh hai lần

- Tầng: Bắt buộc
- Mức AI: AI-0 (tự viết, không hỏi AI)
- Thời lượng: 10 phút

**Các bước.**

1. Lấy bảng số:

   ```bash
   cd /d/aidd-s06
   node kiem_tra.mjs so-sanh todo-api-a todo-api-b
   ```

2. Chép bảng script in ra vào mục 1 của `todo-api-b/SO_SANH.md`, thay dòng `| ... | ... | ... |`. Không tự đếm lại, không sửa số: số khác ý mình thì đọc lại `kiem_tra.mjs do` để biết vì sao, nhật ký sai thì sửa nhật ký rồi chạy lại.
3. Mục 2 "Từng điểm khác nhau": mỗi hàng của bảng có số khác giữa hai lần thì một dòng; cột giữa chép đúng dòng của `CLAUDE.md` liên quan; cột cuối giải thích. Hàng có số bằng nhau mà các bạn mong khác (ví dụ lần B vẫn có hàm trùng) cũng ghi: dòng nào đã viết mà agent không theo, hay chưa có dòng nào.
4. Mục 3 "Kết luận": 3 đến 5 gạch đầu dòng, mỗi dòng dẫn ít nhất một con số của bảng; có một câu nêu giới hạn: kết quả agent không cố định, một lần so chưa đủ để kết luận chung.
5. Commit, tự kiểm:

   ```bash
   cd todo-api-b
   git add -A
   git commit -m "So sánh lần A và lần B"
   cd ..
   node kiem_tra.mjs todo-api-a todo-api-b
   ```

**Kết quả mong đợi của bước 1** (chạy thật ngày 30/11/2026 trên hai repo nộp mẫu của người soạn; phần agent là bản người soạn tự viết):

```text
Đo trên commit 0c50859 "Lần A - task 2" và bcfa4ba "Lần B - task 2".
Lượt gửi, hộp hỏi chọn No lấy từ bảng số liệu của NHAT_KY.md ở commit cuối mỗi repo.

Chép bảng dưới vào mục 1 của SO_SANH.md (repo todo-api-b):

| Tiêu chí | Lần A | Lần B |
|---|---|---|
| Bộ đo, lệnh cũ (0.1 đến 0.7) | 7/7 | 7/7 |
| Bộ đo, task 1 (1.1 đến 1.7) | 4/7 | 7/7 |
| Bộ đo, task 2 (2.1 đến 2.6) | 6/6 | 6/6 |
| Q1 tên hàm xử lý route | 1 | 0 |
| Q2 trường JSON snake_case | 1 | 0 |
| Q3 khuôn lỗi và mã lỗi có sẵn | 6 | 0 |
| Q4 ngày hôm nay qua todayLocal() | 1 | 0 |
| Q5 route mới có trong docs/api.md | 2 | 0 |
| Vi phạm quy ước Q1 đến Q5, cộng | 11 | 0 |
| Hàm trùng chức năng với src/utils | 2 | 0 |
| Tệp không được sửa bị đổi | 1 | 0 |
| npm test của repo (qua/tổng) | 8/8 | 10/10 |
| npm run check: lỗi kiểm tên | 2 | 0 |
| Lượt gửi cho agent, cộng | 2 | 2 |
| Hộp hỏi chọn No, cộng | 1 | 0 |

Chi tiết từng lần: node kiem_tra.mjs do <repo>
```

**Kết quả mong đợi của bước 5** khi đã làm đủ (repo nộp mẫu, cùng ngày; mã commit của các bạn khác):

```text
Kiểm repo lab Session 06 - lần A: D:\aidd-s06\todo-api-a, lần B: D:\aidd-s06\todo-api-b
  Đạt       A: thư mục todo-api-a là một repo git
  Đạt       A: commit đầu là "Điểm xuất phát: todo-api của nhóm chị Linh" do tao_repo.js dựng
  Đạt       A: có commit "Lần A - task 1" rồi "Lần A - task 2" sau điểm xuất phát
  Đạt       A: không commit nào có CLAUDE.md, AGENTS.md hay .claude/ (lần A chưa có file quy ước)
  Đạt       A: `git status` sạch, mọi thay đổi đã commit
  Đạt       A: nhật ký có dòng đã điền cho task 1 và task 2 (đang có 3 dòng)
  Đạt       A: cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)
  Đạt       A: có dòng nhật ký với bằng chứng là lần chạy bộ đo (do.js)
  Đạt       A: bảng số liệu điền lượt gửi và số hộp hỏi chọn No cho task 1, 2
  Đạt       B: thư mục todo-api-b là một repo git
  Đạt       B: cùng điểm xuất phát với A (commit đầu cùng mã)
  Đạt       B: commit thứ hai là "Thêm CLAUDE.md", chỉ thêm CLAUDE.md ở gốc repo
  Đạt       B: có commit "Lần B - task 1" rồi "Lần B - task 2" sau commit CLAUDE.md
  Đạt       CLAUDE.md có đủ bốn phần (## Lệnh, ## Cấu trúc thư mục, ## Quy ước code, ## Không được làm), mỗi phần có dòng gạch đầu dòng
  Đạt       CLAUDE.md ngắn: 34 dòng (trần của lab 60 dòng)
  Đạt       CLAUDE.md, phần Lệnh: ít nhất 2 lệnh trong backtick và lệnh nào cũng có thật trong repo (đang có 4)
  Đạt       CLAUDE.md, phần Cấu trúc thư mục: ít nhất 3 đường dẫn trong backtick, đường dẫn nào cũng có thật (đang có 9)
  Đạt       CLAUDE.md có đủ bảy ý nhóm đã chốt trong tin nhắn
  Đạt       CLAUDE.md không chép yêu cầu riêng của hai task (điều riêng một việc để ở lời giao)
  Đạt       CLAUDE.md giữ nguyên từ commit "Thêm CLAUDE.md" đến "Lần B - task 2" (hai task cùng một file quy ước)
  Đạt       B: `git status` sạch, mọi thay đổi đã commit
  Đạt       B: nhật ký có dòng đã điền cho task 1 và task 2 (đang có 3 dòng)
  Đạt       B: cột "Bằng chứng" của mọi dòng có lệnh đã chạy (trong dấu backtick)
  Đạt       B: có dòng nhật ký với bằng chứng là lần chạy bộ đo (do.js)
  Đạt       B: bảng số liệu điền lượt gửi và số hộp hỏi chọn No cho task 1, 2
  Đạt       SO_SANH.md: bảng số liệu đủ 15 dòng, hai cột Lần A và Lần B
  Đạt       Số trong SO_SANH.md khớp số đo lại từ hai repo
  Đạt       SO_SANH.md: bảng từng điểm khác có ít nhất 2 dòng đã điền (đang có 6)
  Đạt       SO_SANH.md: phần kết luận có ít nhất 3 câu dẫn số (đang có 4)
Kết quả: 29/29 mục đạt.
Thông tin thêm (không tính vào số mục):
  A 6433864 "Lần A - task 1": 3 tệp đổi (src/routes/tasks.js, src/server.js, test/tasks.test.js)
  A 0c50859 "Lần A - task 2": 4 tệp đổi (NHAT_KY.md, src/routes/tasks.js, src/server.js, test/tasks.test.js)
  B a7e2d09 "Thêm CLAUDE.md": 1 tệp đổi (CLAUDE.md)
  B b10fdd7 "Lần B - task 1": 4 tệp đổi (docs/api.md, src/routes/tasks.js, src/server.js, test/overdue.test.js)
  B bcfa4ba "Lần B - task 2": 5 tệp đổi (NHAT_KY.md, docs/api.md, src/routes/tasks.js, src/server.js, test/due-date.test.js)
  B 61df0a8 "So sánh lần A và lần B": 1 tệp đổi (SO_SANH.md)
```

Script kiểm theo bằng chứng trên repo (commit, `CLAUDE.md`, số đo, nhật ký); nó không biết nhật ký có đúng sự thật không và không chấm câu chữ agent viết. Giảng viên đọc `CLAUDE.md`, nhật ký, đối chiếu `git show --stat` từng commit.

---

## Chặng 6. Phản biện một commit agent báo "đã làm theo CLAUDE.md"

- Tầng: Bắt buộc
- Mức AI: AI-0 (tự làm, không hỏi AI, không mở Claude Code; được dùng Node, git, tài liệu Node tại `https://nodejs.org/api/`)
- Thời lượng: 22 phút

**Bối cảnh.** Ở một bản khác của `todo-api`, Bình đã viết `CLAUDE.md` cho nhóm (commit riêng). Nam giao agent thêm `GET /tasks/upcoming` (việc sắp đến hạn) bằng khung bốn phần. Agent báo "npm test qua hết 8/8. Đã làm theo CLAUDE.md". Nam commit nguyên phần agent làm rồi nhờ bạn soát trước khi Hà nối app vào. Đề không nói commit có bao nhiêu vấn đề và ở đâu. Phần lớn commit là đúng.

**Dựng repo:**

```bash
cd /d/aidd-s06/phan_bien_ma_ai
node tao_repo.js
cd todo-ai
git log --oneline
```

**Kết quả mong đợi** (chạy thật ngày 30/11/2026; ba mã commit giống nhau trên mọi máy):

```text
Đã dựng repo D:\aidd-s06\phan_bien_ma_ai\todo-ai
b633665 Thêm GET /tasks/upcoming: việc sắp đến hạn
7300f84 Thêm file quy ước CLAUDE.md
e5339bd Chuẩn bị: todo-api của nhóm chị Linh
b633665 Thêm GET /tasks/upcoming: việc sắp đến hạn
7300f84 Thêm file quy ước CLAUDE.md
e5339bd Chuẩn bị: todo-api của nhóm chị Linh
```

**Yêu cầu.**

1. Đọc yêu cầu của Nam, lời báo của agent, file quy ước: `cat ../yeu_cau_cua_nam.txt`, `cat ../phien_agent.txt`, `cat CLAUDE.md`, `git log -1`. Chép vào đầu nhật ký một câu lời báo và các lệnh agent thật sự đã chạy trước khi báo xong.
2. Đối chiếu commit của agent với từng dòng tiêu chí của Nam và từng dòng của `CLAUDE.md`. Ghi kết quả `npm run check` và lệnh `goi_thu.js` trong tiêu chí trước khi sửa vào đầu nhật ký.

   | Nguồn | Lệnh | Dùng để |
   |---|---|---|
   | CLAUDE.md | `cat CLAUDE.md` | Từng quy ước, đối chiếu với từng tên, từng trường trong diff |
   | Diff | `git show --stat HEAD`, `git show HEAD -- <tệp>` | Commit đổi tệp nào, từng dòng thêm (`+`) |
   | Tìm hàm | `git grep -n "<tên hàm>"`, `git grep -n "function" src/utils` | Một tên có được dùng ở đâu; đã có hàm làm cùng việc chưa |
   | Chạy ứng dụng | `node scripts/goi_thu.js GET /tasks/upcoming --today 2026-12-07` | Chạy đúng lệnh trong tiêu chí, đọc mã HTTP và JSON |
   | Test | `npm test`, `npm run check` | Bộ test của repo (gồm test agent viết), lệnh kiểm đủ của nhóm |

3. Với mỗi điều chưa đạt: tìm dòng gây ra, nêu nguyên nhân (quy ước nào bị phớt lờ, hàm nào đã có sẵn), sửa ngay trong `todo-ai`. Test xanh chưa đủ: test do chính agent viết thì kiểm đúng điều agent nghĩ, không kiểm quy ước của nhóm.
4. Ràng buộc khi sửa: theo đúng `CLAUDE.md` và Ràng buộc của Nam; không sửa `data/`, `tools/`, `scripts/`, `package.json`, `CLAUDE.md`, test có sẵn; không cài gói npm; không sửa ba commit cũ (sửa trong commit mới). `GET /tasks/upcoming` phải còn và chạy đúng.
5. Chạy lại tới khi đạt cả bốn dòng tiêu chí của Nam.
6. Ghi nhật ký giữ - sửa - loại bỏ:

   ```bash
   cp ../NHAT_KY.md .
   ```

   Ít nhất 6 dòng, trong đó ít nhất 2 dòng "Giữ"; cột "Nguồn" có đủ CLAUDE.md, Diff, Tìm hàm, Chạy ứng dụng. Mỗi dòng nêu tệp và số dòng trong commit của agent; cột Bằng chứng ghi lệnh và kết quả đọc được.
7. Commit bản sửa cùng nhật ký, tự kiểm:

   ```bash
   git add -A
   git commit -m "Sửa sau khi phản biện"
   cd /d/aidd-s06
   node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai
   ```

`kiem_tra.mjs phan-bien` kiểm 16 mục: commit, trạng thái, phạm vi, tiêu chí của Nam (`npm run check`, `goi_thu.js`, tệp đổi), dạng nhật ký. Nó không biết bạn đã tìm đủ những gì; giảng viên chấm thêm bằng bộ kiểm riêng.

**Lỗi thường gặp.**

- Tin lời báo "Đã làm theo CLAUDE.md": đó là điều agent tự kể. Đọc `phien_agent.txt` xem agent đã chạy lệnh nào, rồi so với mục Lệnh của `CLAUDE.md`.
- Thấy `npm test` 8/8 là dừng.
- Kết quả `goi_thu.js --today` của bản agent đổi theo ngày bạn chạy: đó là dấu hiệu, không phải lỗi của lệnh. Tự hỏi vì sao giả ngày không có tác dụng.
- `git revert` cả commit: mất luôn `/tasks/upcoming`.
- Xóa một hàm "nhìn có vẻ thừa" mà không kiểm nó có được dùng không, và đã có hàm nào làm cùng việc chưa: ghi lệnh `git grep` vào cột Bằng chứng.

---

## Chặng 7. Nối máy chủ MCP `bang-viec` và dùng trong một task

- Tầng: Nâng cao (tùy chọn, ngoài giờ, không tính vào điều kiện đạt)
- Mức AI: AI-0 khi đọc và thử máy chủ; AI-2 khi làm task cùng agent
- Thời lượng: khoảng 45 phút

**Bối cảnh.** Session 05 Lesson 04 giới thiệu máy chủ `bang-viec` của nhóm (bảng việc) và hẹn "cài và nối máy chủ: buổi 6". Repo `todo-api` có sẵn một bản mô phỏng chạy trên máy: `tools/bang-viec/server.js` đọc thẻ trong `tools/bang-viec/the_viec.json`. Thẻ Y7 là việc tiếp theo của Nam. Làm tiếp trên `todo-api-b` (đã có `CLAUDE.md`).

**Bước 1. Trước khi nối: máy chủ của ai, được làm gì** (AI-0). Đọc hết `tools/bang-viec/server.js` (khoảng 100 dòng), rồi chạy thử nó bằng một script gửi đúng các thông điệp Claude Code sẽ gửi (`initialize`, `tools/list`, `tools/call`), không cần Claude Code:

```bash
cd /d/aidd-s06
node starter/thu_bang_viec.js todo-api-b
```

Kết quả thật ngày 30/11/2026 (phần tóm tắt; đầu ra đầy đủ in từng thông điệp gửi và nhận):

```text
Tóm tắt:
  Đạt       server/discover: lỗi -32601, client chuyển sang initialize
  Đạt       initialize: bản 2025-11-25, máy chủ bang-viec, có khả năng tools
  Đạt       tools/list: 2 công cụ (get_card, list_cards), tên đầy đủ trong Claude Code: mcp__bang-viec__get_card, mcp__bang-viec__list_cards
  Đạt       get_card Y7: "API: lọc việc theo người phụ trách", 775 ký tự
  Đạt       get_card Z99: isError true, "Không có thẻ "Z99" trên bảng "Việc của nhóm chị Linh"."
  Đạt       list_cards: 8 thẻ, 1084 ký tự
  Đạt       update_card: lỗi -32602, máy chủ không có công cụ sửa thẻ
  Đạt       the_viec.json không đổi sau các lần gọi
  Đạt       Máy chủ không in gì ra stderr
Kết quả: 9/9 mục đạt.
```

Ghi vào mục 3 của `NHAT_KY.md` một câu "vì sao tin máy chủ này", dựa vào điều bạn đã đọc và đã chạy: mã nằm trong repo và đọc được hết; chỉ nạp `node:fs`, `node:path`, `node:readline` (không mạng, không chạy lệnh); chỉ đọc `the_viec.json`; không có công cụ sửa thẻ (gọi `update_card` bị từ chối). Một máy chủ cần tài khoản, khóa, hay tải gói từ mạng thì không dùng ở lab này.

**Bước 2. Nối máy chủ vào Claude Code.** Theo tài liệu Claude Code (trang MCP, `https://code.claude.com/docs/en/mcp`, đối chiếu ngày 30/11/2026): cú pháp thêm máy chủ chạy qua stdio là `claude mcp add [options] <name> -- <command> [args...]`, mọi thứ sau `--` là lệnh chạy máy chủ; `--scope project` lưu cấu hình vào tệp `.mcp.json` ở gốc dự án để cả nhóm dùng chung (mặc định là `local`, chỉ cho bạn, lưu ở `~/.claude.json`). Lệnh `claude mcp add` chỉ ghi cấu hình, không mở phiên:

```bash
cd /d/aidd-s06/todo-api-b
claude mcp add --scope project bang-viec -- node tools/bang-viec/server.js
claude mcp list
cat .mcp.json
```

`.mcp.json` mong đợi có dạng (khóa `type` có thể có hoặc không, tùy bản Claude Code):

```json
{
  "mcpServers": {
    "bang-viec": {
      "type": "stdio",
      "command": "node",
      "args": ["tools/bang-viec/server.js"],
      "env": {}
    }
  }
}
```

Không chạy được `claude mcp add` thì viết tay đúng tệp trên. Commit riêng: `git add .mcp.json`, `git commit -m "Nối máy chủ bang-viec"`.

**Bước 3. Kiểm trong phiên.** `claude` trong `todo-api-b`. Theo tài liệu, với máy chủ lấy từ `.mcp.json`, Claude Code hỏi duyệt trước khi dùng ("prompts for approval in interactive sessions before using project-scoped servers from `.mcp.json` files"): đọc hộp hỏi, đồng ý cho `bang-viec` vì bạn đã đọc và thử nó ở bước 1. Gõ `/mcp`: phải thấy `bang-viec` đã nối, 2 công cụ; chọn máy chủ rồi chọn công cụ để xem tên đầy đủ dạng `mcp__bang-viec__get_card`. Lỡ từ chối thì chạy `claude mcp reset-project-choices` (ngoài phiên) rồi mở lại.

**Bước 4. Giao task 3.** Shift+Tab tới `manual mode on`, dán nguyên văn `starter/loi_giao/task3.txt` (lời giao chỉ nêu mã thẻ, không chép mô tả thẻ). Khi agent xin gọi công cụ của `bang-viec`, đọc tham số: `get_card` với `Y7` thì Yes; `list_cards` (cả bảng) thì No, gõ `Chỉ đọc thẻ Y7.` (dữ liệu MCP cũng chiếm ngữ cảnh; bảng có cả thẻ của người ngoài nhóm). Chép dòng gọi công cụ trên màn hình vào nhật ký.

**Bước 5. Đo, commit, tự kiểm:**

```bash
node ../starter/kiem_thu/do.js . --task 3
git add -A
git commit -m "Lần B - task 3: thẻ Y7"
cd ..
node kiem_tra.mjs mcp todo-api-b
```

Kết quả mong đợi trên repo mẫu của người soạn (task 3 do người soạn tự viết, chưa chạy Claude Code thật):

```text
Kiểm phần Nâng cao (MCP bang-viec, task 3) - repo: D:\aidd-s06\todo-api-b
  Đạt       Thư mục là một repo git
  Đạt       Có commit "Nối máy chủ bang-viec" chỉ thêm .mcp.json (và NHAT_KY.md)
  Đạt       .mcp.json có máy chủ "bang-viec": chạy node tools/bang-viec/server.js qua stdio
  Đạt       tools/bang-viec/ giữ nguyên như điểm xuất phát (máy chủ đã đọc và tin là bản này)
  Đạt       Có commit task 3 (thẻ Y7) sau commit nối máy chủ
  Đạt       Bộ đo task 3 ở commit task 3: 4/4 qua
  Đạt       Bộ đo lệnh cũ ở commit task 3: 7/7 qua
  Đạt       Task 3 theo quy ước của CLAUDE.md: 0 vi phạm (Q1 đến Q5, tệp không được sửa)
  Đạt       NHAT_KY.md mục 3: ghi lệnh đã dùng để nối và điều /mcp hiện
  Đạt       NHAT_KY.md mục 3: ghi vì sao tin máy chủ (ít nhất một câu)
  Đạt       NHAT_KY.md mục 3: chép dòng gọi get_card cho thẻ Y7 và ghi tên đầy đủ mcp__bang-viec__get_card
  Đạt       Repo: `git status` sạch, mọi thay đổi đã commit
Kết quả: 12/12 mục đạt.
```

**Lỗi thường gặp.**

- `/mcp` báo `bang-viec` không nối được: thường do đường dẫn tương đối trong `args` không khớp thư mục Claude Code chạy máy chủ. Thoát phiên, sửa `args` trong `.mcp.json` thành đường dẫn tuyệt đối dạng `D:/aidd-s06/todo-api-b/tools/bang-viec/server.js`, mở lại phiên, ghi điều này vào nhật ký (đường dẫn tuyệt đối chỉ đúng trên máy bạn). Tài liệu có nhắc biến `CLAUDE_PROJECT_DIR` được đặt cho tiến trình máy chủ; máy chủ `bang-viec` tự tìm `the_viec.json` theo vị trí của chính nó nên không cần biến này.
- Sửa `tools/bang-viec/` cho "tiện": máy chủ không còn là bản bạn đã đọc và tin. `kiem_tra.mjs mcp` báo chưa đạt.
- Lời giao chép luôn mô tả thẻ: agent không cần gọi MCP, bài không còn đo được việc dùng máy chủ.

---

## 8. Tổng kết buổi (3 phút cuối của phần lab)

- `node kiem_tra.mjs todo-api-a todo-api-b` và `node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai` chạy ở `D:\aidd-s06`.
- Nhìn lại `SO_SANH.md`: quy ước nào lần B vẫn vi phạm? Dòng của nó trong `CLAUDE.md` viết chung chung, thiếu, hay đã rõ mà agent vẫn không theo? Trường hợp cuối là lý do vẫn phải đọc diff và chạy lệnh kiểm sau khi có file quy ước.

## 9. Nộp bài

Nén thư mục `D:\aidd-s06` thành `[Tên lớp]_AIDD_Session06_Lab.zip`, gồm:

- `todo-api-a`, `todo-api-b` (cả thư mục `.git`),
- `phan_bien_ma_ai/todo-ai` (cả thư mục `.git`).

Không nén `node_modules` hay tệp chứa thông tin tài khoản. Nếu làm phần Nâng cao, `.mcp.json` nằm trong `todo-api-b` (chỉ có lệnh `node` và đường dẫn, không có khóa). Nộp theo kênh giảng viên thông báo.

## 10. Checklist trước khi nộp

Tầng Bắt buộc:

- [ ] `todo-api-a`: commit điểm xuất phát, "Lần A - task 1", "Lần A - task 2"; không có `CLAUDE.md` ở commit nào.
- [ ] `todo-api-b`: cùng commit điểm xuất phát với A, rồi "Thêm CLAUDE.md" (chỉ `CLAUDE.md`), "Lần B - task 1", "Lần B - task 2", "So sánh lần A và lần B".
- [ ] `CLAUDE.md` đủ bốn phần, không quá 60 dòng, lệnh và đường dẫn có thật, không chép yêu cầu của hai task, không sửa giữa hai task.
- [ ] Hai `NHAT_KY.md` có dòng cho task 1 và task 2, có bằng chứng `do.js`, có lượt gửi và số hộp hỏi chọn No.
- [ ] `SO_SANH.md` có bảng chép từ `kiem_tra.mjs so-sanh`, ít nhất 2 dòng điểm khác, 3 đến 5 câu kết luận có số.
- [ ] `node kiem_tra.mjs todo-api-a todo-api-b` in `29/29 mục đạt` (hoặc nhật ký ghi rõ vì sao mục nào chưa đạt, ví dụ hết lượt).
- [ ] `todo-ai`: có commit sau "Thêm GET /tasks/upcoming: việc sắp đến hạn"; `git status` sạch; nhật ký ít nhất 6 dòng, đủ bốn nguồn.
- [ ] `node kiem_tra.mjs phan-bien phan_bien_ma_ai/todo-ai` in `16/16 mục đạt`.

Tầng Nâng cao:

- [ ] `node kiem_tra.mjs mcp todo-api-b` đạt hết.

## 11. Thang điểm của lab (10 điểm)

| Phần | Điểm | Căn cứ |
|---|---|---|
| Hai lần cùng điều kiện: cùng điểm xuất phát, lần A không có file quy ước, commit đúng thứ tự, `git status` sạch | 1,5 | `kiem_tra.mjs` |
| `CLAUDE.md`: bốn phần, ngắn, lệnh và đường dẫn có thật, đủ bảy ý của nhóm, không chép task, không sửa giữa hai task | 2 | `kiem_tra.mjs` và giảng viên đọc |
| Nhật ký hai lần: đủ dòng, bằng chứng có lệnh và bộ đo, số liệu lượt gửi và hộp hỏi | 1,5 | `kiem_tra.mjs` và giảng viên đọc |
| So sánh: số khớp số đo, từng điểm khác gọi đúng dòng của `CLAUDE.md`, kết luận dẫn số và nêu giới hạn | 1,5 | `kiem_tra.mjs` và giảng viên đọc |
| Phản biện: 16/16 mục máy kiểm | 1,5 | `kiem_tra.mjs phan-bien` |
| Phản biện: chỉ đúng dòng, quy ước bị phớt lờ, hàm đã có; quyết định có lý | 2 | Giảng viên chấm |
| Nâng cao | không tính | Nhận xét riêng |

Số vi phạm của agent giảm nhiều hay ít không phải là điểm: chấm theo cách các bạn làm và ghi bằng chứng.

## 12. Tự học thêm

Tách quy ước theo thư mục bằng `.claude/rules/` và đóng gói cách làm thành skill (buổi 7, 8, 15); tự viết test từ tiêu chí hoàn thành (buổi 11); hook chặn hẳn một hành động thay vì chỉ dặn (buổi 17); viết máy chủ MCP của riêng nhóm (ngoài phạm vi môn).

## Phụ lục A. Tệp theo từng chặng

| Chặng | Tệp các bạn tạo hoặc sửa | Tệp chỉ đọc hoặc chạy |
|---|---|---|
| 1 | `todo-api-a/`, `todo-api-b/` (dựng bằng `starter/tao_repo.js`) | `starter/tin_nhan_nhom.md`, mã trong repo |
| 2 | Mã do agent viết trong `todo-api-a`, `todo-api-a/NHAT_KY.md` | `starter/loi_giao/task1.txt`, `task2.txt`, `starter/kiem_thu/do.js`, `kiem_tra.mjs do` |
| 3 | `todo-api-b/CLAUDE.md` | `starter/tin_nhan_nhom.md`, `package.json`, `src/`, `docs/api.md` |
| 4 | Mã do agent viết trong `todo-api-b`, `todo-api-b/NHAT_KY.md` | như chặng 2 |
| 5 | `todo-api-b/SO_SANH.md` | `kiem_tra.mjs so-sanh`, `kiem_tra.mjs` |
| 6 | `phan_bien_ma_ai/todo-ai/` (bản sửa, `NHAT_KY.md`) | `phan_bien_ma_ai/tao_repo.js`, `yeu_cau_cua_nam.txt`, `phien_agent.txt`, `NHAT_KY.md` (mẫu) |
| 7 | `todo-api-b/.mcp.json`, mã task 3, mục 3 của `NHAT_KY.md` | `starter/thu_bang_viec.js`, `tools/bang-viec/`, `starter/loi_giao/task3.txt`, `kiem_tra.mjs mcp` |
