# Xóm Tết Ơi! · Chuẩn mỹ thuật 2.5D

Từ vị trí chơi, người chơi cần phân biệt được lối đi ra chợ, sạp có thể ghé và người đang làm việc. Cảnh mẫu là một đoạn xóm bờ kênh ở Cần Thơ, từ hiên nhà quét vôi đến sạp cúc. Tỉ lệ được khóa trên một mặt cắt để T04 có thể dựng tuyến dài hơn bằng cùng hệ tọa độ.

![Nét gouache, tường vôi, hoa Tết và sắc nước ở xóm ven kênh](baselines/T03/evidence/huong-my-thuat.png)

## Nét vẽ và vật liệu

| Thành phần | Quy tắc |
|---|---|
| Nét và mảng | Vẽ gouache số theo mảng lớn. Mỗi mặt chính có màu nền, mảng nhận sáng và mảng khuất. Dùng nét nâu hoặc xanh đậm ở giao điểm cần đọc, khoảng 1–2 px ở 1080p. Làm mềm rìa cây xa và bờ bên kia. Giữ rõ mép bậc, tay nắm, đầu gối, bàn chân và điểm tiếp đất của bánh. |
| Hạt và độ chi tiết | Tường vôi có vết loang ở chân tường, gỗ có thớ theo kết cấu và ngói có nhịp từng hàng. Dồn chi tiết nhỏ ở nơi dừng chân như sạp, cửa và chậu hoa. Đường đi giữ mảng rộng. Làm rõ lề, khe thoát nước và điểm đổi vật liệu bằng độ sáng và hình dạng. |
| Bảng ngày | Tường vôi `#E4C98E`, ngói đất nung `#9F543C`, gỗ `#6B4834`, nước `#739B91`, vải lá ngọc `#476A54`, đỏ son `#A24333`, vàng hoa `#E3B449`. Dùng hai màu ấm cuối ở đèn lồng, hoa và đồ Tết có ý nghĩa. |
| Bảng đêm | Xanh trời `#172C42` trên các mặt khuất, vàng ấm `#FFD49D` tại bóng đèn. Thấy rõ lề, sạp và dáng người ở vùng sáng yếu. Mỗi vầng sáng có một nguồn trong cảnh và một lớp hiển thị có thể bật tắt. |
| Bối cảnh | Cần Thơ dùng hiên vôi thấp, sạp hoa, bờ kênh, lối cập xuồng và xe dựng sát hiên. T04 đối chiếu với ảnh của đoạn phố/bến cụ thể trước khi khóa hình dạng công trình. Mỗi tỉnh dùng chung cách vẽ bóng, nét và chất liệu nhưng có hồ sơ riêng về kiến trúc, nghề, mặt đường, cây và đồ Tết. |

Ảnh trên được tạo bằng ImageGen tích hợp để tham chiếu mảng màu, chất liệu và không khí. Góc máy sản xuất và các số đo lấy từ cảnh chuẩn bên dưới. [Prompt và nguồn ảnh](baselines/T03/nguon-my-thuat.md)

## Camera và mặt đất

- Dùng góc nhìn xiên với phép chiếu song song. Trục `x` đi ngang, `d` tăng về phía tiền cảnh và `z` là cao độ tính từ mặt đường. Không dùng điểm tụ cho các vật thể có thể tương tác. Cảnh xa có thể dịch nhẹ theo camera, mặt đường và nhân vật dùng cùng một phép chiếu.
- Ở khung PC **1920 × 1080**, camera gần khớp thước ngoài trời hiện có. **54 px/m** theo phương ngang và chiều đứng, **36,70 px/m** theo chiều sâu. Tỉ lệ chiều sâu xấp xỉ 0,68. Cảnh chuẩn dùng gốc pixel `(960, 690)` với phép chiếu `(960 + 54x, 690 + 36.703125d - 54z)`. Với góc nhìn rộng 0,84×, áp dụng một hệ số chung cho cảnh, bóng, vật thể, điểm tương tác và nhân vật. Hợp đồng dùng chung giữa các cảnh là hai tỉ lệ px/m và hệ số 0,84×. Gốc pixel thuộc riêng từng cảnh: cảnh chuẩn T03 dùng `y = 690`, tuyến T04 dùng `y = 696`. [Camera](../../web/camera.js) · [Thước thế giới](../../web/world-scale.js)
- Mặt đường ở `z=0`. Nền hiên cao 0,15 m. Đo lọt lòng cửa từ mặt bậc. Đo người từ đỉnh sọ đến đế giày. Đo bánh từ hai điểm chạm đường và kiểm tra yên, tay lái theo cùng cao độ. Các kích thước trên áp dụng cho vật mẫu, có thể mở rộng dải nhân vật và phương tiện khi đưa vào sản xuất.

| Mẫu | Kích thước đã chọn | Số đo hình chiếu 1080p |
|---|---|---:|
| Người lớn | Mẫu nam 1,70 m tại hiên. Giữ thêm mẫu nữ 1,61 m theo `adultHeight` của game cũ | 91,8 / 86,94 px |
| Trẻ em | Mẫu cao 1,22 m | 65,88 px |
| Cửa chính | Lọt lòng cao 2,12 m, rộng 0,96 m, bậc 0,15 m | 114,48 × 51,84 px, bậc 8,1 px |
| Sạp hoa | Rộng 3,55 m, mặt sạp 0,88 m, mép mái thấp 2,20 m | 191,70 px, 47,52 px và 118,80 px |
| Ghế thấp | Mặt ghế 0,43 m | 23,22 px |
| Xe đạp | Dài 1,76 m, bánh Ø 0,68 m, yên 0,91 m, tay lái 1,03 m | Dài 95,04 px, yên 49,14 px |
| Xe máy | Dài 1,92 m, bánh Ø 0,53 m, yên 0,76 m, tay lái 0,99 m | Dài 103,68 px, yên 41,04 px |

