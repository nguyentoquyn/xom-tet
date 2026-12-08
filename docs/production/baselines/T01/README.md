# T01 · Mốc đối chiếu bản chơi hiện tại

**Xóm Tết Ơi! · 07/12/2026 · PC web · một thành viên trong xóm**

Người chơi một mình đã có thể xây nhà từ đất trống, kiếm Xu bằng giao hàng, du lịch và hoàn thành cả ba trò giao hữu. Phần thiếu rõ nhất ở đường chơi này là vai trò của cư dân. Cô Hạnh nhớ điểm quan hệ sau khi gặp lại, nhưng người chơi phải đọc nhãn trong hộp thoại để biết cô đang khó chịu. Trong trò Chúc Tết, một lời chúc hợp lệ lập tức nhận một phiếu dù xóm chỉ có một thành viên. Hai tình huống này là mốc đối chiếu cụ thể cho thiết kế NPC.

| Xóm ven ruộng, Quảng Ngãi | Chợ hoa ngày Tết, cùng tỉnh |
|---|---|
| ![Lô đất, đường bê tông và nhân vật ở ban ngày](evidence/xom-webgl.jpg) | ![Quầy hoa, sân hội và người đi đường khi mưa ban đêm](evidence/cho-mua-webgl.jpg) |

Hai clip đi cùng một tuyến bằng D/A, đi qua menu sang chợ rồi đổi thời tiết. Có thể xem lại đoạn quay đầu, cách camera bám nhân vật và chỗ các NPC đi cắt nhau. Clip thu riêng với phép đo khung hình. [Clip WebGL](evidence/tuyen-webgl.mp4) · [Clip Canvas](evidence/tuyen-canvas.mp4) · [Xóm ban ngày trên Canvas](evidence/xom-canvas.jpg) · [Chợ mưa trên Canvas](evidence/cho-mua-canvas.jpg)

## Đường chơi đã kiểm tra

Các thao tác đi qua giao diện game bằng đầu vào chuột và bàn phím tự động. Cùng một nhân vật đi hết các chặng dưới đây. Máy chủ kiểm tra hành động và ghi vào SQLite thử.

| Chặng | Kết quả quan sát |
|---|---|
| Tạo xóm → bãi vật liệu → chợ | Bắt đầu với 100.000 Xu. Thu 16 gỗ thô và 8 đá, xẻ thành 16 gỗ đã xẻ. Mua vữa, đinh, ngói và một đèn lồng, ví còn 57.000 Xu. |
| Chợ → sân đình → nhà | Nhận giỏ quà của tiệm và giao được 4.000 Xu. Hoàn tất nhà gỗ mái thấp, lợp đủ ba phần mái, đặt đèn lồng ở ô đầu và thay áo dài Ngọc Trúc. |
| Cư dân | Chọc ghẹo Cô Hạnh làm điểm quan hệ xuống −1. Gặp lại thấy *Hơi khó chịu*. Xin lỗi đưa điểm lên +1. Hộp thoại giữa màn hình che hai nhân vật đúng lúc người chơi cần nhìn phản ứng. [Ảnh cuộc gặp](evidence/npc.jpg) |
| Quảng Ngãi → Cần Thơ → nhà | Atlas có 34 lựa chọn cấp tỉnh. Chọn Cần Thơ, Đồng bằng mở đúng cảnh *Xóm bờ nước* với lối gỗ, kênh và cầu. Nút Nhà đưa người chơi về căn nhà cũ ở Quảng Ngãi. [Ảnh Cần Thơ](evidence/can-tho.jpg) |
| Bưng mâm giao hữu | Một ghế đi hết sáu đoạn, còn nguyên năm món. |
| Đi chợ với 50.000 giao hữu | Một ghế vào Đội 1, mua đủ bốn món và giao được. Lượt thử còn 18.500 Xu trong giỏ. Ví nhân vật vẫn là 61.000 Xu. |
| Chúc Tết giao hữu | Nhập đủ hai từ khóa, nhận kết quả *1 phiếu*, lưu được kỷ niệm. Luật máy chủ tự cho điểm ở ván một người. |
| Bưng mâm góp 5.000 Xu | Mở sảnh được và ví giảm từ 61.000 xuống 56.000 Xu. Bấm bắt đầu thì game báo cần hai người. Sau khi khởi động lại, hủy ván trả ví về đúng 61.000 Xu. |

