# Xóm Tết Ơi!

Game 2D tiếng Việt. Người chơi có lô đất, ví Xu Tết ảo, kho vật liệu và căn nhà được lưu trong từng xóm. Các máy chủ có thể chạy trên Cloudflare Workers với binding D1 `DB`, hoặc trên Node.js với SQLite.

Kho: https://github.com/HPNChanel/xom-tet

## Lấy mã và chạy

Cần Node.js 22.13 trở lên. Không có gói npm phải cài.

```sh
git clone https://github.com/HPNChanel/xom-tet.git
cd xom-tet
npm run dev
```

Mở http://localhost:4173, nhập tên rồi tạo xóm. `npm run dev` dựng lại `dist/` từ thư mục `web/` rồi mở máy chủ. Nếu PowerShell chặn `npm`, dùng `npm.cmd run dev`. Dừng máy chủ bằng Ctrl+C.

Sửa mã hoặc ảnh trong `web/` xong thì chạy lại `npm run dev`. Bản đang chạy không tự đọc file vừa sửa.

Máy chủ tạo `xom-tet.sqlite` cạnh mã nguồn. File này không được đưa lên git. Biến `TET_DB` chọn nơi lưu. Biến `PORT` đổi cổng, mặc định 4173. Muốn chơi hai người, mở cửa sổ riêng tư hoặc một máy khác cùng mạng, nhập tên khác và dùng cùng mã xóm. Địa chỉ là IP của máy chạy game, cổng 4173.

Chỉ dựng, không mở máy chủ: `npm run build`. Chỉ mở máy chủ khi `dist/` đã có: `npm start`.

Kiểm tra luật game, không cần mở trình duyệt:

```sh
npm test
```

## Tiếp tục bảo trì

| Nơi sửa | Việc |
|---|---|
| `web/village-gouache.js` | Nhà hàng xóm, sạp, cổng và cây. Một đơn vị vẽ bằng số mét của bề rộng được truyền vào. Cửa cao 2,12 m, sạp rộng 3,55 m, mép mái sạp 2,20 m. |
| `web/field-art.js` | Thửa lúa, bậc thang, luống chè, cà phê, vườn, tỏi. |
| `web/house-art.js` | Nhà của người chơi. Cửa vẫn cao 2,12 m trong khung mét của từng kiểu nhà. |
| `web/district-art.js`, `web/district-layouts.js` | Bố cục xóm, đường, va chạm, và cách gắn nhà cây ruộng vào từng vùng. |
| `web/tourism-world.js`, `web/featured-landmarks.js` | 37 địa danh. Công trình riêng giữ nguyên; đất, cây và nhà xung quanh dùng cùng thước mét. |
| `web/hamlet-paint.js` | Tranh xóm ruộng Quảng Ngãi. |
| `web/world-scale.js` | Thước 58 m ngang, 48 m sâu, cửa 2,12 m, người 1,70 m và 1,61 m. |
| `web/app.js`, `web/index.html`, `web/play-screen.css` | Màn chơi. |
| `web/camera.js`, `web/movement.js`, `web/navigation.js` | Camera, bước đi, va chạm. |
| `web/walker-art.js` | Người chơi. |
| `web/kits/`, `web/hamlet/`, `web/scenes/` | Ảnh. |
| `server/engine.js`, `server/worker.js` | Luật, ví, nhà, API. |
| `test/` | Ca kiểm tra. Thêm file `*.test.js` rồi chạy `npm test`. |
| `build.mjs`, `local.mjs` | Danh sách file được đóng vào `dist/`, và máy chủ local. |

File tạo khi chạy không commit: `dist/`, `xom-tet.sqlite`, `.wrangler/`, `.cursor/`. Xem `.gitignore`.

## Cách chơi

- Dọn lô đất, lấy đá và gỗ thô, xẻ gỗ ở chợ, mua vữa, đinh và ngói. Về nhà để xây hoặc thuê thợ dựng khung.
- Nhận đơn ở chợ rồi giao tại sân đình. Có thể nhờ hàng xóm giao ngói và trả công bằng Xu Tết.
- Mua đồ Tết và đặt vào các vị trí quanh nhà, hoặc dùng làm quà lì xì. Trong mục Hàng xóm, có thể ghé nhà, nhắn riêng và gửi quà.
- Mở một trong ba trò chơi. Mỗi trò có ván giao hữu. Ván góp Xu Tết cần tối thiểu hai người. Đi chợ theo đội yêu cầu số người chẵn.

Phần máy chủ kiểm tra vật liệu, số dư và luật từng ván. Trình duyệt giữ khóa vào xóm để nhận lại tiến độ trên cùng thiết bị.

## Browser rendering

Phaser 3.90.0 (MIT) uses the pinned jsDelivr npm distribution. On WebGL the
engine draws the terrain texture. On Canvas, Phaser supplies the game clock
and the pre-rendered terrain is displayed directly. If the CDN is unavailable,
the same clock falls back to requestAnimationFrame. The server remains the
authority for player, inventory, house and room state.

The game dock loads five icons from Lucide Static 0.468.0 (ISC) through
jsDelivr. The landscape panoramas in web/kits are cropped from this project’s
regional concept art. Each panorama occupies the distant scenery, with an
independent walkable level and separately depth-sorted structures.
