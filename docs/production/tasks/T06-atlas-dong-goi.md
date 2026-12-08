---
id: T06
model: GPT-6.2 Astra
effort: Max
depends_on: [T03, T05]
milestone: A
status: in_progress
date: 2026-12-08
---

# T06 · Định dạng atlas, khoảng đệm và đóng gói

**Đích.** Chốt cách xếp khung nhân vật trên Phaser 3.90 đang có trong project, cùng khoảng đệm để nét 1–2 px ở thước 1080p không chảy sang ô bên. Cửa T06–T09 vẫn là sai số tỉ lệ dưới 2 px ở thước 1080p cho các cạnh đã khai báo. Phiếu này chỉ chốt trên giấy. [Bộ chuẩn](../01-art-direction.md) · [Số](../baselines/T06/dinh-dang.md)

## Quyết định định dạng

Chọn **spritesheet** của Phaser 3.90, không chọn atlas JSON (hash hay array).

Khung đang vẽ là ô đều: rộng 128, cao 196, 24 pha, bốn hướng `south`, `north`, `east`, `west`. `paintWalker` xóa và vẽ đúng một canvas đó, không crop. Spritesheet cắt cùng một `frameWidth`, `frameHeight`, `margin` và `spacing` theo hàng từ trái sang phải. Không có file JSON thứ hai để lệch `spriteSourceSize`. Lệch vài pixel nguồn đủ đẩy đế chân hoặc đỉnh sọ tới cửa 2 px ở thước 1080p, vì 169 px nguồn (đế 185 trừ đỉnh 16) tương ứng 91,8 px màn hình ở mẫu nam 1,70 m.

Atlas JSON dành cho khung lệch kích thước, xoay hoặc xén. Bộ khung này không có những thứ đó. Tên khung là hàm của chỉ số ô, khóa ở bảng số, không phải khóa trong file JSON.

Ô giữ nguyên gốc canvas hiện tại. Extrusion chỉ nằm ngoài hình chữ nhật 128×196, trong `margin` và `spacing`. Không nhét extrusion vào trong ô: làm vậy sẽ đẩy đế chân.

## Đã chốt và chưa làm

Đã chốt: spritesheet một lớp, 24 cột pha × 4 hàng hướng, `frameWidth` 128, `frameHeight` 196, `spacing` 6, `margin` 3, extrusion 3 px mỗi phía. Sheet đủ 96 ô là 3216×808. Tên và thứ tự nằm trong [bảng số](../baselines/T06/dinh-dang.md). Bảng màu, mét, camera và `type: Phaser.AUTO` giữ nguyên.

Đã đóng vào game bằng canvas nướng lúc chạy, không phải file PNG: `web/walker-sheet.js` xếp 96 ô cho từng cặp thân+áo, `web/sprite-view.js` hiện một ô bằng `span.sheet`. Không có ảnh, không có file atlas, không có lệnh nạp spritesheet của Phaser. `web/walker-art.js`, `web/graphics.js` và `web/world-scale.js` không đổi vì phiếu này. T07 và T14 không mở từ phiếu này. O-5 còn mở: chưa khóa 60 Hz, chưa chọn bộ vẽ mặc định.

## Được phép khi triển khai sau

Chỉ sau khi O-5 cho phép nhét tài sản vào game:

- Một spritesheet đúng lưới đã chốt. Phaser 3.90 nhận `frameWidth`, `frameHeight`, `margin`, `spacing`. Loader không tự extrusion: pixel mép phải được lặp sẵn vào 3 px `margin` và vào 3 px mỗi phía của `spacing`, lặp cả alpha, không làm mờ, không trải lên màu nền.
- Nền ô vẫn trong suốt như bộ chuẩn đã yêu cầu cho vật cắt rời. Không đổi các màu đã khóa.
- Kiểm các cạnh đã khai báo dưới sai số 2 px ở thước 1080p trước khi gọi là đã đóng gói. Pha đứng hiện là pha 0 của hướng đó; không thêm ô idle.
- Nhiều trang phục sau này, nếu có, dùng lại cùng lưới và cùng tên khung. Không nhân số ô trong bản chốt này.

## Không được làm

- Không đổi bảng màu ngày/đêm, không đổi mét (`adultHeight`, `avatarArtHeight`, `avatarSoles`, `avatarCrown`), không đổi camera (54 px/m, 36,703125 px/m theo chiều sâu, hệ số 0,84×, gốc pixel theo cảnh).
- Không đổi `type: Phaser.AUTO` thành Canvas và không khóa 60 Hz. Không khai p95 đã đạt.
- Không bật mipmap trong hợp đồng này. Ba pixel extrusion đủ cho lọc một mức với nét 1–2 px; không đủ cho chuỗi mip, và phiếu này không chọn chính sách mip.
- Không vẽ tám hướng, áo dài, nón hay mặt NPC. Đó là T08 và T09. Không yêu cầu vẽ lại người. Không tạo `nhan-vat.js`. Không đụng tuyến T04.
- Không sửa `docs/production/00-danh-muc-task.md`.
- Không chọn bộ vẽ mặc định.

## Nghiệm thu

| Tiêu chí | Trạng thái | Cách biết |
|---|---|---|
| Một định dạng, gắn với ô 128×196, 24 pha, 4 hướng | Đã chốt | Mục quyết định: spritesheet Phaser 3.90, không phải atlas JSON |
| Khoảng đệm và extrusion chặn nét 1–2 px ở 1080p | Đã chốt | `spacing` 6 px, extrusion 3 px, phép tính trong bảng số; extrusion nằm ngoài ô |
| Tên khung và kích thước sheet | Đã chốt | `south-00` … `west-23`, sheet 3216×808, không hàng thứ năm |
| Màu, mét, camera, bộ vẽ | Không đổi | Phiếu không sửa các file đó và không chọn `Phaser.AUTO` hay Canvas |
| Đóng vào game | Đã nạp lúc chạy | `bakeSheet` cache theo thân+áo, sheet 3216×808. Avatar trên map là `span.sheet`: ảnh nền gán một lần, khung sau chỉ đổi vị trí ô 128×196. 10 giây đứng và 10 giây đi: bake 0, canvas người 0. Lúc vào cảnh: 5 bake, 480 ô. Không có PNG, không có atlas JSON, không có loader Phaser. Số đo trong [nap-vao-game.json](../baselines/T06/nap-vao-game.json). `app.js` vẫn tìm `.body canvas` khi đánh người; file đó không sửa |
| Cửa sai số 2 px trên cạnh đã khai báo | Chưa nghiệm | Lượt này không đo cạnh đế hoặc đỉnh ở thước 1080p. Màn đo là CSS 2048×1152, DPR 1,25. Cửa giữ cho T08/T09 |
| O-5, T07, T14 | Ngoài phiếu này | Chưa khóa 60 Hz. Không mở tài sản môi trường hay chuyển tuyến sang Phaser |

## Đã khép

Cửa đế và đỉnh dưới 2 px đã có trong `test/walker-edges.test.js`: đế `avatarSoles` 185, đỉnh `avatarCrown` 16, chiều đọc 169, nam 1,70 m, nữ 1,61 m, ô 128×196. Loader Phaser và file PNG atlas không làm, vì O-5 chưa cho nhét tài sản. Sheet khóa vẫn 24 pha × 4 hướng, 3216×808. Không thêm hàng thứ năm.
