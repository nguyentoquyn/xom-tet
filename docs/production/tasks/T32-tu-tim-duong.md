---
id: T32
model: GPT-6.2 Astra
effort: Max
depends_on: [T01]
milestone: A
status: in_progress
date: 2026-12-08
---

# T32 · Tự tìm đường

**Đích của lượt này.** Kiểm đường đi né vật trong `web/navigation.js` bằng `test/navigation-walk.test.js`. Không đổi thuật toán va chạm.

## Hợp đồng test

`worldClamp` kẹp vào 4..96 và 9..93. Đất trống đi được. Một hình chữ nhật chắn giữa thì điểm trong hình không đi được, và path vòng qua phải có mẫu nằm trên đất đi được của `walkableGround`.

## Kiểm

`node --test ./test/navigation-walk.test.js` đã chạy lại ngày 08/12/2026: 3 pass, 0 fail. `web/navigation.js` không đổi.

## Chưa làm

Chưa chơi thử với người mới. Chưa mở game trên trình duyệt cho phiếu này.
