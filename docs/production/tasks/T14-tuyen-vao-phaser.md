---
id: T14
model: GPT-6.2 Astra
effort: Max
depends_on: [T02, T04, T07]
milestone: A
status: in_progress
date: 2026-12-08
---

# T14 · Hợp đồng vị trí tuyến Ninh Kiều

**Đích.** Đổi mét đã khóa của tuyến T04 sang phần trăm cảnh đang chơi. Phiếu này dừng ở module và test. Camera sản xuất không đổi. [Bảng năm điểm](../baselines/T14/doi-toa-do.md)

## Đã chốt

`web/ninh-kieu.js` xuất năm điểm đứng `home`, `bicycle`, `parking`, `market`, `pier` và bảy vùng mét từ `docs/production/baselines/T04/bo-cuc.js`. Bán kính đứng giữ nguyên mét. Hàm thuần `scenePercent(x, d)` không đọc camera và không đọc gốc pixel của trang oblique.

Ngang: `x` mét trên chiều rộng 112 m thành phần trăm, viết qua `horizontalMeters` và `outdoorSpan` rồi nhân lại `outdoorSpan / 112`. Dọc: `d = 0` nằm ở 70% (vạch lối đi ngoài trời). `d` tăng thì phần trăm dọc tăng, tức xuống dưới màn hình. `d` âm, về phía sông, đi lên. Không bịa px/m mới.

Điểm `place` của tỉnh `92` trong `web/vietnam-catalog.js` vẫn là `cai-rang` (Chợ nổi Cái Răng). Khóa tuyến này là `ninh-kieu`, tên «Phố hoa Ninh Kiều», nối bằng `extras`. Không ghi đè Cái Răng.

`build.mjs` khai báo `ninh-kieu.js` trong object `files`, cạnh các file web. Mảng bundle máy chủ không đổi. Phiếu này không build lại và không dừng tiến trình cổng 4173, nên `dist/` chưa có file đó.

`node --check web/ninh-kieu.js` và `node --test ./test/ninh-kieu-map.test.js` là cửa của hợp đồng này. Test kiểm `home`, `market`, `pier` (và hai điểm còn lại) ra đúng số đã tính, bán kính còn mét, và không trùng key `cai-rang`.

## Camera, xe, chậu

Camera sản xuất không đổi. `web/camera.js` vẫn bám `actor.x` / `actor.y` theo phần trăm và `span` của cảnh (`outdoorSpan` khi cảnh không đưa span khác). Không đổi `type: Phaser.AUTO`. Không đưa 54 px/m, 36,703125 px/m hay gốc 696 vào cảnh đang chơi.

Xe đã có nhịp T16 khi tới điểm Xe đạp. Chưa có tư thế ngồi, vệt bánh hay va chạm. Điểm `bicycle` vẫn là vị trí và bán kính đã khóa.

Luồng chậu vẫn của máy chủ theo hợp đồng T02 (nhận và giao là hệ quả lưu, không phải trạng thái vẽ của trang oblique). Nút nhận/giao đã gắn ở thẻ điểm đến; máy chủ do phiếu kia.

## Chỗ móc UI còn thiếu

Nút điểm du lịch Ninh Kiều xuất hiện vì `extras` của tỉnh `92`, không vì ghi đè Chợ nổi Cái Răng. Camera sản xuất vẫn không đổi. Chậu nhận ở chợ và giao ở bến đã nối trên máy chủ và trên thẻ điểm đến.

- `web/vietnam-catalog.js`: `place` của tỉnh `92` vẫn là `cai-rang`. Thêm một mục `extras`, key `ninh-kieu`, tên «Phố hoa Ninh Kiều». `web/territory.js` `atlasPlaces` trải `province.place` rồi `province.extras`, nên sổ có cả hai điểm.
- `web/atlas.js`: nút điểm du lịch vẽ từ `atlasPlaces`. Nút Ninh Kiều sẽ xuất hiện cạnh nút Cái Răng. Ảnh thu nhỏ vẫn gọi `tourismScene(place)`.
- `web/tour-profiles.js` có profile `ninh-kieu` để `tourismScene` không vỡ. `web/tourism-world.js` khi `place.key==='ninh-kieu'` lấy năm điểm `home`, `bicycle`, `parking`, `market`, `pier` từ `sceneStands`: id là tên khóa, x/y là phần trăm, label là nhãn điểm đứng. Không đọc camera.
- Đã đặt mái và thuyền bằng hàm cũ, chưa phải tranh tuyến, camera không đổi. Không có hàm xe nên điểm `bicycle` bỏ qua; `parking` không thêm vật lớn.
- `web/world-scenes.js` `gameScene` vẫn nhận một `place` mỗi lần gọi và dựng tour chung. Năm điểm đi theo `stops` của `tourismScene`. Không đổi camera.
- `web/app.js` `renderLandscape`: `gameScene(location, place, …)` rồi ghim `scene.stops` bằng phần trăm `left`/`top`. Nhịp xe gắn khi tới điểm Xe đạp. Nút nhận và giao chậu nằm trên thẻ điểm đến, không nằm trên lớp vẽ oblique.

Cửa kiểm của móc này: `node --test ./test/ninh-kieu-atlas.test.js` và `node --test ./test/ninh-kieu-map.test.js`.

`web/camera.js`, `web/graphics.js`, `web/movement.js`, `web/sprite-view.js`, `web/walker-sheet.js`, `web/ambience.js`, `web/weather.js`, `server/` và `docs/production/baselines/T04/ve-canh.js` không nằm trong phiếu này.

## Không làm

- Không sửa `bo-cuc.js`, `web/world-scale.js`, `web/world-scenes.js`. Không đổi `place` Cái Răng.
- Không đổi va chạm, save, không vẽ người, không tạo `nhan-vat.js`.
- Không sửa `docs/production/00-danh-muc-task.md`.
