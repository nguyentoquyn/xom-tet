# T10 · Bề mặt và tham số tiếng bước

Nguồn: `web/footstep-surface.js`. Thời lượng tính bằng giây. Loại sóng là `OscillatorNode.type`. Hàm thuần không phát tiếng và không tải file.

Mưa đứng trước vật liệu: `weather === 'rain'` ra `wet` dù điểm đang ở gỗ. `rhythmSound` trả `null` khi chưa sang nhịp mới, khi `previous === -1`, hoặc khi cờ reduced là `true` hay `{matches:true}`.

## Tham số âm

| Bề mặt | Mã | Tần số (Hz) | Thời lượng (s) | Loại sóng |
|---|---|---:|---:|---|
| Đất | `dirt` | 128 | 0,05 | `triangle` |
| Gỗ | `wood` | 392 | 0,028 | `square` |
| Ướt | `wet` | 210 | 0,042 | `sine` |
| Im | `null` | — | — | không tạo sóng |

Lúc phát trong `web/ambience.js`, gain mở ở 0,055 rồi giảm theo hàm mũ tới 0,0001 trong đúng thời lượng trên. Không có tham số này trong hàm thuần. Không đặt `powerPreference`.

## Cách nhận bề mặt

| Bề mặt | Dữ liệu scene | Hình học |
|---|---|---|
| Gỗ, cầu | `scene.layout.stream` có `crossX`, `crossY`, `halfDeck`, `halfLength` | `|Δy| < halfDeck + 0,45` và `|Δx| < halfLength + 0,7`. Cùng biên mà hạt bụi đang né |
| Gỗ, sàn | `scene.layout.main === 'boardwalk'` và có `scene.walkways`, không có thì `scene.layout.walk` | Khoảng cách tới đường gãy ≤ `groundMeters(laneMeters.boardwalk) / 2` = 2,552 đơn vị cảnh |
| Ướt | Tham số `weather`, không phải `scene.wet` | `weather === 'rain'` hoặc `weather.weather === 'rain'` |
| Đất | Còn lại | Cảnh không khai cầu hoặc sàn, điểm nằm ngoài các hình trên, hoặc `main` là `boardwalk` nhưng không có đường |

`layout.stream` được dựng khi `features === 'creek'` trong `districtLayout`. `main: 'boardwalk'` là họ `river`. Cảnh du lịch tiền cảnh không có hai trường đó, nên bước ở đó là đất trừ khi trời mưa.

Hạt bụi không đổi: cầu suối không bắn bụi; mặt `boardwalk` vẫn bắn bụi như trước vì nhánh cũ chỉ né `stream`.