Nhật ký ghi số ghế, kết quả ván, mốc tiền và hành động đã thực hiện. Ba trò sòng trong roadmap sẽ là nội dung mới. [Nhật ký chơi solo](evidence/solo.json) · [Luật các trò đang có](../../../../web/rules.js)

## Khả năng đọc lại save

**Save của bản hiện tại.** Đã đóng Chrome và dừng tiến trình Node khi nhân vật ở trong nhà, đèn tắt, còn 56.000 Xu và đang có sảnh chờ. Mở tiến trình mới ở cùng địa chỉ, cùng file SQLite và cùng hồ sơ Chrome. Định danh người chơi và cả 15 nhóm dữ liệu đối chiếu trùng trước/sau, gồm vị trí, ngoại hình, kho, mái, đèn lồng, trạng thái đèn trong nhà, quan hệ +1 với Cô Hạnh, hai kỷ niệm và sảnh chờ. Hồ sơ trình duyệt trống đi vào màn *Bắt đầu chơi*. [Dữ liệu trước và sau](evidence/save-restart.json) · [Ảnh trong nhà sau khi hoàn Xu](evidence/save-restored.jpg)

**Save một lô đất kiểu cũ.** Workspace không có SQLite lịch sử đi kèm. Trên bản sao của xóm thử, dựng lại các trường nhà cũ ở cấp nhân vật mà hàm `normalizeLocation` hỗ trợ. Qua lối vào game bình thường, nhà giai đoạn 2 chuyển thành lô `51:plain`, giữ đèn lồng, quyền đóng cửa, 31.500 Xu và bảy gỗ. Đọc trực tiếp SQLite thấy revision tăng một và nhà đã nằm trong `plots`. Dừng rồi mở cả hai tiến trình lần hai cho cùng kết quả. Phép này xác nhận dạng dữ liệu được dựng lại, còn save lịch sử của người dùng và dịch vụ D1 thật chưa được thử. [Trường cũ và lô sau chuyển đổi](evidence/save-legacy.json) · [Bộ đọc tương thích](../../../../server/engine.js)

**Có một khoảng trễ khi ghi chuyển đổi.** Trong một mẫu độc lập, gọi API đọc sau lần hoạt động gần nhất 525 ms. API trả về nhà đúng giai đoạn 2 ở `51:plain`, còn bản trên đĩa vẫn ở cấu trúc cũ, revision vẫn bằng 0. Gọi lại ở 8.226 ms, SQLite có `plots` và revision tăng lên 1. T02 cần đánh dấu riêng khi ghi chuyển đổi hoặc chỉ rõ cơ chế ghi trì hoãn. [Hai lần đọc và hai lần kiểm tra SQLite](evidence/save-legacy-read.json)

Trình duyệt giữ khóa phiên và mã xóm trong localStorage theo origin. Phía máy chủ lưu trạng thái xóm bằng JSON trong SQLite, dùng `revision` để kiểm tra cập nhật đồng thời. Đây là hai ràng buộc cần giữ khi T02 bổ sung hành vi solo. [Luồng đọc/ghi máy chủ](../../../../server/worker.js) · [Cấu trúc bảng](../../../../drizzle/0000_neighborhoods.sql)

<a id="hieu-nang"></a>

## Cấu hình PC và thời gian khung hình

