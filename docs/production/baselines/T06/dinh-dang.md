# T06 · Số định dạng spritesheet

Bản chốt số cho [phiếu T06](../../tasks/T06-atlas-dong-goi.md). Không có ảnh, không có atlas JSON. Các số khung lấy từ mã đang chạy, không đổi chúng.

Nguồn khung: `ART_WIDTH` 128, `ART_HEIGHT` = `avatarArtHeight` 196, `FRAME_COUNT` 24 trong `web/walker-art.js`. Bốn hướng gốc là `south`, `north`, `east`, `west`. Bí danh `up`, `down`, `left`, `right` không phải tên khung. Đế và đỉnh đang khóa: `avatarSoles` 185, `avatarCrown` 16, khoảng đọc chiều cao 169 px. Mét: nam 1,70 m, nữ 1,61 m. Thước 1080p đã khóa: 54 px/m, và hệ số nhìn rộng 0,84× trên cùng thước.

## Bảng số

| Hạng mục | Giá trị | Nguồn |
|---|---:|---|
| Rộng khung | 128 px | `ART_WIDTH` |
| Cao khung | 196 px | `avatarArtHeight` |
| Số pha | 24 | `FRAME_COUNT`, pha 0–23 |
| Số hướng | 4 | `south`, `north`, `east`, `west` |
| Số ô | 96 | 24 × 4, một sheet |
| Padding (`spacing`) | 6 px | Phép tính bên dưới |
| Extrusion | 3 px mỗi phía | Phép tính bên dưới |
| `margin` | 3 px | Bằng extrusion, viền ngoài sheet |
| Atlas tối đa | 3216 × 808 px | Đủ 96 ô, không thêm hàng hay cột |

Cột là pha, hàng là hướng. Phaser 3.90 cắt trái sang phải, rồi xuống dòng. `spacing` là khe giữa hai hình chữ nhật khung. `margin` là lề từ mép sheet tới ô đầu. Extrusion không nằm trong 128×196.

## Phép tính khoảng đệm

Nét đã khóa là 1–2 px ở thước 1080p, không phải nét mới. Cùng một pixel nguồn, mẫu nữ nhìn rộng chiếm ít pixel màn hình hơn mẫu nam ở thước trần, nên khe phải tính theo nữ × 0,84×.

Khoảng đế–đỉnh trên màn hình khi nhìn rộng: 1,61 × 54 × 0,84 = 73,0296 px. Một pixel màn hình đổi ra pixel nguồn: 169 / 73,0296 ≈ 2,314.

| Nét ở 1080p | Pixel nguồn | Số chốt |
|---|---:|---|
| 1 px | 2,314 | Extrusion = làm tròn lên = 3 px |
| 2 px | 4,628 | Khe tối thiểu = làm tròn lên = 5 px |

`spacing` phải chứa extrusion của cả hai ô và không nhỏ hơn khe tối thiểu: max(5, 2 × 3) = **6 px**. Mỗi ô sở hữu 3 px sát mép mình. Hai dải không dùng chung pixel và không chồng nhau.

Kiểm lại mẫu nam ở thước trần 54 px/m, không nhân 0,84: 169 / 91,8 ≈ 1,841 pixel nguồn cho 1 px màn hình. Nét 2 px chiếm khoảng 3,68 pixel nguồn. Khe 6 và extrusion 3 vẫn rộng hơn mức đó.

Ba pixel extrusion là bản sao đúng pixel mép, lặp ra ngoài, gồm alpha. Không làm mờ và không trải lên màu nền. Khe để trống sẽ kéo nét 1 px hòa với alpha 0. Loader spritesheet không tạo bản sao này; ảnh đóng gói sau này phải có sẵn.

Phép tính này chỉ cho lọc một mức. Không chốt mipmap.

## Kích thước sheet

```
rộng  = 2 × 3 + 24 × 128 + 23 × 6 = 3216
cao   = 2 × 3 +  4 × 196 +  3 × 6 =  808
```

3216 × 808 là kích thước tối đa suy từ các khung hiện có: đúng 96 ô. Không dành chỗ cho hướng chéo, áo dài, nón, mặt NPC hay trang phục thứ hai. Những thứ đó không nằm trong bản chốt.

Ô `(cột, hàng)` đặt tại:

```
x = 3 + cột × (128 + 6)
y = 3 + hàng × (196 + 6)
```

với cột = pha (0–23) và hàng = hướng (0–3).

## Khóa tên khung

Tên = `{hướng}-{pha hai chữ số}`. Chỉ số Phaser = hàng × 24 + pha. Pha đứng của mã hiện tại là pha 0, không có tên idle riêng.

| Hướng | Hàng | Tên | Chỉ số |
|---|---:|---|---|
| `south` | 0 | `south-00` … `south-23` | 0–23 |
| `north` | 1 | `north-00` … `north-23` | 24–47 |
| `east` | 2 | `east-00` … `east-23` | 48–71 |
| `west` | 3 | `west-00` … `west-23` | 72–95 |

Mốc: `south-00` là ô 0, gốc nội dung (3, 3). `south-23` là ô 23. `west-23` là ô 95, gốc nội dung (3085, 609). Không có tên `up`, `down`, `left`, `right`.
