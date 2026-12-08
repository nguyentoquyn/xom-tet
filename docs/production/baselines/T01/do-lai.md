# Chạy lại đường thử T01 trên Windows

## Khởi tạo xóm thử

Từ thư mục gốc dự án, dùng cửa sổ PowerShell riêng. Lệnh dưới tạo một thư mục dữ liệu mới mỗi lần khởi tạo. Giữ nguyên cửa sổ này khi thử khởi động lại máy chủ.

```powershell
$thuMucT01 = Join-Path ([IO.Path]::GetTempPath()) ('xom-tet-t01-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $thuMucT01 | Out-Null
$env:TET_DB = Join-Path $thuMucT01 'solo.sqlite'
npm.cmd run build
node local.mjs --port 14832 --host 127.0.0.1
```

Mở `http://127.0.0.1:14832/` trong **hồ sơ Chrome thử riêng**. Giữ nguyên địa chỉ và cổng cho phép thử save. Bấm **Bắt đầu chơi**, nhập tên và tạo xóm. Mỗi xóm khảo sát chỉ có một thành viên.

## Tuyến hình ảnh và hiệu năng

1. Dùng Chrome ở vùng hiển thị nội dung 1920 × 1080, zoom 100%, DPR 1, camera mặc định nhìn gần. Bản đo gốc dùng Playwright với kênh `chrome`, chế độ headless, thẻ đang hiện và hiệu ứng chuyển động mặc định. Tách lần quay video khỏi lần đo.
2. Chạy lần đầu với WebGL mặc định. Chạy lần hai trong tiến trình Chrome mới với đối số `--disable-webgl`, hồ sơ sạch và xóm mới. Kiểm tra `document.querySelector('#map').dataset.renderer` lần lượt bằng `phaser-webgl` và `phaser-canvas`. Cả hai dùng Phaser 3.90.0.
3. Từ **Xóm ven ruộng** của Quảng Ngãi, bấm biểu tượng thời tiết để chọn **Trời quang**, mở lại để chọn **Ban ngày**. Đóng các bảng tương tác. Chờ 4,5 giây sau khi đổi cảnh hoặc thời tiết.
4. Mỗi lượt lấy mẫu 10 giây. Giữ D 2 giây, nhả 0,25 giây, giữ A 2 giây, nhả 0,25 giây. Lặp cặp D/A một lần nữa, đứng yên đến hết mẫu. Làm ba lượt liên tiếp, theo dõi nhân vật thực sự đi được cả hai chiều.
5. Vào **Đi quanh**, chọn **Chợ hoa ngày Tết** trong nhóm **Lối sang khu bên cạnh**. Đây là cảnh `51-plain-3`, khác với nút **Chợ Tết** dẫn đến sạp hàng ngay trong cảnh nhà. Chọn **Ban đêm** và **Trời quang**, lặp lại ba lượt. Giữ nguyên cảnh và giờ, chuyển sang **Mưa rào** rồi lặp lại ba lượt.
6. Để thử mất CDN, dùng hồ sơ mới, chặn riêng yêu cầu tải `phaser@3.90.0/dist/phaser.min.js` trước khi mở trang. Tạo xóm, sang chợ và nhấn D. Chế độ dự phòng hiện `canvas2d`. [Kết quả thử CDN](evidence/canvas-fallback.json)

Đo qua đồng hồ mà game xuất sẵn trong `/frame-clock.js`. Đo song song bằng `requestAnimationFrame` để so với lịch vẽ của trình duyệt. Đoạn đọc dưới đây chạy trên trang game và trả cả các khoảng thời gian riêng lẻ. Khi tự chạy bằng DevTools, dùng cửa sổ công cụ tách riêng để giữ nguyên kích thước vùng chơi, trả tiêu điểm về game trước khi bắt đầu đi.

```js
const { nextFrame } = await import('/frame-clock.js')
function measureFrames(subscribe) {
  return new Promise(resolve => {
    const intervals = []
    let start
    let previous
    function sample(time) {
      if (previous !== undefined) intervals.push(time - previous)
      else start = time
      previous = time
      if (time - start < 10000) subscribe(sample)
      else resolve(intervals)
    }
    subscribe(sample)
  })
}
const samples = await Promise.all([
  measureFrames(nextFrame),
  measureFrames(callback => requestAnimationFrame(callback))
])
```

