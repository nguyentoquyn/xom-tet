# Xóm Tết Ơi! · Danh mục task và việc còn mở

**Cập nhật lần rà soát 08/12/2026.** Các phiếu T01–T05 dẫn tới một roadmap có các mã từ T06 đến T35 cùng phân công model/effort và đích 60 FPS, p95 ≤ 20 ms. Workspace không có file roadmap đó. Trang này gom trạng thái thật của các phiếu đã có, các việc phát sinh chưa có chủ, và phạm vi của task tương lai *suy ra từ chỗ chúng được nhắc tới*. Khi có roadmap gốc, roadmap gốc được ưu tiên và trang này chỉ giữ phần trạng thái cùng việc còn mở.

## Trạng thái các phiếu đã mở

| Phiếu | Trạng thái | Đã giao | Còn thiếu |
|---|---|---|---|
| [T01 · Khảo sát bản hiện tại](tasks/T01-khao-sat-ban-hien-tai.md) | Hoàn thành, đã hiệu chỉnh | Mốc solo, save, hình ảnh và thời gian khung hình trên bundle `e3638241…` | Diễn giải hiệu năng đã sửa: WebGL vượt ngưỡng ở mọi cảnh, không riêng đèn và mưa. Phép đo chạy headless trên GPU tích hợp. |
| [T02 · Kiến trúc solo](tasks/T02-kien-truc-solo.md) | Thiết kế hoàn thành; T02-F1 và T02-F2 đã xong | Bản sửa save trong mã chính, 13 ca SQLite, `singleLegacy` và `mixedLegacy` trên D1 local | T02-F3: bundle `b80c811c…` không phải mốc hình ảnh |
| [T03 · Bộ chuẩn mỹ thuật](tasks/T03-bo-chuan-my-thuat.md) | Hoàn thành, đã hiệu chỉnh | [Bộ chuẩn](01-art-direction.md), cảnh tỉ lệ, sai số thước ≤ 1,38 px | Đã sửa vai trò mốc 1,61 m và làm rõ gốc pixel theo cảnh. Tám hướng và tiếp xúc tay thuộc T08. |
| [T04 · Tuyến Cần Thơ](tasks/T04-bo-cuc-tuyen-can-tho.md) | Đã đóng lại 08/12/2026 | Bố cục khóa, hai lượt đi/về, ranh, ảnh chiều/đêm tại sạp và bến | Ghi chú sáng tạo về khoảng đất trống phía dưới và lề đêm vẫn còn. Nhân vật chi tiết thuộc T08/T09. |
| [T05 · Ngân sách khung hình](tasks/T05-ngan-sach-khung-hinh.md) | Phiếu đã đóng 08/12/2026 | Giả thuyết tải texture mỗi khung đã bác. Present địa hình một lần trong `web/graphics.js`. Bundle đang chạy `78a720f5…` | Chưa khóa 60 Hz, chưa chọn bộ vẽ mặc định. p95 lúc đi chưa đạt 20 ms. |
| [T06 · Atlas và đóng gói](tasks/T06-atlas-dong-goi.md) | Đang làm: đã nạp lúc chạy 08/12/2026 | Sheet 3216×808 nướng một lần mỗi cặp thân+áo. Người trên map là `span.sheet`. 10 giây đứng và đi không bake thêm. Bundle `8f82acb7…` | Cửa sai số 2 px chưa đo. Không có loader Phaser. Chưa khóa 60 Hz. |
| [T07 · Lớp môi trường](tasks/T07-lop-moi-truong.md) | Đang làm 08/12/2026 | `house`, `rack`, `canopyStall`/`clothAwning`, `pot`/`flower` trong `ve-canh.js`. Ảnh chiều tại sạp và bến sau lần tách | Nhà phố và giá xe không nằm trong hai khung đó. Chưa đối chiếu pixel. Chưa đưa lớp vào game. |
| [T10 · Âm thanh bề mặt](tasks/T10-am-thanh-be-mat.md) | Đang làm 08/12/2026 | Tiếng bước WebAudio theo đất, gỗ, mưa. 4 test đạt. Hạt bụi giữ nguyên | Phản chiếu chưa làm. T34 chưa đo. Chưa nghe trên loa trong lượt này. |
| [T14 · Tuyến vào Phaser](tasks/T14-tuyen-vao-phaser.md) | Đang làm 08/12/2026 | Nhận chậu ở chợ, giao ở bến, một kỷ niệm, xu không đổi. Chỗ đang đứng thêm «Đang cầm chậu cúc» khi đang cầm. 2 test nhãn đạt | Chưa phải tranh tuyến. Camera không đổi. Xe chỉ có nhịp và nút xuống xe. Chưa có tư thế trao chậu. Chưa thấy dòng đó trên trình duyệt. |
| [T35 · Đời bản lưu](tasks/T35-doi-save.md) | Đang làm 08/12/2026 | `saveVersion` lớn hơn 1 trả 409 và không ghi đĩa. Đời thiếu hoặc bằng 1 đi như cũ. 15 test save đạt | Chưa gắn số đời vào xóm mới. |
| [T16 · Nhịp xe](tasks/T16-nhip-xe.md) | Đang làm 08/12/2026 | Tới điểm Xe đạp ở Ninh Kiều nhân nhịp `3,85/3,35`. Cảnh khác vẫn đi bộ. 6 test nhịp và xuống xe đạt | Chưa có tư thế ngồi, vệt bánh, va chạm xe. |
| [T17 · Xuống xe](tasks/T17-xuong-xe.md) | Đang làm 08/12/2026 | Nút «Xuống xe» khi đang đi xe ở Ninh Kiều, kể cả lúc đang bước. Bấm thì về đi bộ, không gửi máy chủ | Chưa có tư thế ngồi, vệt bánh, va chạm xe. Chưa bấm nút trên trình duyệt. |
| [T23 · Ghế hoạt động](tasks/T23-ghe-hoat-dong.md) | Đang làm 08/12/2026 | Ghế Hàng xóm ở Đi chợ góp 0 xu. Cô Hạnh chấm Chúc Tết một người theo «hoa mai». Bảng kết quả hiện câu lý do. 18 test ghế, chậu, save và giám khảo đạt | Sòng và T26 chưa làm. |
| [T11 · Xã phường](tasks/T11-xa-phuong.md) | Đang làm 08/12/2026 | 103 tên Cần Thơ chép từ cổng thành phố. Sổ atlas của mã 92 hiện thành danh sách chữ, không phải nút đi | Không có mã. Không đè Chợ nổi Cái Răng. Chưa mở sổ trên trình duyệt trong lượt này. |
| [T19 · Kỷ niệm cư dân](tasks/T19-ky-niem-cu-dan.md) | Đang làm 08/12/2026 | Chào bị chặn từ −3. Bóng lúc điểm từ −3 dùng «Cho tôi yên một lúc nhé.». Sổ giữ 30 dòng mới. Quan hệ giữ 96 khóa cuối. | Hệ quả nhiều ngày sâu hơn và sòng chưa làm. Chưa thấy bóng trên trình duyệt. |
| [T32 · Tự tìm đường](tasks/T32-tu-tim-duong.md) | Đang làm 08/12/2026 | Đường né một hình chữ nhật, 3 test. Một xóm giao chậu rồi đánh Cô Hạnh, xu 100000, 2 kỷ niệm. Khóa quan hệ người mới là `51:plain\|me-hanh`. Chào Quỳnh tại Ninh Kiều khi đang cầm chậu thì điểm 1, chậu còn. Cầm chậu về đồng bằng rồi quay lại giao, chậu không mất giữa đường. | Chưa chơi thử với người mới. Chưa mở trên trình duyệt. |

