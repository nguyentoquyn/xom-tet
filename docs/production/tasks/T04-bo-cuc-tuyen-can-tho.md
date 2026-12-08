---
id: T04
model: GPT-6.2 Astra
effort: Max
depends_on: [T01, T02, T03]
milestone: A
status: completed
completed_evidence: 2026-12-08 · baselines/T04/evidence/kiem-chung.json
date: 2026-12-08
---

# T04 · Bố cục, ánh sáng và cách đọc tuyến Cần Thơ

Đi được từ hiên nhà qua bãi gửi xe, vạch sang đường và chợ hoa đến bến. Lúc quay về, nhận ra chỗ đã gửi xe và căn nhà dù trời lên đèn. T04 dùng mặt cắt, thước mét và bảng màu từ T03. [Bộ chuẩn mỹ thuật](../01-art-direction.md)

| Đầu ra | Cách xem |
|---|---|
| Bố cục dùng để sản xuất | Có mặt cắt, tọa độ, chiều rộng đường, cao độ bậc và dốc, vị trí nguồn sáng, điểm tiếp xúc, lối đi và cách giao việc sang T07–T10, T14–T16. [Hồ sơ tuyến](../baselines/T04/bo-cuc-tuyen.md) |
| Cảnh xem thử | Mở HTML trực tiếp trong Chrome. Dùng **WASD** hoặc phím mũi tên để đi, **F** để dắt/gửi xe, nhận/giao chậu và kết thúc ở hiên. Có nút **Lên đèn**, **Nhìn rộng**, **Sơ đồ** và **Về đầu tuyến**. [Mở cảnh](../baselines/T04/tuyen-can-tho.html) |
| Dữ liệu và nguồn | Hình học mặt bằng, vùng đi, tọa độ đèn và độ dài tỉ lệ dùng chung cho cảnh và sơ đồ. Hai tài sản raster có prompt, mã băm và ảnh đối chiếu kiến trúc. [Dữ liệu bố cục](../baselines/T04/bo-cuc.js) · [Nguồn Cần Thơ và nguồn ảnh](../baselines/T04/nguon.md) |
| Bằng chứng | Có ảnh cùng chợ lúc chiều và đêm, ảnh bến lúc trao chậu, sơ đồ và clip tuyến đi/về. [Chiều](../baselines/T04/evidence/03-cho-hoa-chieu.jpg) · [Đêm](../baselines/T04/evidence/04-cho-hoa-dem.jpg) · [Bến sông](../baselines/T04/evidence/06-ben-song-dem.jpg) · [Clip](../baselines/T04/evidence/tuyen-di-va-ve.mp4) |

## Kiểm chứng ở PC web

- Chrome offline, vùng vẽ **1920 × 1080**, thước gần **54 px/m**, rộng **0,84×**. Hai ảnh chiều và đêm được chụp tại cùng điểm đứng và cùng góc máy. Đổi góc nhìn tại sạp giữ nguyên vị trí và trạng thái đang mang chậu. Kiểm tra thêm ở 1366 × 768 với phím mũi tên, chế độ giảm chuyển động và nút mở/đóng sơ đồ.
- Qua đầu vào bàn phím, tuyến dắt xe đã đi hết vòng. Bãi giữ xe tại chỗ sau lúc gửi, lấy đúng xe khi về. Cũng đã hoàn tất một lượt đi bộ từ nhà, nhận chậu, giao ở bến và quay lại.
- Thử tiếp tục dắt xe qua giới hạn trước vạch, bước vào quầy và bước ra khỏi sàn bến. Ranh dừng tương ứng khớp bố cục. Đã đi qua dốc theo cả hai chiều và xem lại khung gần lúc đứng ở chợ, bến và hiên.
- Xem ảnh và clip để kiểm tra biển, vạch, mái, chậu và đường mép sàn. Bản ghi có các điểm đứng thật và quyết định phát sinh từ thao tác. [Nhật ký và kiểm tra](../baselines/T04/evidence/kiem-chung.json)

Mốc này bàn giao bản xem thử và thiết kế để tích hợp. Bản xem thử dùng người và xe giản lược để kiểm tra đường đi, còn nhịp diễn hoạt, vật lý xe và xác nhận người mới tìm được đường thuộc các task ghi trong hồ sơ tuyến.

<a id="ra-soat"></a>

## Rà soát 07/12 và đóng lại 08/12/2026

Các mục kiểm chứng phía trên là phiên nghiệm thu 07/12. Ảnh `evidence/01`–`08` và clip vẫn khớp mã băm lúc đó, nay nằm ở `acceptanceSceneFiles` trong nhật ký. `sceneFiles` là byte trên đĩa ngày 08/12. Ba số ghi trong phiếu lúc rà soát 07/12 — html `49f8e1ca…` (6.175 byte), `ve-canh.js` `83b3219d…` (29.793 byte), và «11 ảnh» — không phải nguồn hiện tại.

### Phạm vi đã chốt

Sau nghiệm thu chỉ `tuyen-can-tho.html` và `ve-canh.js` đổi byte. `bo-cuc.js`, `di-tuyen.js` và hai ảnh trong `assets/` trùng từng byte với lúc nghiệm thu. Đợt đóng này không sửa số trong `bo-cuc.js`, không sửa tốc độ hay va chạm trong `di-tuyen.js`, và không sửa `person()`.