Với mỗi dãy khoảng cách, tần số bằng số khoảng × 1.000 chia tổng thời gian tính bằng ms. Để lấy p95, sắp dãy tăng dần rồi lấy phần tử thứ `ceil(0,95 × số khoảng)`, đánh số từ 1. Bảng trong báo cáo lấy trung vị của **ba kết quả từng lượt** cho mỗi điều kiện.

## Đường chơi và save

1. Tại Quảng Ngãi, gặp **Cô Hạnh**, chọn **Chọc ghẹo**, đợi phản ứng rồi gặp lại và chọn **Xin lỗi**. Về **Nhà** và dọn đất. Ở bãi vật liệu thu bốn lượt gỗ và hai lượt đá.
2. Ra chợ xẻ gỗ, mua một vữa, một đinh, một ngói và một đèn lồng. Trong **Việc làm**, nhận đơn của tiệm rồi giao giỏ quà ở sân đình. Về nhà làm nền, dựng khung, lợp hai bên mái rồi đặt ngói nóc. Đặt đèn lồng vào ô đầu và thay áo dài Ngọc Trúc.
3. Mở bản đồ, chọn **Cần Thơ → Đồng bằng**. Về lô đã xây bằng nút **Nhà**, vào trong và tắt đèn. Mở **Thêm → Trò chơi**. Chơi giao hữu một ghế, đỡ đúng sáu đoạn Bưng mâm, chọn sạp rẻ hơn cho bốn món Đi chợ, và gửi một câu Chúc Tết có đủ hai từ khóa. Ghi kết quả rồi lưu kỷ niệm. Danh sách đi chợ, từ khóa và số Xu dư của giỏ có thể thay đổi theo ván.
4. Mở Bưng mâm với mức góp 5.000 Xu. Bấm **Bắt đầu** khi ngồi một mình, ghi thông báo và số dư. Đóng hẳn Chrome, dừng Node. Chạy lại **chỉ dòng lệnh Node** ở trên, dùng cùng hồ sơ Chrome và mở lại địa chỉ cũ trước khi hết hạn sảnh 2 phút.
5. So ví, đồ trong kho, mái và đèn lồng, đèn trong nhà, áo đang mặc, vị trí, quan hệ, kỷ niệm và sảnh. Hủy ván rồi đối chiếu số Xu hoàn lại. Mở địa chỉ bằng hồ sơ mới để kiểm tra màn tiếp đón đối với thiết bị chưa có khóa xóm.

## Mẫu tương thích một lô đất

Khi máy chủ đã dừng, sao lưu **SQLite thử** sang file khác. Trong bản sao, đặt các trường nhà cũ ngay trên nhân vật với `stage=2`, `decor={"0":"lantern"}`, `open=false`, `buildUntil=0`, `xongBy=null`. Đặt `coins=31500`, bảy gỗ đã xẻ, `zone="home"`, tọa độ `(36,72)` và `lastSeen=0`. Giữ nguyên định danh, khóa phiên và các vật liệu khác của nhân vật thử. Bỏ `plots`, `location`, `homeKey`, `stamps`, `souvenirs`, `look`, `section`, `inside`, `residentRelations` và `residentReadyAt` khỏi nhân vật. Cho xóm thử về trạng thái hết ván, trống kỷ niệm và trống sự kiện NPC.

Chạy Node với `TET_DB` trỏ đến bản sao, mở hồ sơ thử cũ, xem bảng nhà và đọc lại dòng SQLite sau khi game đã vào xóm. Kiểm tra lô `51:plain`, giai đoạn 2, đèn lồng, quyền đóng nhà, ví và gỗ. Đóng cả hai tiến trình và mở lại lần nữa. File JSON lưu kết quả trước/sau chỉ gồm các trường dùng để đối chiếu. [Kết quả mẫu cũ](evidence/save-legacy.json)

Để kiểm tra thời điểm thực sự ghi chuyển đổi, dùng một bản thử độc lập có `lastSeen` vừa được đặt bằng giờ hiện tại. Qua API đọc trạng thái của tài khoản thử, so dữ liệu trả về với dòng SQLite trước mốc 8 giây và ngay sau mốc này. Giữ nguyên máy chủ, không thực hiện hành động game giữa hai lần đọc. [Kết quả thử thời điểm ghi](evidence/save-legacy-read.json)
