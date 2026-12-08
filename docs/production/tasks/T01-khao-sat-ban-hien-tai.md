---
id: T01
model: GPT-6.2 Astra
effort: Max
depends_on: []
milestone: A
status: completed
date: 2026-12-07
---

# T01 · Khảo sát bản chơi và dữ liệu lưu hiện tại

**Kết quả.** Một tài khoản đã đi từ lô đất trống đến nhà hoàn chỉnh, giao hàng, tương tác với cư dân, ghé Cần Thơ và kết thúc cả ba trò giao hữu. Hai tiến trình Chrome và Node mới đọc lại đúng tiến độ. Tải đồ họa nặng nhất trong các cảnh đã đo nằm ở chợ hoa đêm mưa. [Báo cáo và bằng chứng T01](../baselines/T01/README.md)

## Mục tiêu và đầu vào

Chốt những trải nghiệm mà người chơi solo đã làm được, những gì phải giữ khi nâng cấp save, và mốc hình ảnh – hiệu năng để so bản 2.5D sau này. Đầu vào là bản nguồn hiện có, lệnh build của dự án, máy chủ Node/SQLite và giao diện web tiếng Việt. Thư mục dự án lúc khảo sát không có file SQLite của người chơi. Phép thử save cũ dùng bản sao của xóm thử, dựng lại cấu trúc một lô đất theo bộ đọc tương thích trong game.

## Tiêu chí và bằng chứng đã giao

| Tiêu chí | Bằng chứng |
|---|---|
| Nhận diện chính xác bản chạy và cấu hình PC đối chiếu | [Môi trường và SHA-256](../baselines/T01/evidence/runtime.json) |
| Dùng cùng tuyến và điều khiển để so Phaser WebGL với Phaser Canvas | [Clip WebGL](../baselines/T01/evidence/tuyen-webgl.mp4) · [Clip Canvas](../baselines/T01/evidence/tuyen-canvas.mp4) |
| Đo thời gian khung hình ở xóm và chợ, có đối chứng chợ đêm trời quang | [Mẫu WebGL](../baselines/T01/evidence/frame-webgl.json) · [Mẫu Canvas](../baselines/T01/evidence/frame-canvas.json) |
| Kiểm tra một ghế chơi qua đời sống, NPC, minigame và ván góp Xu | [Nhật ký đường chơi](../baselines/T01/evidence/solo.json) |
| Đóng hẳn trình duyệt và máy chủ, mở lại rồi đối chiếu trạng thái | [Đối chiếu save hiện tại](../baselines/T01/evidence/save-restart.json) · [Đối chiếu cấu trúc cũ](../baselines/T01/evidence/save-legacy.json) |
| Giao cho người kế tiếp một phép thử lặp lại được cùng quyết định theo từng hệ thống | [Cách chạy lại](../baselines/T01/do-lai.md) · [Bảng quyết định](../baselines/T01/README.md#quyet-dinh) |

Bằng chứng được thu trên PC web bằng đầu vào chuột và bàn phím tự động. Tên model và effort ở đầu file là phân công của roadmap. Playtest với người mới thuộc T32.

<a id="hieu-chinh"></a>

## Hiệu chỉnh sau rà soát ngày 07/12/2026

- **Ngân sách khung hình hỏng ở mọi cảnh trên WebGL.** Bảng đo của báo cáo cho p95 WebGL 55,6 / 55,5 / 76,4 ms ở cả ba cảnh, gấp gần ba lần ngưỡng 20 ms ngay cả khi trời quang. Canvas đạt 20,7 ms ở hai cảnh trời quang, tức sát ngưỡng, và vượt ở chợ mưa. Quyết định cho phần dựng hình đã được sửa từ "sửa khi có đèn và mưa" thành "sửa ngay từ cảnh cơ sở". [Bảng đo](../baselines/T01/README.md#hieu-nang) · [Bảng quyết định](../baselines/T01/README.md#quyet-dinh)
- **Phạm vi của phép đo.** Chrome chạy headless, WebGL đi qua Intel UHD trong khi máy có RTX 3050, màn hình báo 143 Hz. Khoảng nhịp trong mẫu rơi vào bội số khoảng 6,9 ms, nên con số "nhịp/s" bám nhịp màn hình này và chưa so thẳng được với máy 60 Hz. T05 đo lại với cửa sổ hiển thị thật, trên cả GPU tích hợp lẫn GPU rời, ở đầu ra 60 Hz, trước khi chọn bộ vẽ mặc định. Việc WebGL chậm hơn Canvas khoảng 2,4 lần trên cùng cảnh là dấu hiệu cần mở profiler. Giả thuyết đầu tiên cần kiểm (PLAUSIBLE): lớp địa hình 1600 × 900 bị tải lại thành texture ở mỗi khung.
- **Định danh bản đã lệch khỏi mốc.** Lúc rà soát, `dist/server/index.js` có SHA-256 `35c08251…`, khác `e3638241…` của T01. Nguyên nhân là `web/district-art.js` và `web/play-screen.css` được sửa sau mốc T01 mà chưa có phiếu task. Mã luật và API (`server/engine.js`, `server/worker.js`, `web/app.js`) vẫn trùng hash T01. Mọi phép so sánh mới phải ghi bundle đang chạy. [Danh mục task và việc còn mở](../00-danh-muc-task.md)

## Đã khép · O-3

`web/district-art.js` và `web/play-screen.css` đã khác mốc hình T01 vì xóm vẽ và khung son bậc. Không hoàn nguyên hai file đó. Bundle đang chạy là bản xóm, không phải mốc hình T01.