Máy tham chiếu T01 dùng Windows 11 10.0.26300, Core i7-11800H 8 nhân/16 luồng, khoảng 16 GiB RAM và Chrome 158.0.8127.108 headless. WebGL chạy qua ANGLE/D3D11 trên **Intel UHD Graphics**. Máy cũng có RTX 3050 Laptop. Vùng hiển thị thử là 1920 × 1080, DPR 1, lớp địa hình 1600 × 900, bốn NPC cùng một người chơi. Node 24.11.0 chạy bản build trên loopback. Thư mục bàn giao không chứa metadata Git, nên dùng SHA-256 của bundle đã thực thi để nhận diện bản. [Thông tin máy và bản build](evidence/runtime.json)

Đích của roadmap là 60 FPS với p95 tối đa 20 ms. Bảng lấy trung vị của ba lượt 10 giây cho mỗi điều kiện, tính trên khoảng cách giữa các nhịp của đồng hồ game. Cả 18 lượt đều ghi đồng thời nhịp trình duyệt, giữ nguyên camera, bốn NPC và chuỗi phím D/A. Các khoảng trễ dài vẫn được tính vào p95. [Mẫu từng khung WebGL](evidence/frame-webgl.json) · [Mẫu từng khung Canvas](evidence/frame-canvas.json)

| Cảnh ở 1080p | WebGL · nhịp/s | WebGL · p95 | Canvas · nhịp/s | Canvas · p95 |
|---|---:|---:|---:|---:|
| Xóm ven ruộng, ban ngày, trời quang | 48,7 | 55,6 ms | 119,7 | 20,7 ms |
| Chợ hoa, ban đêm, trời quang | 49,7 | 55,5 ms | 111,7 | 20,7 ms |
| Chợ hoa, ban đêm, mưa rào | **36,0** | **76,4 ms** | **48,9** | **55,7 ms** |

Chỉ đổi thời tiết ở cùng chợ ban đêm, p95 tăng **20,9 ms trên WebGL** và **35,0 ms trên Canvas**. Chợ mưa vượt ngưỡng 20 ms ở cả ba lượt trên mỗi bộ vẽ. Trong đợt thăm dò trước đó, đo riêng nhịp trình duyệt ở chợ mưa cho p95 trung vị 34,8 ms trên WebGL và 34,9 ms trên Canvas. Độ trễ tuyệt đối dao động giữa hai đợt. Cả hai đều xác định được một cảnh cần đo lại trước khi tăng mật độ người và đèn. Phép đối chứng chưa tách riêng chi phí hạt mưa, vũng nước, bóng và việc ghép lớp. [Dữ liệu đợt thăm dò](evidence/raf-initial.json)

Ở lần mở trang đầu tiên của đợt đo chính, sự kiện `window.load` đến sau 2,27 giây trên WebGL và 2,13 giây trên Canvas. Từ lúc tự động bấm **Đi quanh** đến lúc vào chợ và kết thúc chuyển cảnh mất lần lượt 1,49 và 1,22 giây, gồm cả thao tác chọn trong menu. Đây là thời gian đo trên localhost với Phaser tải từ CDN, mỗi chế độ một lần. Các clip được mã hóa ở 720p/25 FPS để xem bố cục và chuyển động. Số nhịp game trong bảng lấy trực tiếp từ trang đang chạy.

<a id="quyet-dinh"></a>

## Quyết định cho các task kế tiếp

