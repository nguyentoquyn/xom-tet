# T02 · Kiến trúc chơi một người và lưu tiến độ

**Quyết định ngày 07/12/2026.** Một xóm có một thành viên là phiên chơi solo đầy đủ. Người chơi tạo xóm, xây nhà, gặp cư dân và trở lại bằng cùng nhân vật. Khi một người bạn vào bằng mã xóm, hai người tiếp tục trên cùng bản lưu. Giữ chung bộ luật, API và định dạng tiến độ cho bản Node trên PC và bản Worker dùng D1.

## Một hành động đi từ bàn phím đến bản lưu như thế nào?

Ví dụ, người chơi nhấn **Hủy ván** sau khi đã góp 5.000 Xu. Trình duyệt gửi ý định hủy cùng mã ván. Máy chủ tìm đúng người mở ván, kiểm tra sảnh còn đang chờ, hoàn tiền cho từng người đã góp và đóng sảnh. Số dư mới, việc đóng sảnh và dấu đã xử lý hành động cùng nằm trong một lần ghi xóm. Trình duyệt vẽ lại ví theo kết quả máy chủ trả về. Đó cũng là đường xử lý cho một người chơi trên máy cá nhân.

| Dữ liệu hoặc hành động | Nơi quyết định | Hệ quả khi mở lại game |
|---|---|---|
| Danh tính, ví, kho, lô nhà, quyền ghé, quan hệ, nhiệm vụ và kỷ niệm | Máy chủ giữ trạng thái theo xóm và nhân vật. Trình duyệt giữ mã xóm và khóa vào xóm trong localStorage của origin đang chơi. | Mở lại cùng origin và hồ sơ trình duyệt sẽ lấy tiến độ từ máy chủ. Bản PC dùng máy chủ Node và file SQLite trên máy. |
| Đi bộ, camera, tư thế và thời tiết hiển thị | Trình duyệt xử lý đầu vào và từng khung hình. Khi nhân vật dừng, trình duyệt gửi vị trí và phạm vi cảnh. Máy chủ kiểm tra phạm vi, giới hạn tọa độ và lưu điểm dừng. | Tải lại vị trí đã được máy chủ chấp nhận. Camera, khung hoạt ảnh và hạt mưa được dựng lại. Tùy chọn thời tiết và sổ khám phá cảnh hiện lưu theo trình duyệt. |
| Mua hàng, xây nhà, giao quà, tương tác cư dân | Trình duyệt gửi hành động và đối tượng. Máy chủ kiểm luật của từng hành động, tính vật liệu, tiền hoặc điểm quan hệ. Khoảng cách và gợi ý nhấn F hiện do phía hiển thị xử lý. | Hệ quả lâu dài được lưu trong xóm. Bong bóng thoại, cử chỉ và hiệu ứng phản ứng ngắn hiển thị theo sự kiện. |
| Ghế, lượt, bài/xúc xắc, thời hạn và kết quả ván | Máy chủ sở hữu luật, thời gian và kết quả ngẫu nhiên có ảnh hưởng đến ván. Trình duyệt hiển thị phần trạng thái dành cho người xem hiện tại. | Khôi phục đúng ván hoặc kết quả đã chốt. Đồng hồ đếm ngược trên màn hình dùng mốc thời gian do máy chủ cung cấp. |

Hiện tại, `web/app.js` điều khiển giao diện, `server/engine.js` chứa luật, còn `server/worker.js` xử lý API và ghi xóm. Node chạy cùng Worker đã đóng gói qua bộ chuyển đổi SQLite trong `local.mjs`. Bầu Cua, Xóc đĩa, Tiến Lên và các ghế NPC là phần mở rộng dùng các quyết định trên. [Luồng trình duyệt](../../../web/app.js) · [Luật game](../../../server/engine.js) · [Worker](../../../server/worker.js) · [Máy chủ PC](../../../local.mjs)

## Hợp đồng giữa trình duyệt và máy chủ

| Lối vào hiện có | Trách nhiệm |
|---|---|
| `POST /api/create`, `POST /api/join` | Tạo xóm hoặc tham gia bằng tên, mã xóm và khóa phiên. Vào lại một xóm với cùng khóa nhận lại cùng nhân vật. Chỉ những tài khoản thực sự tham gia mới chiếm chỗ trong danh sách tối đa tám thành viên. |
| `GET /api/state?code=…` | Trả phần trạng thái dành cho người chơi. Khi có việc đến hạn, máy chủ xử lý trước khi phản hồi, chẳng hạn hoàn công dựng khung hoặc hoàn Xu cho sảnh hết hạn. Tab game hiện thăm dò khoảng 2,2 giây khi đang hiển thị và rảnh. |
| `POST /api/act` | Nhận `code`, `id`, `op`, `data` và khóa phiên qua header `X-Game-Key`. Máy chủ xác định người thực hiện từ khóa. Mỗi lần người chơi quyết định một hành động mới có một `id` mới. Khi gửi lại chính quyết định đó sau lỗi đường truyền, dùng lại `id`. |
| Phản hồi trạng thái | Tiếp tục dùng `me`, `players`, `coins`, `goods`, `match`, `now` và các trường đã có. `view` tạo dữ liệu trả về cho đúng người. Khi bổ sung bài kín, mỗi người chỉ nhận lá của mình và thông tin công khai trên bàn. |

