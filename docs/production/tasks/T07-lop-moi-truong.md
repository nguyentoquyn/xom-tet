---
id: T07
model: GPT-6.2 Astra
effort: Max
depends_on: [T04, T06]
milestone: A
status: in_progress
date: 2026-12-08
---

# T07 · Lớp môi trường trên tuyến Cần Thơ

Tách nhà phố, giá xe, mái sạp và chậu từ lệnh vẽ đang có trong `docs/production/baselines/T04/ve-canh.js`. Mét và điểm đặt giữ nguyên. Bảng số: [lop.md](../baselines/T07/lop.md).

## Đã tách

| Lớp | Hàm | Cách gọi |
|---|---|---|
| Nhà phố | `house(x, d, w, floors, wall, roofColor, h, home)` | Năm căn trong `stageProps`. Nhà ở hiên truyền `home = true`, cao 2,96 m. Nhà hai tầng cao 4,65 m. |
| Giá xe | `rack(x, d, postH, postW, reach, railZ, legZ, postColor, railColor)` | Ba khoang xanh tại x 33,35 và ba khoang gỗ từ x 37,58. |
| Mái sạp | `canopyStall(stall)` gọi `clothAwning` | Mỗi sạp trong `layout.stalls`. Mái: lưng 2,56 m, mép 2,20 m, bụng võng 2,02 m. |
| Chậu | `pot`, gọi từ `flower` | Miệng 20/54 m, thân 14/54 m. |

`person` không đổi. `bo-cuc.js`, `di-tuyen.js` và `tuyen-can-tho.html` giữ hash đã đóng ngày 08/12/2026. `ve-canh.js` sau lần tách là `4e4d702a75b66f52333ac61db580249cd56809a63c02121cffe6e0bda3b4be71`. `node --check` của file này thoát 0. Đã chụp chiều, góc gần, sau lần tách: [sạp](../baselines/T07/evidence/sap-sau-tach.jpg) (nhãn Chợ hoa, nút Nhận chậu cúc) và [bến](../baselines/T07/evidence/ben-sau-tach.jpg) (thuyền, nút Giao chậu cúc). Byte trước lần tách không còn trong cây, nên không có lớp nào được ghi là đổi.

Mặt đứng nhà lồng vẫn là ảnh minh họa vẽ bằng `drawImage`, chưa phải nội thất. T08, T09, T10 và T14 chưa làm trong phiếu này.

## Chưa làm

- Đối chiếu pixel dừng ở đây: trên đĩa chỉ còn `ve-canh.js` 32.152 byte, hash `4e4d702a75b66f52333ac61db580249cd56809a63c02121cffe6e0bda3b4be71`. Không có bản `82edd84d…` (31.524 byte) hay `fc35a118…` (24.679 byte), không có git. Không bịa lớp nào đổi. `bo-cuc.js` vẫn `add8ceec…` 4.648 byte, `di-tuyen.js` vẫn `3b86eded…` 8.291 byte, `tuyen-can-tho.html` vẫn `dc421ba1…` 6.133 byte. Ba file đó không sửa. Lớp không đưa sang 34 tỉnh và không đè xóm ven ruộng.
- Chưa đưa các lớp này vào game Phaser.
- Chưa nhân lớp sang 34 tỉnh.

## Đã khép

Đối chiếu pixel dừng vĩnh viễn. Trên đĩa không có byte `82edd84d…` và `fc35a118…`, không có git. Bốn lớp đã tách nằm trong `ve-canh.js`. Không đưa lớp đó vào Phaser, không nhân sang 34 tỉnh, không đè xóm ven ruộng.
