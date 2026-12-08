---
id: T03
model: GPT-6.2 Astra
effort: Max
depends_on: [T01]
milestone: A
status: completed
date: 2026-12-07
---

# T03 · Bộ chuẩn mỹ thuật 2.5D và cảnh tỉ lệ

**Mục tiêu.** Khi đến xóm ven kênh, người chơi đọc được mặt đường, cửa, sạp và cư dân ngay ở góc nhìn chơi. Họ có thể ước lượng được mình đứng gần vật nào và đi được qua đâu. T03 dùng mốc 1080p của T01 và camera của dự án để giữ cùng một thước đo. [Mốc T01](../baselines/T01/README.md)

| Đầu ra | Nội dung |
|---|---|
| [Bộ chuẩn mỹ thuật](../01-art-direction.md) | Nét gouache, chất liệu, bảng ngày/đêm, hệ chiếu, thứ tự che khuất, điểm tiếp xúc và tiêu chí duyệt chuyển động. |
| [Cảnh chuẩn dùng offline](../baselines/T03/canh-chuan.html) | Mở bằng trình duyệt, dùng A/D để đi, F để xem thước, nút Lên đèn để đổi ánh sáng. Cùng khung hình có cửa, bậc, người lớn, trẻ em, sạp, ghế, xe đạp và xe máy. |
| [Ảnh có thước](../baselines/T03/evidence/ty-le.png) · [Ảnh lên đèn](../baselines/T03/evidence/len-den.png) · [Clip](../baselines/T03/evidence/di-hai-chieu.mp4) | Cảnh xuất ở đúng khung chuẩn, clip ghi qua thao tác bàn phím và đổi ánh sáng. |
| [Nguồn mỹ thuật](../baselines/T03/nguon-my-thuat.md) · [Kích thước từ cảnh](../baselines/T03/evidence/kich-thuoc.json) | Lưu prompt, mã băm ảnh và tọa độ hiển thị để T04, T06–T10 dùng lại. |

## Nghiệm thu

- Mẫu cửa và hai người tham chiếu cùng nằm trên một cao độ hiên, cùng mặt cắt theo chiều sâu. Điểm tiếp đất của bốn bánh hiển thị khi bật thước. Đã mở cảnh ngày và đêm trong Chrome ở vùng vẽ 1920 × 1080. Đọc pixel trên ảnh xuất cho thấy sai số đầu mút lớn nhất của bảy thanh thước là 1,38 px. Kiểm tra cấu trúc của hpn-game-studio đạt cho hợp đồng 2D đã khai báo, gồm hai nhân vật và một phòng. *(Hiệu chỉnh khi rà soát 07/12/2026: bản trước ghi thêm "hai nguồn sáng khai báo", nhưng tệp kết quả không liệt kê nguồn sáng. Vị trí đèn hiện chỉ được kiểm bằng mắt trên ảnh lên đèn.)* [Kết quả kiểm tra](../baselines/T03/evidence/kich-thuoc.json)
- Khi giữ D rồi A, nhân vật đổi chiều và dừng được khi nhả phím. Clip làm mốc nhìn kích thước và bố cục. T08 dùng thước này để duyệt chuyển động sản xuất và điểm tiếp xúc thật.
- Ảnh gouache là chuẩn tham chiếu chất liệu. T04 lấy bố cục từ cảnh chuẩn, đối chiếu ảnh địa phương để dựng tuyến Cần Thơ. Các quyết định hình ảnh là bản đề xuất đã qua kiểm tra kỹ thuật trên cảnh T03. Trạng thái duyệt người chơi sẽ được ghi ở T32.

## Hiệu chỉnh sau rà soát ngày 07/12/2026

- Bảng kích thước trong bộ chuẩn ghi sai vai trò của mốc 1,61 m. Trong `web/world-scale.js`, `adultHeight` cho nam 1,70 m và nữ 1,61 m. Bộ chuẩn đã sửa thành "mẫu nam / mẫu nữ". [Thước thế giới](../../../web/world-scale.js#L18)
- Bộ chuẩn nay ghi rõ gốc pixel thuộc từng cảnh (T03 `y = 690`, T04 `y = 696`). Tỉ lệ 54 và 36,703125 px/m cùng hệ số 0,84× mới là hợp đồng dùng chung.
- Clip T03 chỉ có hướng trái/phải. Tám hướng, chân trụ và tiếp xúc tay vẫn là điều kiện của T08, chưa phải kết quả của T03.
