# T07 · Kiểm hình sau lần tách

Mở `docs/production/baselines/T04/tuyen-can-tho.html` bằng file cục bộ. `ve-canh.js` vẫn là `4e4d702a75b66f52333ac61db580249cd56809a63c02121cffe6e0bda3b4be71`. Chiều, góc gần, không bấm **Lên đèn** hay **Nhìn rộng**. Đi bằng bàn phím: dắt xe, gửi xe, đứng trước sạp, nhận chậu, rồi đứng trên sàn bến. Trang không báo lỗi.

## Sạp

[evidence/sap-sau-tach.jpg](evidence/sap-sau-tach.jpg)

Nhãn **Chợ hoa**. Nút **Nhận chậu cúc**. Dòng việc: Ghé chợ hoa bên bến.

Thấy ba mái sạp, mái giữa đỏ, chậu trên mặt quầy và chậu dưới đất, người bán, biển **NHÀ LỒNG**. Nhà lồng vẫn là ảnh minh họa. Người đứng che một phần chữ trên mái giữa. Không thấy nhà phố, không thấy giá xe, không thấy thuyền trong khung này.

## Bến

[evidence/ben-sau-tach.jpg](evidence/ben-sau-tach.jpg)

Nhãn **Bến sông**. Nút **Giao chậu cúc**. Dòng việc: Mang chậu cúc ra bến.

Thấy thuyền mui bên phải sàn, người nhận trên sàn gỗ, và một phần sạp cùng chậu ở mép trái. Không thấy nhà phố và không thấy giá xe trong khung này.

## Những gì nhìn thấy

| Cần thấy | Kết quả |
|---|---|
| Nhà | Nhà lồng còn hiện sau sạp. Nhà phố không nằm trong hai khung, không ghi là mất. |
| Giá xe hoặc sạp | Thấy sạp. Giá xe không nằm trong hai khung, không ghi là mất. |
| Chậu | Thấy ở sạp và ở mép bến. |
| Thuyền | Thấy ở bến. |

Không có lớp nào trong hai khung bị mất. Byte `ve-canh.js` trước lần tách không còn trong cây (không có `82edd84d…` hay `fc35a118…`, không có git), nên không ghi lớp nào đổi so với bản đó. Hash sau tách vẫn `4e4d702a…`. `bo-cuc.js`, `di-tuyen.js` và `tuyen-can-tho.html` giữ hash đã đóng. Không vẽ lại.
