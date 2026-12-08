---
id: T19
model: GPT-6.2 Astra
effort: Max
depends_on: [T02]
milestone: A
status: in_progress
date: 2026-12-08
---

# T19 · Kỷ niệm cư dân còn sau cử chỉ ngắn

**Đích của lượt này.** Một hành động cư dân thành công ghi một kỷ niệm vào sổ của xóm. `room.residentEvents` vẫn chỉ sống vài giây. Sổ kỷ niệm đọc `room.memories`. Điểm `residentRelations` giữ đường lưu sẵn có. [Quyết định T02](../architecture/T02-kien-truc-solo.md)

## Đã ghi

Trong `case 'resident'` của `server/engine.js`, sau khi cộng điểm và đẩy sự kiện ngắn, gọi `saveMemory` đúng một lần. Bản ghi vẫn là `{id, caption, at}`. Cắt còn 30 mục ở chỗ `saveMemory` đang cắt, không thêm đường cắt mới. Worker không ghi kỷ niệm. `view` không ghi kỷ niệm. Gửi lại cùng mã thao tác thì worker không gọi `act` lần hai, nên không có kỷ niệm thứ hai. `case 'resident'` chạy một lần thì chỉ một dòng.

Caption là tên người chơi, nhãn việc viết thường theo tiếng Việt, rồi tên cư dân. Nhãn lấy từ `residentActions`, không bịa động từ khác.

| Việc | Nhãn | Mẫu với Mai và Cô Hạnh |
|---|---|---|
| `greet` | Chào hỏi | Mai đã chào hỏi Cô Hạnh. |
| `apologize` | Xin lỗi | Mai đã xin lỗi Cô Hạnh. |
| `tease` | Chọc ghẹo | Mai đã chọc ghẹo Cô Hạnh. |
| `hit` | Đánh | Mai đã đánh Cô Hạnh. |

Chỉ bốn việc này thêm kỷ niệm cư dân. Lời thoại và bong bóng vẫn theo sự kiện ngắn, hết sau 7,5 giây trên phản hồi và bị cắt khỏi danh sách lưu khi quá 9 giây ở lần gặp sau.

Hai cửa hộp thoại đã khóa trên máy chủ, đúng ngưỡng `showResident` trong `web/app.js`, và chặn trước khi cộng điểm. `greet` khi điểm hiện tại `<= -3` thì lỗi «Người này đang tránh bạn.». `apologize` khi điểm hiện tại `>= 0` thì lỗi «Chưa có gì để xin lỗi.». Cả hai không đổi điểm, không ghi kỷ niệm, không đẩy sự kiện và không tăng revision. `tease` và `hit` vẫn đi như cũ, kể cả khi điểm đã chạm trần -8 hoặc 8. Điểm cộng trừ, trần -8..8, delay, caption kỷ niệm và `residentReadyAt` giữ nguyên.

## Kiểm

`node --test ./test/resident-memory.test.js` dùng `node:test`, gọi worker bằng `fetch` và SQLite tạm. Không mở `xom-tet.sqlite`. Một người chào `me-hanh` ở phạm vi `51:plain`. GET `/api/state` sau khi đẩy mốc sự kiện quá 7,5 giây không còn `residentEvents` nhưng còn đúng một kỷ niệm «Mai đã chào hỏi Cô Hạnh.». Gửi lại cùng operation id không thêm dòng và không tăng revision.

`node --test ./test/resident-gate.test.js` dùng cùng kiểu SQLite tạm. Người mới ở `51:plain`, NPC `me-hanh`. Xin lỗi lúc điểm 0 trả HTTP 400 «Chưa có gì để xin lỗi.», revision không tăng, không có kỷ niệm. Đánh một lần tới -3 rồi chào ngay sau đó trả HTTP 400 «Người này đang tránh bạn.», điểm và một kỷ niệm giữ nguyên, revision không tăng. Chọc một lần tới -1 rồi xin lỗi thành +1, đủ hai kỷ niệm, xu không đổi.

`node --test ./test/save-migration.test.js` giữ nguyên. Không đổi `normalizeLocation`, cược ván, `moveCoordinate`, revision SQL hay va chạm. Không build lại, không dừng cổng 4173.

## Đã khóa thêm

Hộp thoại hiện lại caption của ngày lịch trước. Sổ giữ 30 dòng mới nhất: chào khi đã đủ 30 thì mất dòng cũ nhất. Bảng quan hệ giữ 96 khóa cuối. Bóng thoại lúc điểm từ −3 dùng «Cho tôi yên một lúc nhé.»

## Chưa làm

Ký ức nhiều ngày sâu hơn, ngoài caption và điểm đã lưu, vẫn chưa làm. Sòng chưa làm. Trên xóm tạm, điểm từ −3 đã hiện «Cho tôi yên một lúc nhé.» trước câu nhớ.

## Đã khép · T20, T21, T22

Không có phiếu T20, T21, T22. Câu «quan hệ nhiều ngày» đã được phủ bởi chào ngày hôm sau, chào mấy hôm trước, và một dấu sân. Không thêm họ hệ quả mới, không thêm trường save.
