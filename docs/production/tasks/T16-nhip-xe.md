---
id: T16
model: GPT-6.2 Astra
effort: Max
depends_on: [T04, T14]
milestone: A
status: in_progress
date: 2026-12-08
---

# T16 · Nhịp xe trên tuyến Ninh Kiều

**Đích.** Giới hạn nhịp đi khi đang xe trên tuyến, chưa phải tay lái và chưa phải va chạm mới. T04 khóa đi bộ 3,35 m/s và xe đạp 3,85 m/s. Hệ số là `3.85/3.35`. Đi bộ và mọi mode khác vẫn là `1`, nên cảnh cũ giữ nguyên tốc độ.

## Đã nối

`web/bike-pace.js` xuất hàm thuần `paceScale(mode)`. Không đọc camera, không đọc va chạm. `mode==='bike'` trả `3.85/3.35`. Thiếu mode, `'walk'`, `'foot'` và mọi giá trị lạ trả `1`.

`web/movement.js` giữ `paceMode` mặc định `'walk'`. `strideSpeed` nhân `paceScale` **ngoài** kẹp `115–174`, để trần đi bộ không nuốt nhịp xe. Công thức va chạm trong `translate` không đổi. Trần `dt` vẫn `0,085`. `pace(mode)` chỉ lưu `'bike'` hoặc `'walk'`.

`web/app.js` đọc `key` ở chỗ `renderLandscape` gán `activeScene=scene` (tour lấy `key` từ `place.key` trong `gameScene`). Chỉ cảnh `activeScene.key==='ninh-kieu'` được xét xe:

- Tới điểm dừng thì `onStop` nhận đích `stop:` + id. Id `bicycle` gọi `movement.pace('bike')`.
- Id điểm dừng khác gọi `movement.pace('walk')`.
- Mỗi lần dựng cảnh, nếu `key` không còn `'ninh-kieu'` (rời điểm du lịch, về xóm, sang địa danh khác, vào nhà) thì tắt xe. Cảnh khác không bao giờ nhận mode bike.
- Đóng thẻ điểm đến hoặc giữ phím đi không tắt xe: nhịp xe là lúc đang đi trên tuyến, không phải lúc thẻ còn mở. Đổi khu của cùng Ninh Kiều vẫn còn `key`, nên không tự tắt; tới một điểm dừng khác thì tắt. Không thêm phím.

`build.mjs` thêm `bike-pace.js` vào object `files`. Mảng bundle máy chủ không đổi. Phiếu này không build lại và không dừng cổng 4173, nên `dist/` chưa có file mới.

## Kiểm

`node --test ./test/bike-pace.test.js` có 3 test: đi bộ ra `1`, xe ra `3.85/3.35`, giá trị lạ ra `1`. `node --check` các file JS đã sửa.

## Chưa làm

Chưa có tư thế ngồi. Chưa có vệt bánh. Chưa có va chạm xe. Chưa có tay lái. Không vẽ người. Không đổi chuẩn thẩm mĩ. Không đổi `Phaser.AUTO`. Không sửa `server/engine.js`, `web/rules.js`, `web/tourism-world.js`, `web/vietnam-catalog.js`, `web/graphics.js`, `web/camera.js`, `web/walker-art.js`, `web/walker-sheet.js`, `web/ambience.js`.
