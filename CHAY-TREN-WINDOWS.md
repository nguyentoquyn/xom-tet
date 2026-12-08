# Chạy và bảo trì Xóm Tết Ơi!

Bản mã nguồn `03ae719` đang được dùng cho bản cập nhật khu nhà và chợ hoa Quảng Ngãi.

1. Cài Node.js 22.13 trở lên.
2. Giải nén ZIP, mở thư mục `Xom-Tet-Oi` trong VS Code rồi mở Terminal tại đó.
3. Chạy `npm run dev` và mở http://localhost:4173.
4. Nhập tên rồi tạo xóm mới. Để thử hai người chơi, mở cửa sổ ẩn danh, nhập tên khác và dùng mã xóm vừa tạo.

Nếu PowerShell chặn tập lệnh npm, dùng `npm.cmd run dev`. Dừng máy chủ bằng Ctrl+C. Chạy lại lệnh sau khi sửa mã hoặc tài nguyên để tạo bản build mới.

| Nơi sửa | Nội dung |
|---|---|
| `web/app.js`, `web/index.html`, `web/play-screen.css` | Màn chơi và tương tác |
| `web/district-layouts.js`, `web/district-art.js` | Vị trí nhà, chợ, cổng, đường và đồ họa |
| `web/camera.js`, `web/movement.js`, `web/navigation.js` | Góc nhìn, di chuyển, va chạm |
| `web/walker-art.js`, `web/house-art.js` | Nhân vật, trang phục, nhà |
| `web/kits/`, `web/scenes/` | Tài nguyên đồ họa |
| `server/engine.js`, `server/worker.js` | Luật game, API và dữ liệu |
| `local.mjs`, `drizzle/`, `build.mjs` | Máy chủ local, cấu trúc SQLite và bản build |

Máy chủ tự tạo `xom-tet.sqlite` cho dữ liệu local. ZIP gồm mã nguồn và tài nguyên đã lưu trong dự án. Tiến độ và phòng trên bản hosted nằm trong cơ sở dữ liệu riêng. Phaser được nạp từ CDN khi có mạng, với phương án vẽ Canvas tích hợp nếu CDN không tải được.
