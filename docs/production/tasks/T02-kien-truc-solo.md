---
id: T02
model: GPT-6.2 Astra
effort: Max
depends_on: [T01]
milestone: A
status: completed
date: 2026-12-07
---

# T02 · Kiến trúc solo, quyền quyết định của máy chủ và tương thích save

**Đầu ra.** Một thiết kế dùng chung cho xóm một người trên PC và trên Workers. Hồ sơ xác định nơi xử lý từng hành động, cách ghế NPC tham gia một ván, cách phục hồi tiến độ và cách chuyển lô đất cũ an toàn khi có hai yêu cầu cùng lúc. [Quyết định kiến trúc](../architecture/T02-kien-truc-solo.md)

**Trạng thái bàn giao.** Thiết kế và bản đối chứng giữ nguyên. Bản sửa chuyển lô cũ đã vào `server/engine.js`. `npm test` trên adapter SQLite chạy 13 ca, gồm giá trị trả về của `normalizeLocation`, `singleLegacy`, `mixedLegacy`, ghi đồng thời và hoàn Xu một lần. Hai ca `singleLegacy` và `mixedLegacy` chạy lại trên D1 local bằng Miniflare 4.20260630.0, workerd 1.20260630.1, ngày tương thích 2026-06-01, với bundle `dist/server/index.js`. Cả hai môi trường ghi `plots['51:plain']`, revision tăng 1 rồi tăng 0, người chơi mới không đổi. [Kết quả T02-F1](../baselines/T02/kiem-chung-f1.json). Bundle mới không thay mốc hình ảnh T01 vì hai file giao diện vẫn lệch phiếu (T02-F3). [Bản đo hai build lúc bàn giao thiết kế](../baselines/T02/kiem-chung.json)

## Đầu vào và các bước đã làm

1. Đọc đường đi của yêu cầu từ trình duyệt qua Worker đến luật game và bảng `neighborhoods`. Dùng ảnh chụp trạng thái 15 nhóm của T01 làm chuẩn đối chiếu khi khởi động lại. [Save chuẩn T01](../baselines/T01/evidence/save-restart.json)
2. Build bản sao từ đúng nguồn và xác nhận bundle trùng bản T01. Chạy các luồng solo, hai thành viên, ghi đồng thời, hoàn Xu và phục hồi qua API trên hai kho cục bộ. [Kết quả gốc của T01](../baselines/T01/README.md)
3. Trên bản sao thứ hai, cho `normalizeLocation` trả `false` ngay khi người đã có `plots`, trả `true` sau khi chuyển xong lô cũ. Trong vòng lặp của `advance`, thay lời gọi đơn bằng `if(normalizeLocation(p))changed=true;`. Build lại rồi chạy cùng các ca. Dùng Chrome đi từ màn tiếp đón đến dọn đất, giữ ghế, tải lại trang và hủy ván trên cả hai môi trường.

## Tiêu chí nghiệm thu

| Tiêu chí | Kết quả |
|---|---|
| Chỉ ra ai quyết định vị trí, ví, quan hệ, tiền góp, thời hạn và kết quả ngẫu nhiên | Đã ghi rõ quyền trình duyệt, máy chủ và các bước lưu cho từng nhóm. Có quy ước cho NPC và thông tin kín của bàn mới. |
| Một tài khoản đủ chơi cả ba ván giao hữu, xóm vẫn nhận được người bạn thứ hai | Đã chạy từng trò đến `result` bằng một ghế. Ca hai tài khoản xác nhận vào lại đúng thành viên và bắt đầu được ván góp Xu. |
| Hai môi trường đọc lại đúng tiến độ T01 và cùng bảo toàn số dư | Khớp 15 nhóm sau khi khởi động lại. Gửi hai yêu cầu hủy cùng mã cho một khoản giữ ghế 5.000 Xu chỉ hoàn một lần. |
| Chuyển được cả xóm có dữ liệu cũ lẫn mới | Trên bản đối chứng, hai người còn dữ liệu cũ được chuyển trong cùng lần tăng revision, người có nhà ở Quảng Ngãi và Cần Thơ giữ nguyên toàn bộ dữ liệu. |
| Phân biệt kết quả của mã hiện tại với phương án đã thử | File kết quả ghi `baseline`, `candidate`, loại kho, phiên bản runtime và SHA-256. D1 được kiểm tra bằng Miniflare/workerd trên máy phát triển. |

