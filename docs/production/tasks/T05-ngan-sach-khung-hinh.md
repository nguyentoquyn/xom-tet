---
id: T05
model: GPT-6.2 Astra
effort: Max
depends_on: [T01, T02]
milestone: A
status: completed
date: 2026-12-08
---

# T05 · Đo lại và sửa ngân sách khung hình

Đích roadmap: 60 khung/giây, p95 ≤ 20 ms. T01 đo headless trên Intel UHD, màn hình máy báo 143 Hz. WebGL p95 là 55,6 / 55,5 / 76,4 ms ở xóm quang, chợ đêm quang và chợ đêm mưa. Canvas p95 là 20,7 / 20,7 / 55,7 ms. Giữ cả hai đường vẽ. Chưa chọn bộ vẽ mặc định trước khi đo cửa sổ hiển thị thật, trên GPU tích hợp và GPU rời, ở đầu ra 60 Hz. [Bảng đo T01](../baselines/T01/README.md#hieu-nang) · [Quyết định](../baselines/T01/README.md#quyet-dinh)

## Giả thuyết cần kiểm trước khi sửa

PLAUSIBLE, chưa phải kết luận: lớp địa hình 1600 × 900 bị tải lại thành texture mỗi khung.

Chỗ cần đọc trong mã hiện tại:

- `web/graphics.js` `synchronize` chỉ gọi `textures.addCanvas` khi `dirty`. `dirty` bật từ `markDirty`, và `app.js` chỉ gọi lúc vẽ lại phông.
- Phaser 3.90 `CanvasTexture` khi được tạo gọi `getImageData` trên toàn canvas và `getContext('2d', { willReadFrequently: true })`. Tài liệu Phaser nói phải gọi `refresh()` sau khi sửa canvas, không nói renderer tự tải lại mỗi khung.
- CSS: khi `data-renderer="phaser-webgl"`, `#scene-details` bị `visibility:hidden` và `.engine-surface` hiện. Đường Canvas thì ngược lại. Người, mưa, bóng, đèn vẫn là canvas DOM, không nằm trong texture Phaser.
- Vòng `update` của Phaser gọi `synchronize` mỗi khung nhưng thoát sớm khi không dirty.

Việc làm: đếm số lần tải texture trong một mẫu 10 giây khi người chơi đứng và khi đi. Nếu số lần tải bằng số lần đổi cảnh, ghi giả thuyết mỗi khung là không đúng, rồi đo phần còn lại: vòng vẽ WebGL của một ảnh nền tĩnh. Nếu đúng là mỗi khung, sửa để chỉ tải khi phông đổi.

## Kết quả

Giả thuyết tải mỗi khung: **bác**. Trên bundle cũ, vào cảnh thì `addCanvas` một lần với canvas 1600×900; 10 giây đứng và 10 giây đi sau đó có `texImage2D` = 0 và `addCanvas` = 0. Cùng các khoảng đó, `renderer.render` vẫn chạy mỗi nhịp. Sau sửa trong `web/graphics.js`, khung đứng yên và khung đi không gọi present; `PRE_STEP` vẫn chạy. Mất context thì về `canvas2d`, khôi phục thì tải lại một lần và present một lần. Không khóa được 60 Hz, nên không kết luận p95 ≤ 20 ms. [Số đo](../baselines/T05/kiem-chung.json)

## Được phép sửa

- Trong `web/graphics.js`, chỉ trình bày lại texture địa hình khi phông đổi hoặc khi mất context. Vòng `PRE_STEP` vẫn phải chạy vì `frame-clock.js` dùng nó làm đồng hồ game sau khi Phaser tải xong.
- Tách canvas đưa cho Phaser khỏi `#scene-details` nếu `addCanvas` gắn `willReadFrequently` lên đúng canvas đang vẽ cảnh.
- Ghi số đo mới, hash bundle đang chạy, GPU, chế độ headless hay cửa sổ, tần số màn hình và DPR.

## Không được làm

- Không xóa mưa, vũng, đèn, bóng.
- Không đổi va chạm, save, quyền máy chủ, thước mét, camera sang oblique.
- Không đổi `type: Phaser.AUTO` thành Canvas chỉ vì số headless trên Intel UHD. Chọn bộ vẽ mặc định chỉ sau đủ ba mặt đo: cửa sổ thật, GPU tích hợp, GPU rời, đầu ra 60 Hz.
- Không sửa `walker-art.js`, không vẽ lại nhân vật, không đụng tuyến T04.
- Không sửa `docs/production/00-danh-muc-task.md`. Người giữ danh mục sẽ cập nhật sau khi có số.

## Nghiệm thu

| Tiêu chí | Cách biết là xong |
|---|---|
| Giả thuyết tải mỗi khung được xác nhận hoặc bác bằng số đếm | File trong `docs/production/baselines/T05/` ghi số lần `texImage2D` hoặc số lần `addCanvas` trên 10 giây đứng yên và 10 giây đi |
| Phông tĩnh không bị trình bày lại mỗi khung | Sau một lần tải, các khung sau không gọi tải texture mới cho đến khi đổi cảnh hoặc mất context |
| Mưa và đèn còn | Đường vẽ mưa trong `web/weather.js` và đèn trong `web/lighting.js` không bị xóa |
| Hai đường vẽ còn | `data-renderer` vẫn có thể là `phaser-webgl`, `phaser-canvas` và `canvas2d` |
| Đo thiếu thì ghi thiếu | Nếu không khóa được 60 Hz hoặc không chuyển được RTX 3050, ghi rõ và không khai p95 đã đạt ngưỡng |
