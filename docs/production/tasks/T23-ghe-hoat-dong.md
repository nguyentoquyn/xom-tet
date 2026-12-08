---
id: T23
model: GPT-6.2 Astra
effort: Max
depends_on: [T02, T19]
milestone: A
status: in_progress
date: 2026-12-08
---

# T23 · Ghế hoạt động cho ván giao hữu

**Đích của lượt này.** Mỗi trò trong `games` khai số ghế. Bưng mâm và Đi chợ vẫn chơi được một người khi không góp xu. Ghế máy chỉ xuất hiện ở Đi chợ góp 0 xu với đúng một người thật, để đủ đội chẵn. Ván góp 5.000 hoặc 10.000 xu vẫn cần đủ người thật. [Quyết định T02](../architecture/T02-kien-truc-solo.md)

## Luật ghế

`web/rules.js` giữ nguyên tên, icon, loại và câu mô tả. Thêm `seats` cho từng trò.

| Trò | `seats` | Góp 0 xu | Góp 5.000 hoặc 10.000 xu |
|---|---|---|---|
| `tray` · Bưng mâm qua sân | `{real:1, npc:0}` | Một người thật bắt đầu. Không ghế máy. | Không ghế máy. Một người vẫn bị từ chối. Hai người thật vẫn bắt đầu. |
| `market` · Đi chợ với 50.000 | `{real:1, npc:0, friendlyNpc:{id:'npc-market', name:'Hàng xóm'}}` | Đúng một người thật thì bắt đầu và có đúng một ghế máy. Hai người thật bắt đầu, không ghế máy. Ba người vẫn lỗi đội lệch. | Không ghế máy. Một người bị từ chối. Số người thật phải chẵn. |
| `wishes` · Chúc Tết có từ khóa | `{real:1, npc:0}` | Một người thật bắt đầu. Không ghế máy. Không phiếu máy. | Không ghế máy. Một người vẫn bị từ chối. |

`real` là số người thật của đường giao hữu một ghế, không phải trần. `npc: 0` nghĩa là không có dàn ghế máy thường trực. `friendlyNpc` chỉ được chép sang ván khi `stake === 0`, `npc === 0` và `ids.length === real`.

Ghế máy nằm ở `m.npcSeats`, một phần tử `{id:'npc-market', name:'Hàng xóm'}`. Không nằm trong `m.ids`, không nằm trong `m.teams`, không có ví và không có dòng trong `room.players`. Hoàn xu của hủy sảnh, sảnh hết hạn và ván không hợp lệ vẫn chỉ duyệt `m.ids`. Không trừ xu, không cộng xu cho ghế máy.

`matchStart` kiểm tra người thật trước, rồi mới gắn ghế:

1. Góp xu mà chỉ có một người: HTTP 400, câu cũ «Ván góp xu cần ít nhất hai người.» Phòng không đổi, revision không tăng.
2. Đi chợ mà số người thật khác 1 và không chẵn: HTTP 400, câu cũ «Trò đi chợ cần hai đội bằng người.»
3. Qua cả hai cửa thì `attachNpcSeats` mới ghi `npcSeats` nếu đủ điều kiện ở bảng trên, rồi `startGame` như cũ.

Đi chợ một người vẫn giao bằng giỏ đội 0 vì `ids.length === 1`. Hàng xóm không mua hàng. Chúc Tết giao hữu một người, góp 0 xu và đã có lời chúc, được Cô Hạnh chấm theo hoa mai: có thì 1 điểm và thắng, không thì 0 điểm và không người thắng. Không mở vòng bình chọn. Ván từ hai người vẫn bình chọn. Mức xu và hai hình phạt không đổi.

## Kiểm

`node --test ./test/activity-seats.test.js` dùng `node:test`, gọi worker bằng `fetch` và SQLite tạm. Không mở `xom-tet.sqlite`. 8 ca, 8 pass.

`node --test ./test/save-migration.test.js`: 13 pass. `node --test ./test/resident-memory.test.js`: 1 pass. Không đổi `normalizeLocation`, va chạm, `moveCoordinate`, revision SQL. Không build lại, không dừng cổng 4173. Máy chủ đang chạy vì thế chưa có đoạn ghế này.

## Chưa làm

Sòng chưa làm. T26 chưa làm: không Bầu Cua, không Xóc đĩa, không Tiến Lên, không nước đi của ghế máy, không sổ Xu riêng. Bảng kết quả trong `web/app.js` chỉ hiện thêm câu lý do khi `result.judge.reason` có chữ. Không đổi luật ghế, va chạm, camera hay nét vẽ.