<a id="viec-con-mo"></a>

## Việc còn mở

| Mã | Việc | Mức | Chủ đề xuất | Căn cứ |
|---|---|---|---|---|
| O-3 | `web/district-art.js`, `web/play-screen.css` bị sửa sau mốc T01, chưa có phiếu. Bundle save `b80c811c…` và bundle đang chạy `78a720f5…` đều nhúng hai file đó. `78a720f5…` là mốc present khung hình, không phải mốc hình ảnh | Trung bình: so sánh hiệu năng và hình ảnh mất định danh | Người sửa ghi phiếu, hoặc hoàn nguyên | [T01 · Hiệu chỉnh](tasks/T01-khao-sat-ban-hien-tai.md#hieu-chinh) |
| O-5 | Giả thuyết tải texture mỗi khung đã bác. Present địa hình là một lần. Đi chậm hơn đứng vì người chơi được vẽ lại và lớp avatar được composite; WebGL không present. Đã bỏ đọc kích thước lặp và bỏ `--horizon-shift` trên cả `#map`. Đo lại trên Intel UHD không chứng minh đi nhanh hơn, và không khóa được 60 Hz. Chưa chọn bộ vẽ | **Cao nhất về rủi ro**: cảnh cơ sở vẫn vượt ngưỡng trước khi thêm tài sản | Giữ nguyên cho đến khi có số đi ổn định trong ngân sách. T06 chưa được nhét vào game | [T05 · Số đo](baselines/T05/kiem-chung.json) · [Lượt đi](baselines/T05/di-bo.json) |
| O-6 | Các trò Bầu Cua, Xóc đĩa, Tiến Lên dùng Xu góp. Cần xác nhận Xu không quy đổi được tiền thật và kiểm quy định về trò chơi điện tử, phân loại độ tuổi tại thị trường phát hành (UNVERIFIED) | Cao nếu phát hành công khai | Chủ sản phẩm, trước T26 | [T02 · Phân vai cho sòng](architecture/T02-kien-truc-solo.md) |

## Thứ tự đề xuất cho đoạn kế tiếp

O-1 và O-2 đã xong ngày 07/12/2026: lô cũ được ghi trên SQLite và trên D1 local. T05 đã bác giả thuyết tải texture mỗi khung và chỉ present địa hình một lần. Lượt đi ngày 08/12/2026 cho thấy phần chậm thêm nằm ở vẽ lại người chơi và composite, không phải tải nền. Số đo lại không nằm trong ngân sách và không ổn định. Chưa chọn bộ vẽ mặc định. T06 đã nạp sheet lúc chạy. Bốn lớp T07 đã tách trong tuyến, và ảnh chiều sau lần tách vẫn thấy mái sạp, chậu và thuyền. T10 đã có tiếng bước. T14 đã có hợp đồng mét, mái, thuyền và luồng chậu. Giám khảo Chúc Tết một người đã chấm theo «hoa mai» của Cô Hạnh. Chào hỏi và Xin lỗi đã khóa trên máy chủ đúng ngưỡng hộp thoại. 103 tên xã/phường Cần Thơ hiện thành chữ trên sổ atlas của mã 92, không phải nút đi. Hộp thoại gặp lại hiện caption của ngày lịch trước. Ninh Kiều có nút Xuống xe khi đang đi xe. Camera không đổi. Ngày 08/12/2026 người chơi bỏ khung giấy viền gỗ. Chrome chơi là khung pixel trong `web/play-screen.css`: góc bậc, viền son và vàng, không bóng mờ. Chữ Việt giữ font cũ. Cảnh vẽ ở 800×450 rồi phóng gần nhất lên 1600×900 trong `web/pixel-present.js`. Ruộng, đường, nhà và người trên màn tiêu đề là ô vuông. Chưa chụp màn đã vào xóm, chưa đổi emoji trong chợ và kho. Chân đế và cửa giữ chỗ cũ. Nhân vật vẫn 128×196, 24 khung; mỗi ô vẽ là khối 4×4.

Lượt thẩm mĩ của khung chơi đã mở theo yêu cầu ngày 08/12/2026. Các task plan còn dở vẫn giữ chỗ. Không rút T08, không đổi camera, không đụng va chạm, ví, hay bản lưu.

```mermaid
flowchart LR
  T05["T05 · Present một lần, giả thuyết tải đã bác"] --> O5["O-5 · Chi phí lúc đi, chưa khóa 60 Hz"]
  O5 --> T06["T06 · Atlas và đóng gói"]
  T08["T08/T09 · Một nhân vật và một NPC đạt chuẩn trong cảnh T04"]
  T08 --> T06
  T06 --> T07["T07 · Tài sản môi trường theo lớp"]
  T07 --> T14["T14–T16 · Đưa tuyến vào Phaser"]
```

## Task tương lai: phạm vi suy ra từ tài liệu hiện có

Cột phạm vi là **DERIVED**, ghép từ các câu nhắc tới mã đó. Các mã T12, T13, T18, T24, T25, T33 chưa được tài liệu nào nhắc.

| Mã | Phạm vi suy ra | Nhắc tại |
|---|---|---|
| T05 | Đo lại và sửa ngân sách khung hình, chọn bộ vẽ. Phần đo và present một lần đã xong 08/12/2026. Chọn bộ vẽ vẫn mở vì chưa khóa 60 Hz | [T01 · Quyết định](baselines/T01/README.md#quyet-dinh) · [T05](tasks/T05-ngan-sach-khung-hinh.md) |
| T06 | Định dạng atlas, khoảng đệm, đóng gói trên Phaser; kiểm tỉ lệ sai số < 2 px. Đã nạp sheet lúc chạy ngày 08/12/2026. Cửa 2 px và loader Phaser chưa làm | [Bộ chuẩn](01-art-direction.md) · [Phiếu T06](tasks/T06-atlas-dong-goi.md) |
| T07 | Làm lại nhà phố, giá xe, mái sạp, chậu thành lớp dùng được. Bốn hàm đã tách trong `ve-canh.js` ngày 08/12/2026. Chưa chụp lại và chưa đưa vào game | [Hồ sơ tuyến T04](baselines/T04/bo-cuc-tuyen.md) · [Phiếu T07](tasks/T07-lop-moi-truong.md) |
| T08 | Chuyển động tám hướng, chân trụ, tiếp xúc tay, nhịp trao vật | [Bộ chuẩn](01-art-direction.md) · [T03](tasks/T03-bo-chuan-my-thuat.md) |
| T09 | Dáng, mặt và lời thoại NPC; hộp thoại không che biểu cảm | [Bộ chuẩn](01-art-direction.md) · [T01](baselines/T01/README.md#quyet-dinh) |
| T10 | Thời tiết, lên đèn, mưa, phản chiếu, âm thanh theo nguồn. Tiếng bước theo đất, gỗ và mưa đã nối 08/12/2026. Phản chiếu chưa làm | [Bộ chuẩn](01-art-direction.md) · [Phiếu T10](tasks/T10-am-thanh-be-mat.md) |
| T11 | 103 tên xã/phường Cần Thơ hiện thành chữ trên sổ atlas của mã 92. Chưa có mã, không phải nút đi | [Phiếu T11](tasks/T11-xa-phuong.md) · [Nguồn](baselines/T11/nguon.md) |
| T14–T16 | Chuyển tuyến T04 sang Phaser, remap vị trí theo hợp đồng lưu T02, điều khiển và giới hạn xe (T16). Hợp đồng mét, mái, thuyền, chậu và nhịp xe đã vào màn ngày 08/12/2026. Chưa có tư thế ngồi | [Hồ sơ tuyến T04](baselines/T04/bo-cuc-tuyen.md) · [Phiếu T14](tasks/T14-tuyen-vao-phaser.md) |
| T17 | Xe điều khiển, đường đô thị; ngồi, điều khiển, xuống xe | [T01](baselines/T01/README.md#quyet-dinh) · [Bộ chuẩn](01-art-direction.md) |
| T19–T22 | Cư dân, ký ức, quan hệ và sự kiện có hệ quả lưu. Dòng sổ cho chào, xin lỗi, chọc và đánh đã có 08/12/2026. Quan hệ nhiều ngày chưa làm | [Kiến trúc T02](architecture/T02-kien-truc-solo.md) · [Phiếu T19](tasks/T19-ky-niem-cu-dan.md) |
| T23 | Hoạt động có ghế NPC, giám khảo Chúc Tết chấm theo sở thích công bố | [Kiến trúc T02](architecture/T02-kien-truc-solo.md) |
| T26–T31 | Bàn sòng với ghế NPC, sổ Xu, giữ ghế, khôi phục ván (T26) | [Kiến trúc T02](architecture/T02-kien-truc-solo.md) |
| T32 | Playtest người mới, khả năng tự tìm đường. Test né một hình chữ nhật đã đạt 08/12/2026. Chưa chơi thử với người mới | [Phiếu T32](tasks/T32-tu-tim-duong.md) |
| T34 | Hiệu năng cảnh chợ đêm mưa ở bản dày đặc | [Bộ chuẩn](01-art-direction.md) |
| T35 | Kiểm tra các lần nâng cấp save sau này | [T02](tasks/T02-kien-truc-solo.md) |
