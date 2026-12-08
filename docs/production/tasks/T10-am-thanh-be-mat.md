---
id: T10
model: GPT-6.2 Astra
effort: Max
depends_on: [T01, T04]
milestone: A
status: in_progress
date: 2026-12-08
---

# T10 · Âm thanh bước theo bề mặt

**Đích của lượt này.** Mỗi nhịp đặt chân phát một tiếng rất ngắn, tổng hợp trong mã bằng WebAudio, đổi theo bề mặt. Không tải file âm thanh. Số: [Bề mặt](../baselines/T10/be-mat.md).

Đèn, mưa và bóng đã có từ trước. Lượt này không vẽ lại chúng và không sửa `web/lighting.js`, `web/weather.js`, `web/graphics.js`. Phản chiếu chưa làm. T34 chưa đo. Không khai p95, không đặt `powerPreference`, không đổi `Phaser.AUTO`.

## Đã nối vào nhịp cũ

`footsteps` trong `web/ambience.js` vẫn nhận `point.phase` và `point.walking`. Nhịp phát là `Math.floor(phase * 2)`, cùng chỗ hạt bụi đã nhảy. Bước đầu sau khi đứng (`previous === -1`) không kêu. Đổi cảnh hoặc dừng chân thì xóa nhịp.

Hạt bụi giữ nguyên, kể cả màu ướt khi `dataset.weather === 'rain'`. Mặt cầu suối vẫn không bắn bụi: `onStreamDeck` dùng đúng biên cũ, `|y - crossY| < halfDeck + 0,45` và `|x - crossX| < halfLength + 0,7`. Mưa, vũng, đèn và bóng không bị xóa.

`prefers-reduced-motion`: không phát tiếng và không thêm bụi. Trước khi thoát, `surfaceFor` vẫn tính bề mặt. Cờ reduced đưa vào `rhythmSound` thì trả `null`.

## Bề mặt lấy từ scene đang chơi

Hàm thuần nằm ở `web/footstep-surface.js`. `stepSound(surface)` trả `frequency`, `duration`, `type`. Không có `AudioContext` trong file đó.

| Mã | Khi nào |
|---|---|
| `dirt` | Mặc định |
| `wood` | Điểm nằm trên cầu `scene.layout.stream` (`crossX`, `crossY`, `halfDeck`, `halfLength`), hoặc trên `scene.walkways` (không có thì `scene.layout.walk`) khi `scene.layout.main === 'boardwalk'` |
| `wet` | `weather === 'rain'` hoặc `weather.weather === 'rain'`. Mưa phủ cả đất và gỗ |

Cầu suối là dữ liệu thật của `districtLayout` khi `features === 'creek'`. Cờ `main: 'boardwalk'` là họ `river` trong `web/district-layouts.js` (`mekong-plain`, `central-foothills`). Nửa bề rộng sàn là `groundMeters(laneMeters.boardwalk) / 2`. Cảnh du lịch tiền cảnh không có hai trường này. Thiếu sàn hoặc thiếu đường thì `surfaceFor` trả `dirt`. Nhánh `wood` của `stepSound` vẫn có, để test gọi thẳng.

`scene.wet` là cờ địa hình nước của cảnh du lịch, không phải mưa. Không dùng nó làm bề mặt ướt.

## Chưa làm

- Phản chiếu trên nước, vũng hoặc sàn ướt.
- T34 chưa đo. Không có số p95, không khóa 60 Hz, không chọn bộ vẽ mặc định.
- Đèn, hạt mưa, vũng và bóng không thuộc lượt này. Không sửa file vẽ của chúng.
- Không vẽ nhân vật, không tạo `nhan-vat.js`, không sửa `web/walker-art.js`, `web/walker-sheet.js`, `web/sprite-view.js`.
- Không sửa `web/movement.js`, `server/`, `build.mjs`, tuyến T04, hay `docs/production/00-danh-muc-task.md`.
- Chưa build lại. Server cổng 4173 không đụng.

## Nghiệm thu

| Tiêu chí | Trạng thái | Cách biết |
|---|---|---|
| Đất khác gỗ | Đạt trong test | Tần số, thời lượng và loại sóng khác nhau |
| Mưa ra nhánh ướt | Đạt trong test | Kể cả khi điểm đang ở cầu hoặc sàn gỗ |
| Reduced im | Đạt trong test | `rhythmSound` trả `null` khi cờ `true` hoặc `{matches:true}`; cùng pha không đổi thì cũng im |
| Gỗ chỉ khi scene có sàn | Đạt trong test | `boardwalk` không có `walkways` vẫn là đất. Điểm ngoài cầu là đất |
| Cú pháp | `node --check` thoát 0 | `web/ambience.js` và `web/footstep-surface.js`, ngày 08/12/2026 |
| Test thuần | 4 pass, 0 fail | `node --test ./test/footstep-surface.test.js` |
| Đèn, mưa, bóng | Không thuộc lượt này | Không sửa `web/lighting.js`, `web/weather.js`, `web/graphics.js` |
| Phản chiếu | Không thêm | Lúc đi đã vượt ngưỡng 20 ms |
| T34 | Chưa đo lại sau vệt | Không có vệt để đo |

## Đã khép · phản chiếu

Không thêm phản chiếu. Lần đo cửa sổ thật ngày 08/12/2026, cảnh xóm lúc đi có p95 trên ngưỡng 20 ms mà T01 đã ghi. Số nằm ở [khung-xom-va-cho.json](../baselines/T05/khung-xom-va-cho.json). Không thêm lớp vẽ theo khung.
