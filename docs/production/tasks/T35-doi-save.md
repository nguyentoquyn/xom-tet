---
id: T35
model: GPT-6.2 Astra
effort: Max
depends_on: [T02]
milestone: A
status: in_progress
date: 2026-12-08
---

# T35 · Giữ nguyên bản lưu mới hơn bộ đọc

**Đích của lượt này.** Bộ đọc hiện tại là đời 1. Khi JSON trên đĩa có `saveVersion` là số hữu hạn lớn hơn 1, không chuyển đổi và không ghi đè. Thiếu `saveVersion` hoặc `saveVersion === 1` đi đúng đường đọc cũ. Xóm mới không được ghi thêm trường này. [Quyết định T02](../architecture/T02-kien-truc-solo.md)

## Đã chặn

Trong `server/worker.js`, ngay sau `JSON.parse(row.state)`: nếu `room.saveVersion` là số hữu hạn và lớn hơn 1 thì trả HTTP 409, câu `Bản lưu này mới hơn game đang chạy.` Không gọi `advance`, không gọi `act`, không chạy `UPDATE`. Cả `GET /api/state` và `POST /api/act` đi qua cửa này.

`newRoom` không thêm `saveVersion`. `POST /api/create` vẫn ghi JSON như cũ.

Không đổi `normalizeLocation`, ghế ván, xu hay va chạm. Không sửa `web/`.

## Kiểm

`node --test ./test/save-version.test.js` dùng `node:test`, gọi worker bằng `fetch` và SQLite tạm. Không mở `xom-tet.sqlite`. Tạo xóm bình thường: đĩa không có `saveVersion`, GET vẫn 200. Ghi đè state thêm `saveVersion: 2` và giữ revision. GET và POST đổi áo đều 409 với câu trên. Revision và chuỗi `state` không đổi. `saveVersion === 1` vẫn đọc được và một lệnh đổi áo vẫn ghi, revision tăng 1. 2 ca, 2 pass.

`node --test ./test/save-migration.test.js`: 13 pass. Hai file chạy cùng một lần: 15 pass, 0 fail.

Không build lại, không dừng cổng 4173. Máy chủ đang chạy bản `dist/server/index.js` nên chưa có cửa đời save này.

## Chưa làm

Chưa có bộ chuyển tuần tự từ đời 1 sang đời sau. Chưa ghi `saveVersion` khi nâng đời. T26 chưa làm.

## Đã khép

Không có trường mới cần đời save mới, nên không viết bộ chuyển đời và không ghi `saveVersion` khi tạo xóm. Cửa 409 khi `saveVersion` lớn hơn 1 giữ nguyên. Xóm mới không ghi `saveVersion`.