**Quy tắc ghi.** Worker đọc `state` và `revision` của xóm, xử lý những việc đến hạn, áp dụng lệnh hợp lệ rồi cập nhật dòng dữ liệu với điều kiện `WHERE code=? AND revision=?`. Cập nhật thành công tăng revision một đơn vị. Nếu một yêu cầu khác đã ghi trước, Worker đọc lại và tính trên trạng thái mới, tối đa chín lần thử. Lệnh bị từ chối trả lỗi trước khi ghi phần thay đổi của lệnh. Khi máy chủ báo xóm bận hoặc kết quả truyền về chưa chắc chắn, phía gọi đọc lại xóm để đối chiếu.

**Phạm vi chống lặp.** Game hiện lưu 40 mã hành động gần nhất cho từng người trong xóm. Quyết định cho các task sau là giữ nguyên mã khi thử gửi lại. Riêng việc thanh toán một ván cần thêm trạng thái kết thúc gắn với mã ván, để sổ Xu của T26 xử lý được cả lượt quay lại muộn hơn cửa sổ 40 mã. Mở ghế, hoàn ghế và chốt kết quả phải ghi cùng thay đổi số dư. [API ghi xóm](../../../server/worker.js) · [Luật sảnh và hoàn Xu](../../../server/engine.js)

## Phân vai cho NPC và bàn solo

- **T19–T22 · Cư dân và sự kiện.** Dùng mã cư dân ổn định, phạm vi cảnh và nhân vật đang tương tác. Máy chủ lưu ký ức có hệ quả cùng kết quả sự kiện đã chọn. Trình duyệt diễn hoạt, hiển thị lời nói và dựng lại cư dân từ trạng thái đã xác nhận. Mở lại game phải giữ được hệ quả, kể cả khi cử chỉ hoặc đoạn thoại ngắn đã hết thời gian.
- **T23 · Hoạt động cần người tham gia.** Mỗi hoạt động quy định số ghế người và vai trò NPC có thể đảm nhận. Căn cứ vào người thực sự tham gia hoạt động. Một hàng xóm từng ghé hoặc đang ngoại tuyến vẫn có thể có tên trong xóm. Giữ đường Bưng mâm và Đi chợ giao hữu một ghế. Giám khảo Chúc Tết sẽ chấm theo sở thích đã công bố.
- **T26–T31 · Sòng.** Trong thiết kế bàn mới, mỗi ghế là người chơi hoặc cư dân do máy chủ điều khiển. Ghế người tham chiếu mã nhân vật, ghế máy tham chiếu mã NPC và có mã ghế ổn định trong ván. Bộ luật từng trò nhận cùng một kiểu nước đi cho cả hai. Máy chủ chọn nước đi hợp lệ cho NPC từ thông tin ghế đó được thấy. Ghế máy thuộc ván, tách khỏi danh sách thành viên đăng nhập, quyền chủ sảnh và ví người thật.
- **T26 · Khôi phục.** Lưu lượt hiện tại, ghế, hạn hành động, phần tiền đã giữ và trạng thái chốt cùng mã ván. Khi đọc lại, máy chủ giải quyết hạn đã đến và công bố trạng thái kế tiếp. Hiệu ứng chia bài hoặc mở bát có thể phát lại từ kết quả đã lưu. Ba trò hiện có vẫn dùng `match.ids` cho người tham gia và giữ luật ván cũ khi đọc save.

## SQLite, D1 và chuyển đổi lô đất cũ