## Lặp lại ca quyết định

- **Dữ liệu.** Dùng xóm thử mới, có 31.500 Xu, bảy gỗ, nhà giai đoạn 2, đèn lồng ô đầu và đóng cửa. Trên bản sao dữ liệu, đặt các trường nhà trực tiếp trên nhân vật theo hướng dẫn T01, bỏ `plots` và đặt `lastSeen` bằng thời điểm hiện tại. [Cách dựng dữ liệu cũ](../baselines/T01/do-lai.md)
- **Node.** Chạy `npm.cmd run build`, trỏ `TET_DB` vào SQLite thử và khởi động `local.mjs` trên loopback. Gọi song song hai yêu cầu đọc trạng thái hợp lệ của cùng nhân vật trong vòng tám giây đầu. Đọc hàng `neighborhoods` sau khi cả hai phản hồi xong rồi gọi lại lần thứ ba khi chưa đến hạn cập nhật.
- **D1 local.** Dùng cùng bundle `dist/server/index.js` với `modules: true`, binding `d1Databases.DB` dành riêng cho thử nghiệm và thư mục `d1Persist` riêng. Tạo bảng từ SQL của dự án. Chạy lại trình tự trên và đọc hàng bằng `getD1Database('DB')`. Bộ thử dùng Miniflare 4.20260630.0, workerd 1.20260630.1 và ngày tương thích 2026-06-01. [Cách mở D1 trong Miniflare](https://developers.cloudflare.com/workers/testing/miniflare/storage/d1/)
- **Đối chiếu.** Cả hai build đều trả nhà đúng giai đoạn 2. Bản chính có revision tăng 0 ở hai yêu cầu đầu. Trên bản đối chứng, dòng đã lưu có `plots['51:plain']`, revision tăng 1 và lần đọc thứ ba tăng 0. Thử thêm một xóm gồm hai người dùng cấu trúc cũ và một người dùng cấu trúc mới để kiểm tra đủ mọi thành viên.

T19–T23 dùng quyết định về quan hệ, sự kiện và vai trò cư dân. T26 dùng hợp đồng giữ ghế, hoàn Xu và khôi phục ván. T35 có thể dùng lại cùng mẫu T01 khi kiểm tra các lần nâng cấp save sau này.

<a id="viec-con-mo"></a>

## Việc còn mở sau rà soát ngày 07/12/2026

T02-F1 và T02-F2 đã xong ngày 07/12/2026. `normalizeLocation` trả `false` khi đã có `plots` và `true` sau khi chuyển lô cũ; `advance` gán `changed`. SQLite và D1 local đều tăng revision 1 rồi 0. Kiểm thử nằm ở [test/save-migration.test.js](../../../test/save-migration.test.js). Mốc save là bundle `b80c811c…`.

| Mã | Việc | Căn cứ | Đề xuất |
|---|---|---|---|
| T02-F3 | Bundle save `b80c811c…` khác mốc T01 vì bản sửa save và vì `web/district-art.js`, `web/play-screen.css` được sửa ngoài phiếu. Không dùng bundle này làm mốc hình ảnh hoặc hiệu năng. | [Hiệu chỉnh T01](T01-khao-sat-ban-hien-tai.md#hieu-chinh) · [kiem-chung-f1.json](../baselines/T02/kiem-chung-f1.json) | Ghi hai file giao diện vào một phiếu, hoặc hoàn nguyên chúng, trước khi so sánh hình với T01. |

[Danh mục task và việc còn mở](../00-danh-muc-task.md)
