# T04 · Bố cục và ánh sáng tuyến Cần Thơ

**Cảnh chơi là một chiều giáp Tết ở Ninh Kiều.** Người chơi nhìn thấy xe ở hiên, dắt ra phố, gửi trước chỗ sang đường rồi đi bộ qua hàng hoa. Nhà lồng có tháp đồng hồ xác nhận người chơi đã đến đúng chợ. Từ sạp cúc, nhìn theo lan can đến chỗ lan can mở ra dốc gỗ của bến. Khi quay về, cùng những vật mốc đó dẫn ngược qua bãi xe, ngã rẽ và hiên nhà. [Mở cảnh và đi thử](tuyen-can-tho.html) · [Nguồn địa phương](nguon.md)

## Sơ đồ lối đi

![Sơ đồ trong cảnh, với tuyến đi từ hiên bên trái qua bãi xe, vạch sang đường và sạp cúc đến bến bên phải](evidence/07-so-do.jpg)

Toàn cảnh dài **112 m theo trục ngang**, với bờ sông ở phía trên màn hình. Đây là một bố cục nén lấy cảm hứng từ phố Hai Bà Trưng, nhà lồng chợ cổ và bến Ninh Kiều. Hiên nhà, vị trí đỗ, vạch sang và bến gỗ dùng kích thước thiết kế cho game. Tháp đồng hồ, ba khối mặt chính và màu hai loại ngói lấy dấu hiệu từ nhà lồng thật. [Ảnh nhà lồng và tuyến phố](nguon.md)

| Mốc | Người chơi nhận ra bằng gì | Cách đi và đứng lại |
|---|---|---|
| **Hiên nhà** tại `(10,15; −0,78)` | Nhà một tầng nằm giữa dãy nhà phố hai tầng. Cửa gỗ xanh, hai câu đối, đèn đỏ và một bậc vôi sáng tạo thành một nhóm. | Có đoạn nối dốc từ hiên cao 0,15 m xuống đường. Xe cạnh hiên nhìn và với tới được từ lối đi. Lúc về kết thúc chuyến đi ngay trước cửa. |
| **Bãi gửi xe** tại `(34,70; −0,64)` | Ô gửi xe thụt khỏi lòng đường, vạch ô vàng, giá chữ U và biển **P · GỬI XE** treo dưới đèn đường. | Khung đỗ rộng theo `x` là 12,85 m và sâu 2,57 m. Chừa hành lang vào và ra cùng miệng bãi. Xe đặt lại đúng ô sau khi gửi, lấy lại ở cùng vị trí khi đi về. |
| **Lối sang chợ** giữa `x=45,10` và `50,65` | Vạch sáng cắt ngang nền đường xám. Mép bậc vàng và trụ thấp đánh dấu chỗ chuyển từ đường có xe sang lối bộ hành. Biển **CHỢ HOA →** chỉ chiều đi tiếp. | Từ bãi trở lại lòng đường rồi rẽ lên vạch. Vùng sang rộng 5,55 m theo `x`, nối đường và lối bộ hành. Người dắt xe gửi trước khi qua. |
| **Sạp cúc** tại `(62,25; −3,25)` | Mặt sạp ấm nằm dưới mái vải đỏ đất. Tháp đồng hồ và hai mái bên nằm phía sau hàng hoa. Chậu cúc ở sát mép sạp. | Chừa dải lưu thông tối thiểu 2 m phía trước sạp. Tương tác ở phía phố của quầy. Tầm đứng trong mẫu là 1,21 m quanh điểm nhận. Đứng ở lối xa vẫn thấy mái và mục tiêu. |
| **Bến sông** tại `(96,40; −8,10)` | Một khoảng mở duy nhất ở đoạn lan can, vệt sáng trên mép dốc gỗ, thuyền mui sát phía phải và hai đèn ở đầu dốc, cuối sàn. | Rẽ về phía sông từ lối bộ hành. Dốc ngang 6,30 m, sâu 2,21 m theo hình hộp khai báo, hạ 0,24 m từ kè xuống sàn. Mép ngoài và hai cạnh sang nước là ranh đi bộ. Đi lên đúng dốc lúc về. |

Cặp số trong bảng là `(x; d)` theo mét, lấy từ hình học mà bản xem thử dùng cho cả vẽ và kiểm tra đường đi. Nhà lồng đứng sau mép lối bộ hành. T04 dùng mặt đứng làm mốc định hướng. Các sạp trước nhà lồng đảm nhiệm tương tác chợ trong cảnh mẫu. [Kích thước và vùng đi](bo-cuc.js)

## Mặt đất, camera và thứ tự vẽ