| Hệ thống | Quyết định | Căn cứ và việc cần bảo toàn |
|---|---|---|
| Máy chủ, save và kinh tế | **Giữ** cơ chế xác nhận hành động, ví, nhà và cách tiếp tục cùng xóm. | T02 lấy các trạng thái trước/sau ở trên làm mẫu hồi quy, kể cả trường hợp đã trừ tiền để giữ ghế. |
| Dựng hình và camera | **Giữ** hai đường hiển thị và điều khiển đi bằng chuột/phím. **Sửa** ngân sách khung hình ngay từ cảnh cơ sở: WebGL vượt ngưỡng p95 20 ms ở cả ba cảnh, Canvas sát ngưỡng khi trời quang và vượt khi mưa. *(Hiệu chỉnh khi rà soát 07/12/2026. Bản trước ghi "khi có ánh đèn và mưa", chưa khớp bảng đo.)* | T05 đo lại có hiển thị, trên GPU tích hợp và GPU rời, ở đầu ra 60 Hz, rồi mới chọn bộ vẽ mặc định. T10/T34 đo thêm đèn và mưa trên cùng tuyến. Khi chặn riêng CDN Phaser, game vẫn đổi cảnh và nhân vật vẫn đi được bằng đồng hồ dự phòng. [Phép thử mất CDN](evidence/canvas-fallback.json) |
| Cảnh vật | **Thay** bộ hình ghép của tuyến sản xuất mẫu. | Ở xóm Quảng Ngãi, đường màu xám nối các tòa nhà qua nhiều khoảng cỏ trống. Ở chợ, hai xe hoa cùng dáng và cùng màu dù lặp ở hai bên sạp. Cần Thơ đã có vật liệu lối gỗ và cầu qua kênh để phát triển thành tuyến riêng. T03/T04 dùng đúng ba góc nhìn này khi duyệt dãy nhà, mặt đất và sinh hoạt địa phương. |
| Tỉ lệ và hoạt ảnh | **Giữ** thước mét dùng chung. **Thay** bộ hình và tư thế nhân vật cho bản 2.5D. | Mã hiện có đặt người lớn nữ cao 1,61 m, nam 1,70 m (`adultHeight`), cửa ngoài 2,12 m và khung hình nhân vật 128 × 196. Bộ vẽ dùng bốn hướng, 24 pha bước và bộ nhớ đệm. T03/T08 kiểm tra tám hướng ngay cạnh một cánh cửa và một sạp cùng mặt đất. [Thước đo thế giới](../../../../web/world-scale.js) · [Bộ vẽ nhân vật](../../../../web/walker-art.js) |
| NPC | **Giữ** quan hệ có trạng thái và lưu xuyên phiên. **Sửa** cách thể hiện. | Trong ảnh gặp Cô Hạnh, phần dễ đọc là dòng tâm trạng. T09/T19–T21 dùng cùng hai hành động chọc ghẹo rồi xin lỗi để duyệt nét mặt, cử chỉ và phản ứng khi gặp lại ở khoảng cách chơi thật. |
| Trò chơi solo | **Giữ** đường vào giao hữu của cả ba trò. **Bỏ** điều kiện chờ người thật trong thiết kế bàn có đối thủ máy. | T23 bảo toàn ván Đi chợ một ghế, thay điểm Chúc Tết tự động bằng lựa chọn có lý do của giám khảo NPC. T26 dùng trường hợp giữ ghế rồi hoàn 5.000 Xu để kiểm tra ví khi rời sòng. |
| Atlas, địa phương và xe | **Giữ** mã tỉnh và liên kết về lô nhà. **Bổ sung** danh mục cấp xã, đường đô thị và xe điều khiển. | Danh mục mã nguồn có 34 tỉnh/thành và 36 điểm tham quan. Lối đi thử hiện chọn tỉnh rồi chọn loại địa hình. T11 cần dữ liệu xã/phường có nguồn riêng. T14–T17 có thể lấy cảnh Cần Thơ này để so bề rộng cầu, làn đường và chỗ đỗ khi có xe. [Danh mục đang dùng](../../../../web/vietnam-catalog.js) |

**Phạm vi bằng chứng.** Đây là kết quả kiểm tra kỹ thuật và xem hình trong game trên một PC. Chơi thử lần đầu với người thật, chất lượng âm thanh, máy điện thoại, mật độ chợ của bản chính thức và thời lượng chơi dài thuộc các mốc sau. [Các bước chạy lại](do-lai.md) · [Phiếu task T01](../../tasks/T01-khao-sat-ban-hien-tai.md)