Trong cảnh đo, cửa, người lớn và trẻ em đặt cùng chiều sâu, cùng cao độ hiên. Mặt sạp và xe được đo từ mặt đường. [Cảnh chuẩn mở trong trình duyệt](baselines/T03/canh-chuan.html) · [Khung có thước](baselines/T03/evidence/ty-le.png) · [Tọa độ đã đọc từ cảnh](baselines/T03/evidence/kich-thuoc.json)

## Lớp cảnh, bóng và nguồn sáng

1. Vẽ xa theo thứ tự bờ đối diện, nước, nền đường. Sau đó ghép bóng đổ và vật thể có mặt tiếp đất. Mỗi đối tượng có một điểm đặt chân, bánh, chân cột hoặc mép đế để sắp lớp theo `d`. Khi vật có bề sâu lớn, tách phần trước và sau. Ở cầu, lan can trước che chân, lan can sau ở phía sau nhân vật.
2. Trong cảnh ngày, ánh sáng đến từ phía trên trái màn hình. Bóng tiếp xúc ngắn ngay dưới giày, bánh xe và chân sạp. Bóng đổ của vật cao kéo về dưới phải. Bóng biển hiệu đi cùng cột hoặc mặt treo. T10 đo thêm bóng khi mưa và khi đèn bật. [Khung lên đèn](baselines/T03/evidence/len-den.png)
3. Đèn, phản chiếu và âm thanh gắn với nguồn trong thế giới. Đèn hiên hắt lên cửa và bậc liền kề. Đèn sạp hắt lên mặt bàn và chậu hoa. Mưa có ba phần gồm hạt qua không khí, vệt chạm đất và gợn nước. Footstep đổi theo bề mặt ở nhịp đặt chân. Chế độ giảm chuyển động giữ trạng thái của nguồn và giảm biến động hạt, gợn và chớp sáng.

## Nhân vật, đồ vật và giao tài sản

- Duyệt bộ tám hướng theo bốn hướng chính và bốn hướng chéo. Dùng cùng chiều dài xương và đường gấu áo ở các hướng. T08 giao nhịp bắt đầu, bước đều, phanh, dừng và quay đầu. Bàn chân trụ khóa theo điểm trên đất trong pha chịu lực. Áo dài và nón theo thân bằng độ trễ nhỏ, chừa khoảng để đọc hai chân.
- Mỗi khung nhân vật ghi điểm đế chân, đỉnh sọ, bàn tay trái/phải và hông. Đồ vật ghi kích thước mét và điểm gắn theo hành động. Bậc cửa có mép mũi bậc. Chậu có hai điểm nắm. Xe có hai điểm chạm bánh, tâm trục, hai tay lái, yên và bàn đạp/gác chân. T08 và T16–T17 kiểm tra tư thế cầm, ngồi, điều khiển và xuống xe trong cảnh, gồm cả lần hủy giữa động tác.
- T09 duyệt dáng, mặt và lời thoại của NPC cùng lúc. Trạng thái bình thường, chào, khó chịu và làm lành cần đọc được qua hướng nhìn, tư thế và khoảng lùi. Thử ở đúng kích thước nhân vật ngoài đường, lấy cảnh Cô Hạnh của T01 làm mốc bố cục. [Ảnh T01](baselines/T01/evidence/npc.jpg)
- Nguồn vẽ theo lớp, nền alpha cho vật thể cắt rời và một bản xem trực tiếp ở 1080p. Ghi nguồn, ngày, kích thước mét, điểm gắn, mặt chặn đi lại và ảnh trong cảnh. Dải chiều cao nhân vật ở bảng là mốc kiểm tra. T06 chốt định dạng atlas, khoảng đệm và đóng gói trên nền Phaser hiện có.

## Cổng duyệt trước khi nhân rộng

| Người nhận | Điều cần nhìn thấy trong cảnh |
|---|---|
| T04 | Từ lối đi nhận ra cửa, bậc, sạp và bến. Người, xe và công trình giữ đúng thước ở cả màn chơi rộng lẫn gần. |
| T06–T09 | Kiểm tra tỉ lệ dưới sai số 2 px ở thước 1080p cho các cạnh đo đã khai báo. Duyệt ảnh và clip ở nhịp thường, từng khung tiếp xúc và lúc quay đầu. Kiểm tra NPC không bị hộp thoại che tại nhịp họ biểu lộ cảm xúc. |
| T10/T34 | Duyệt cùng một vị trí qua trời quang, lên đèn và mưa. Đo hiệu năng riêng với cảnh chợ đêm mưa ở T01. Giữ đủ tương phản ở bậc, lề và mục tiêu tương tác trong cả ba trạng thái. |

**Kết quả T03.** Có cảnh hiệu chuẩn độc lập chạy ở 1920 × 1080, khung thước, khung lên đèn và clip người đi trái/phải. Mô hình người trong clip dùng bước thử để đọc tỉ lệ và camera. Tiếp xúc tay, pha chân trụ, biểu cảm tám hướng, chuyển động xe, âm thanh và hiệu năng trong game cần nghiệm thu bằng bản tích hợp của các task tương ứng. [Clip hai chiều](baselines/T03/evidence/di-hai-chieu.mp4) · [Phiếu T03](tasks/T03-bo-chuan-my-thuat.md)

T04 áp dụng thước và bảng màu này vào tuyến Cần Thơ từ hiên nhà qua bãi xe, chợ hoa đến bến sông. [Hồ sơ tuyến](baselines/T04/bo-cuc-tuyen.md) · [Cảnh xem thử](baselines/T04/tuyen-can-tho.html)