Dùng bảng `neighborhoods(code, revision, state)` đang có. Một dòng chứa trạng thái JSON trọn vẹn của xóm. Hai môi trường đều dùng câu lệnh có tham số qua `prepare`, `bind`, `first`, `run`. Worker kiểm tra số dòng thay đổi trong `meta.changes`. Có thể chạy cùng Worker với binding D1 local bằng Miniflare để kiểm tra các lối vào trước khi phát hành. [DDL của dự án](../../../drizzle/0000_neighborhoods.sql) · [API câu lệnh D1](https://developers.cloudflare.com/d1/worker-api/prepared-statements/) · [D1 local](https://developers.cloudflare.com/d1/best-practices/local-development/)

**Quyết định về save một lô.** Với một yêu cầu đọc hợp lệ, ghi việc chuyển đổi ngay trong lần cập nhật xóm đầu tiên có thay đổi. Người chơi nhận kết quả sau khi lần ghi này thành công.

> **Trạng thái áp dụng (rà soát 07/12/2026).** Quyết định mới được kiểm chứng trên bản đối chứng. Mã chính vẫn dùng [`normalizeLocation`](../../../server/engine.js#L24-L35) không trả dấu hiệu và [`advance`](../../../server/engine.js#L176-L185) không đánh dấu thay đổi. Việc đưa vào mã chính được theo dõi ở T02-F1. [Việc còn mở của T02](../tasks/T02-kien-truc-solo.md#viec-con-mo)

1. Duyệt từng thành viên. Người đã có `plots` giữ nguyên dữ liệu. Với người ở cấu trúc cũ, chuyển `stage`, `decor`, `buildUntil`, `open`, `xongBy` vào lô xuất phát `51:plain` theo bộ chuyển đổi đã có. Giữ nguyên ID, khóa, ví và kho.
2. Bộ chuyển đổi trả về dấu hiệu đã sửa nhân vật. `advance` tích lũy dấu hiệu thay đổi của **mọi** thành viên cùng các việc đến hạn. Sau khi chuyển người đầu tiên vẫn tiếp tục kiểm tra phần còn lại của xóm.
3. Ghi cả xóm qua điều kiện revision hiện có. Hai lần đọc đồng thời cùng gặp một dòng lịch sử phải cho đúng một lần chuyển đổi bền vững. Lần đọc kế tiếp giữ nguyên revision khi chưa có việc đến hạn hoặc cập nhật hoạt động.

`revision` đếm lần ghi của một xóm. Hai dạng dữ liệu hiện tại được nhận biết theo sự có mặt của `plots` trên từng người. Khi một bản sau đưa vào cấu trúc không thể nhận biết như vậy, thêm `saveVersion` trong JSON, chuyển tuần tự và giữ nguyên dữ liệu trên đĩa nếu gặp phiên bản mới hơn bộ đọc. Lần chuyển một lô sang nhiều lô dùng chính bảng SQL và bộ đọc hiện có ở cả hai môi trường.

## Kết quả kiểm chứng

Đã chạy cùng các lệnh HTTP qua máy chủ Node/SQLite và qua Worker có binding D1 local trong Miniflare/workerd. Mỗi tổ hợp bản build và kho dữ liệu dùng SQLite thử riêng. Dữ liệu lịch sử là mẫu dựng lại từ T01. Các số dưới đây lấy từ trạng thái trả về và dòng lưu trữ sau yêu cầu. [Kết quả và SHA-256 của từng bản](../baselines/T02/kiem-chung.json) · [Bằng chứng gốc của T01](../baselines/T01/README.md)

| Tình huống | Kết quả trên cả hai môi trường |
|---|---|
| Một lô cũ, hai yêu cầu đọc đồng thời trong tám giây đầu | Bản T01 trả đúng nhà giai đoạn 2 nhưng revision tăng 0 và dòng cũ vẫn còn trên đĩa. Bản đối chứng ghi cấu trúc mới ngay, revision tăng 1. Đọc tiếp tăng 0. |
| Hai thành viên có lô cũ, một thành viên đang có hai lô | Bản đối chứng chuyển cả hai người trong một lần ghi, giữ nguyên dữ liệu thành viên hiện tại, gồm lô Cần Thơ. |
| Cùng nhân vật dọn đất và thay áo ở hai yêu cầu đồng thời | Cả hai thay đổi được giữ, revision tăng 2. Lệnh làm nền khi thiếu vật liệu trả HTTP 400 và giữ nguyên dòng đã lưu. |
| Một ghế chơi ba ván giao hữu | Bưng mâm, Đi chợ và Chúc Tết đều đến trạng thái `result`. Có một thành viên suốt ca, ví giữ ở 100.000 Xu. |
| Hồ sơ T01 đang giữ ghế 5.000 Xu | Khởi động lại tiến trình phục vụ với cùng kho dữ liệu. Cả 15 nhóm tiến độ, đúng nhân vật và đúng ván chờ đều khớp. Hai yêu cầu mở cùng mã lệnh trừ tiền một lần. Hai yêu cầu hủy cùng mã lệnh trả ví từ 56.000 về 61.000 Xu, revision tăng 1. |
| Sảnh hết hạn trong lúc vắng mặt | Với mốc hết hạn đã đặt vào quá khứ trong dữ liệu thử, hai lượt đọc đồng thời đóng sảnh và hoàn 5.000 Xu đúng một lần. |
| Một người bạn vào xóm | Vào lại cùng khóa vẫn là cùng một thành viên. Hai tài khoản thử riêng có thể ngồi và bắt đầu bàn góp 5.000 Xu, mỗi ví còn 95.000. |
| Đi qua giao diện Chrome trên bản đối chứng | Từ màn tiếp đón, tạo xóm, dọn đất đến giai đoạn 1/4, mở sảnh và tải lại trang. Ví lần lượt hiển thị 100.000 → 95.000 → 95.000 → 100.000 Xu sau khi hủy sảnh. Bảng nhà vẫn hiển thị 1/4. |

Ca kiểm chứng dùng dữ liệu và tiến trình trên máy phát triển. D1 triển khai từ xa và bản lưu thực tế của người dùng nằm ngoài phần bằng chứng này.