Bản vẽ nhân vật chi tiết đã bị bác. `nhan-vat.js` không có trong baseline và giữ nguyên đã xóa. `review/08` đến `review/11` cũng không còn. Tuyến dùng người giản lược sẵn có trong `person()`. Đợt này không vẽ thêm người. Nhân vật chi tiết thuộc T08/T09, không thuộc T04.

Ghi chú bố cục khung lúc rà soát 07/12 — khoảng trống phía dưới ảnh nghiệm thu `03` và `05`, mép lề ban đêm còn yếu — vẫn là điểm duyệt sáng tạo, không phải điều kiện đóng kỹ thuật của đợt này.

| File | Nghiệm thu 07/12 | Bản ghi rà soát 07/12, đã cũ | Nguồn 08/12 |
|---|---|---|---|
| `tuyen-can-tho.html` | `f948c17a…` · 5.463 byte | `49f8e1ca…` · 6.175 byte | `dc421ba1…` · 6.133 byte |
| `ve-canh.js` | `fc35a118…` · 24.679 byte | `83b3219d…` · 29.793 byte | `82edd84d…` · 31.524 byte |
| `bo-cuc.js`, `di-tuyen.js`, hai ảnh `assets/` | Trùng nguồn 08/12 | Trùng | Trùng |

Mã đủ nằm ở `sceneFiles` và `acceptanceSceneFiles` trong [nhật ký](../baselines/T04/evidence/kiem-chung.json). `node --check` ngày 08/12 trên `bo-cuc.js`, `ve-canh.js` và `di-tuyen.js` đều đạt. Không vá file nguồn khi chạy thử: đầu đọc vị trí chỉ gắn trong trang đang mở.

### Hai lượt và ranh trên nguồn 08/12

Chrome 158.0.8127.108, headless, hồ sơ tạm, không có request ngoài `file:`. Khung 1920×1080. Đi bằng WASD và **F**. Không ghi tọa độ vào người chơi. Tới bến chỉ khi nút là **Giao chậu cúc**, tức trong bán kính điểm `(96,40; −8,10)`.

Nhãn **Phố ven sông** lúc xe dừng (`x=43,513`; `d=2,227`) là lòng đường trước vạch, không phải bến. Nhãn **Bến sông** cũng hiện trên dốc khi chưa tới sàn (ví dụ `d=−6,591`, `z=−0,127`, chưa có nút giao). Hai nhãn đó không được tính là đã tới bến.

- Lượt xe: dắt xe, dừng trước vạch, gửi, đi bộ qua vạch, nhận chậu, xuống dốc, giao trên sàn, lấy lại đúng xe, kết thúc ở hiên (`stage=done`, xe về `home`).
- Lượt đi bộ: xe ở nhà suốt lượt. Nhận chậu, giao tại `(96,392; −8,421)` khi nút là **Giao chậu cúc**, đi lên dốc và kết thúc ở hiên.
- Ranh giữ đúng bố cục. Xe không qua `x=43,55`. Không vào mặt sạp (dừng `d=−3,833`, mép vật cản `−4,08`). Không ra cạnh dốc (dừng `x=93,390`, mép `93,12`). Không ra khỏi sàn (dừng `d=−9,282`, mép `−9,55`). Dốc xuống từ `z=0` qua khoảng `−0,13` tới `−0,24`, rồi đi lên về `0`. Lượt đi bộ cũng xuống rồi lên cùng dốc.

### Ảnh cùng điểm đứng, nguồn 08/12

Chụp sau khi đi tới chỗ, không dịch người giữa hai khung. Không ghi đè `evidence/01`–`08` và không ghi đè `review/07-ben.jpg`.

| Ảnh | Chỗ đứng | Đèn |
|---|---|---|
| [Sạp, chiều](../baselines/T04/evidence/09-cho-hoa-chieu-2026-12-08.jpg) | `(62,268; −3,332)`, Chợ hoa, **Nhận chậu cúc** | chưa |
| [Sạp, đêm](../baselines/T04/evidence/10-cho-hoa-dem-2026-12-08.jpg) | cùng điểm, cùng góc | lên đèn |
| [Bến, chiều](../baselines/T04/evidence/11-ben-chieu-2026-12-08.jpg) | `(96,472; −8,221)`, `z=−0,24`, **Giao chậu cúc** | chưa |
| [Bến, đêm](../baselines/T04/evidence/12-ben-dem-2026-12-08.jpg) | cùng điểm, cùng góc | lên đèn |

### Ảnh nháp `review/`

`review/` còn `01` đến `07`. Đó là ảnh nháp lúc rà soát, không phải bằng chứng nghiệm thu, và không phải ảnh thuyền. `07-ben.jpg` mang nhãn **Phố ven sông** tại vạch sang, không phải sàn bến. Không xóa `01`–`07`. Hồ sơ tuyến dẫn thư mục này là ảnh nháp. [Hồ sơ tuyến](../baselines/T04/bo-cuc-tuyen.md)
