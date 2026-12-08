---
id: T14
model: GPT-6.2 Astra
effort: Max
depends_on: [T04, T14]
milestone: A
status: in_progress
date: 2026-12-08
---

# T14 · Chậu cúc trên máy chủ

**Đích của lượt này.** Nối nhận và giao chậu cúc của tuyến Ninh Kiều vào máy chủ. Nút trên thẻ điểm đến gửi cùng hai thao tác. Phiếu này là máy chủ. [Quyết định T02](../architecture/T02-kien-truc-solo.md)

## Đã ghi

Trong `server/engine.js`, không đụng ví:

- `potTake` chỉ khi `location.landmark` là `ninh-kieu`, `stop` là `market` và người chưa cầm chậu. Đặt `errand` thành `pot`. Sai chỗ: «Nhận chậu ở chợ Ninh Kiều.» Đang cầm: «Bạn đang cầm chậu.»
- `potGive` chỉ khi cùng landmark, `stop` là `pier` và `errand` là `pot`. Xóa `errand`. Gọi `saveMemory` một lần. Sai chỗ: «Giao chậu ở bến Ninh Kiều.» Chưa cầm: «Bạn chưa cầm chậu.»

Kỷ niệm dùng tên người chơi: «Mai đã giao chậu cúc ở bến Ninh Kiều.» `view` trả `errand` cạnh `coins`, giá trị `pot` hoặc `null`. Gửi lại cùng mã thao tác đi đường sẵn có của worker, không gọi `act` lần hai và không có đường ghi mới.

## Kiểm

`node --test ./test/pot-errand.test.js` dùng `node:test`, worker qua `fetch` và SQLite tạm. Không mở `xom-tet.sqlite`. Người tới `ninh-kieu` bằng `atlasTravel`, không trừ xu. 4 ca, 4 pass: nhận ở chợ đặt `errand`, nhận lần hai lỗi, giao ở bến xóa `errand` và còn một kỷ niệm, giao khi chưa cầm thì lỗi, landmark khác thì lỗi, cùng mã giao không thêm kỷ niệm. Xu giữ 100.000.

`node --test ./test/save-version.test.js`: 2 ca, 2 pass.

Không đổi xu, va chạm, `normalizeLocation`, ghế ván, `saveVersion`. Không sửa `web/`. Không build lại, không dừng cổng 4173.

## Chưa làm

Xe, tư thế trao chậu và hội thoại chưa làm. Nút «Nhận chậu cúc» và «Giao chậu cúc» đã nằm trên thẻ điểm đến của Phố hoa Ninh Kiều.
