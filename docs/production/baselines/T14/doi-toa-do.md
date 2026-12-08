# T14 · Đổi mét tuyến sang phần trăm cảnh đang chơi

Số cho [phiếu T14](../../tasks/T14-tuyen-vao-phaser.md). Nguồn mét là `stand` trong `docs/production/baselines/T04/bo-cuc.js`. File đó không sửa. Thước cảnh đang chơi là `outdoorSpan = 58` trong `web/world-scale.js`: `horizontalMeters(m) = m * 100 / outdoorSpan`.

Không dùng gốc pixel 696, không dùng 54 px/m và không dùng 36,703125 px/m của trang oblique.

## Công thức

```
x% = horizontalMeters(x) * outdoorSpan / 112 = x * 100 / 112
y% = 70 + horizontalMeters(d) = 70 + d * 100 / 58
```

`x = 0` là mép trái tuyến (0%). `x = 112` là mép phải (100%). Tăng sang phải.

Mốc 0 của `d` nằm ở 70% chiều dọc, cùng vạch lối đi ngoài trời của cảnh đang chơi. `d` tăng thì `y%` tăng: xuống dưới màn hình, cùng chiều đã ghi trong `bo-cuc.js`. `d` âm về phía sông và đi lên. Phần trăm không bị kẹp vào 0–100.

Bán kính giữ mét. Một mét ngang đổi ra `100/112` phần trăm; một mét dọc đổi ra `100/58` phần trăm. Hai trục không chung một bán kính phần trăm.

## Năm điểm

| Điểm | Mét vào | Phần trăm ra | Công thức |
|---|---|---|---|
| Hiên nhà `home` | x = 10,15 m; d = −0,78 m; bán kính 1,36 m | x = 9,0625%; y = 68,65517241379311% | `10.15 * 100 / 112`; `70 + (-0.78) * 100 / 58` |
| Xe đạp `bicycle` | x = 13,55 m; d = 0,47 m; bán kính 1,33 m | x = 12,098214285714286%; y = 70,8103448275862% | `13.55 * 100 / 112`; `70 + 0.47 * 100 / 58` |
| Gửi xe `parking` | x = 34,7 m; d = −0,64 m; bán kính 1,47 m | x = 30,98214285714286%; y = 68,89655172413794% | `34.7 * 100 / 112`; `70 + (-0.64) * 100 / 58` |
| Chợ hoa `market` | x = 62,25 m; d = −3,25 m; bán kính 1,21 m | x = 55,580357142857146%; y = 64,39655172413794% | `62.25 * 100 / 112`; `70 + (-3.25) * 100 / 58` |
| Bến sông `pier` | x = 96,40 m; d = −8,10 m; bán kính 1,16 m | x = 86,07142857142857%; y = 56,03448275862069% | `96.40 * 100 / 112`; `70 + (-8.10) * 100 / 58` |

Giá trị JavaScript mà test so khớp, cùng thứ tự trên:

```
home     9.0625                 68.65517241379311
bicycle  12.098214285714286     70.8103448275862
parking  30.98214285714286      68.89655172413794
market   55.580357142857146     64.39655172413794
pier     86.07142857142857      56.03448275862069
```