- Giữ **54 px/m** theo chiều ngang và chiều đứng ở góc gần 1080p, **36,703125 px/m** theo chiều sâu từ T03. Hình chiếu dùng `(54x, 696 + 36.703125d − 54z)` trước khi camera dịch. Ở góc rộng, dùng **0,84×** cho cả chiều cao, đường đi, bóng và điểm tiếp xúc. Camera bám ngang và dịch dọc tối đa 145 px khi xuống dốc để thấy sàn. [Thước mẫu T03](../../01-art-direction.md) · [Camera của cảnh](di-tuyen.js)
- Rải kết cấu ở phần đường ít chi tiết. Lòng phố là một dải xám 4,50 m. Giữa phố và lối bộ hành giữ mép rõ ở mọi đoạn, chừa khe mở tại vạch sang. Lối ven kè rộng 5,17 m trước khi trừ vật thể. Các sạp có dấu chân cột và vùng giới hạn riêng. Khóa chân nhân vật vào mặt dốc ở vị trí đang đứng.
- Bờ xa chạy thị sai theo camera. Bờ gần, thuyền neo và vật thể trong lối đi giữ tọa độ thật trong cảnh. Bóng xuống phải. Thứ tự từ sau ra trước là bờ xa, nước, thuyền, mặt kè và dốc, lan can sau/các cạnh, nhà lồng và đạo cụ, nhân vật và xe theo `d`, rồi lớp đèn. Tách mái và phần tiền cảnh của vật sâu khi đưa vào runtime để chân và mặt NPC còn thấy được tại điểm dừng.
- Camera cùng một gốc ở hai chiều. Khi thu rộng, người quan sát thấy thêm một mốc kế tiếp. Vẽ biển tại ngã rẽ và khoảng mở, chừa khỏi tháp, cửa, đầu NPC và mặt quầy trong khung mặc định. Lối ra bến dùng dốc nối mặt đường với sàn. Dòng hướng dẫn tương tác nằm dưới điểm hành động.

## Phân bố ánh sáng chiều và đêm

| Vùng | Chiều | Khi lên đèn |
|---|---|---|
| Hiên và phố | Tường vôi, bóng dưới mái và bậc sáng nhìn tách nhau. Dải đường xám chỉ hướng dắt xe. | Đèn hiên đỏ là mốc quay về. Dùng một vệt chân tường và mép bậc còn sáng để nhận biết nền cao. |
| Bãi và vạch qua đường | Nền bãi ấm hơn mặt đường. Kẻ ô trong túi đỗ và vạch trắng ở ngã sang. | Đèn bãi tách giá xe khỏi nền. Đèn ngã sang hắt sáng xuống đầu vạch. Mặt chữ phản sáng ở biển gửi xe, chợ và bến giữ khả năng đọc trong bóng. |
| Chợ hoa | Mặt quầy nằm trên mảng gạch ấm, mái đỏ đất và cúc vàng. Các sạp bên cạnh dùng tán xanh trầm. | Đèn sạp chính đặt theo tay người bán và chậu. Hai nguồn nhỏ hai bên mặt nhà lồng giữ thấy được trụ và mảng mái. Sàn phía trước chừa khoảng tương phản với gấu áo người chơi. |
| Lối kè và bến | Từ ghế ven bờ nhìn thấy mặt lan can ngắt, thớ gỗ của dốc và sàn được hạ xuống. | Đèn đầu dốc chiếu vào đường viền kè. Đèn cọc cuối bến chiếu sàn ở phía tìm người nhận. Phản sáng trên nước bám vị trí cọc, nằm ngoài ranh đi. |

Bản xem thử có hai trạng thái để so ở cùng vị trí. Vị trí nguồn đèn nằm trong dữ liệu cảnh. Đèn chiếu sạp và nhà lồng dùng quầng cục bộ. Đèn đường thêm vùng hắt trên mặt đất. T10 dùng cùng các điểm đứng khi dựng mưa, phản chiếu và âm thanh thật. [Giáp chiều ở sạp cúc](evidence/03-cho-hoa-chieu.jpg) · [Cùng sạp khi lên đèn](evidence/04-cho-hoa-dem.jpg)

Hai ảnh vừa dẫn thuộc byte nghiệm thu 07/12. Cùng sạp trên nguồn 08/12: [chiều](evidence/09-cho-hoa-chieu-2026-12-08.jpg) · [đêm](evidence/10-cho-hoa-dem-2026-12-08.jpg). Cùng sàn bến: [chiều](evidence/11-ben-chieu-2026-12-08.jpg) · [đêm](evidence/12-ben-dem-2026-12-08.jpg).

## Hành động tại các mốc

