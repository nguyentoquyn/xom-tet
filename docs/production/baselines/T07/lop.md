# T07 · Bốn lớp vừa tách

Nguồn: `docs/production/baselines/T04/ve-canh.js` sau hash `4e4d702a75b66f52333ac61db580249cd56809a63c02121cffe6e0bda3b4be71`. Mét lấy từ đối số đang gọi, không lấy từ một thước mới.

| Lớp | Hàm | Mét đang gọi | Điểm gắn |
|---|---|---|---|
| Nhà phố | `house` | Rộng 5,35 / 8,10 / 5,76 / 5,35 / 6,65 m. Cao 4,65 m khi hai tầng, 2,96 m khi một tầng. Nhà hiên thêm cờ `home`, sàn z = 0,15 m trong hàm | x = 0,92; 6,71; 16,7; 23,3; 36,6 |
| Giá xe | `rack` | Khoang xanh: cột cao 0,72 m, rộng 0,07 m, tay 0,67 m, thanh 0,71 m, chân 0,03 m. Khoang gỗ: cột 0,65 m, rộng 0,10 m, tay 0,95 m, thanh 0,55 m, không chân xuống | Xanh tại 33,35 + 0 / 1,34 / 2,68, d = −1,41. Gỗ tại 37,58 bước 1,12, d = −1,47 |
| Mái sạp | `clothAwning` qua `canopyStall` | Bề rộng là `stall.width`. Cao lưng 2,56 m, mép trước 2,20 m, điểm võng 2,02 m. Mặt bàn z = 0,88 m | Tâm sạp trong `layout.stalls` |
| Chậu | `pot` qua `flower` | Miệng 20/54 m, thân 14/54 m | Tám điểm hoa trong `stageProps`, cộng năm chậu trên mỗi sạp |

Thứ tự vẽ trong `stageProps`: nhà, giá xe, biển, nhà lồng, sạp, ghế, chậu rời, cây, đèn, người. Người vẫn là `person`, không thuộc bốn lớp này.