| Hành động | Điểm tiếp xúc cần bảo toàn khi dựng bản chơi |
|---|---|
| Dắt và gửi xe | Giữ chiều dài 1,76 m, bánh Ø 0,68 m và tay lái ở cao độ 1,03 m từ T03. T16 tính tư thế tay và hai vệt bánh theo nhân vật. Chốt gửi tại một ô trước vạch, đi bộ qua lối mở. |
| Qua đường | Đường nối hai khối có thể đi. Bộ điều khiển xác định đường theo mép và vạch kẻ. Rời dải vạch, điểm đứng phía chợ cần đủ khoảng cho người đi bộ quay lại. |
| Nhận chậu cúc | Đặt mặt sạp ở 0,88 m. Chậu cần có hai điểm nắm ở thân, không đưa tay vào tán hoa. Nhân vật đứng trước quầy, người bán có khoảng trống phía cạnh hoặc sau quầy. T08 chốt lúc chuyển vật sở hữu tại nhịp chạm. |
| Giao hoa ở bến | Giữ người chơi và người nhận trên cùng sàn. Đứng trên dốc vẫn thấy người nhận. Tạo một điểm trao trên sàn tránh cạnh nước. Đường trở lại lên dốc để ra chợ giữ cùng điểm nối. |
| Về hiên | Đèn hiên dẫn đường tới bậc, hai mép bậc và tay nắm đọc được ở góc gần. Cảnh xem thử kết thúc ngoài hiên. Bản nhà có cửa động cần triển khai khung, bản lề và mặt trong bằng hợp đồng cảnh T03. |

## Cách đi lại trong bản xem thử

1. Mở cảnh trong Chrome. Đi sang phải bằng **D** tới xe rồi nhấn **F**. Xuống lòng đường bằng **S**, đi tiếp sang phải. Rẽ lên bằng **W** ở ô có biển **P · GỬI XE**, nhấn **F** cạnh giá. Đi bộ thẳng qua phố là một đường thử khác.
2. Từ bãi quay xuống đường, đi sang phải đến vạch trắng. Lên vạch bằng **W**, rẽ phải dọc mép sông rồi áp vào **SẠP CÚC**. Dừng ở trước sạp để so **Lên đèn** và **Nhìn rộng**. Nhấn **F** khi hiện **Nhận chậu cúc**.
3. Đi tiếp sang phải đến biển **XUỐNG BẾN** và rẽ lên theo dốc. Trao chậu ở sàn gỗ rồi đi ngược lại. Dùng **Sơ đồ** để xem vị trí, đóng sơ đồ và tiếp tục đi. Lấy xe ở giá nếu đã gửi. Kết thúc lượt bằng **F** trước hiên nhà.

[Cảnh điều khiển bằng bàn phím](tuyen-can-tho.html) · [Clip lượt dắt xe](evidence/tuyen-di-va-ve.mp4)

## Ảnh nháp

[review/](review/) giữ bảy ảnh `01`–`07` lúc rà soát. Đây là ảnh nháp, không phải bằng chứng nghiệm thu, và không dùng để kết luận đã thấy thuyền hay đã đứng trên sàn bến. `07-ben.jpg` mang nhãn chỗ **Phố ven sông** ở vạch sang, không phải bến.

## Bàn giao sang bản chơi

- **T07** làm lại nhà phố, giá, mái sạp và chậu thành từng lớp có thể dùng ở những góc nhìn đã đo. Giữ dáng tháp, nền bậc và màu tương phản của ngã rẽ. Mặt đứng nhà lồng hiện là bản minh họa góc phố và cần tách các phần sử dụng được nếu sau này cho vào bên trong.
- **T08–T10** dùng ba lần dừng tại hiên, sạp và bến để duyệt khoảng cách tay, mặt sàn và biểu cảm cùng ánh sáng. Giữ sàn bến và người ở cùng cao độ. Bóng đổ, đèn và phản sáng thay đổi theo trạng thái thời tiết đã duyệt.
- **T14–T16** dùng các vùng và điểm đứng trong `bo-cuc.js` làm đầu vào chuyển sang Phaser. Giữ mã tỉnh `92` cho địa điểm Cần Thơ và remap vị trí cảnh khi tích hợp theo hợp đồng lưu T02. Đổi bước đi thử thành điều khiển và giới hạn xe của T16. Luồng chậu hoa và hội thoại nhận/giao tiếp tục lấy trạng thái từ máy chủ theo T02.
- **T32** đo khả năng tự tìm đường của người mới từ hiên, nhận biết vì sao phải gửi xe, tìm dốc xuống bến rồi tìm lại xe. Ghi khi họ cần mở sơ đồ hoặc đi nhầm ở một mốc. Kiểm tra một lượt chiều và một lượt đêm ở cả góc gần lẫn góc rộng.

Cảnh T04 thực thi tuyến tham chiếu cục bộ với xe dắt theo, chậu và điểm giao để kiểm tra địa hình, cột mốc và ánh sáng. Tư thế trao vật, cư dân hoạt động theo lịch, âm thanh, vật lý xe, cơ sở dữ liệu và FPS của bản Phaser thuộc lần kiểm tra tích hợp. [Phiếu T04](../../tasks/T04-bo-cuc-tuyen-can-tho.md)
