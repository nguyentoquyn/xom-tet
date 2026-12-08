---
id: T11
model: GPT-6.2 Astra
effort: Max
depends_on: [T01]
milestone: A
status: in_progress
date: 2026-12-08
---

# T11 · Dữ liệu xã/phường có nguồn riêng

**Đích của lượt này.** Tên xã/phường phải lấy từ một trang đã mở, chép đúng chữ trên trang. Không bịa tên, không bịa mã. Danh sách nằm ở [Nguồn](../baselines/T11/nguon.md).

## Giữ nguyên trong danh mục

Đọc `web/vietnam-catalog.js` và mục Atlas trong [Quyết định T01](../baselines/T01/README.md#quyet-dinh). Tỉnh `92` vẫn là Cần Thơ. `place.key` vẫn là `cai-rang`, tên điểm vẫn là Chợ nổi Cái Răng. Hai file đó không sửa.

Trang nguồn có dòng «Phường Cái Răng». Đó là tên đơn vị hành chính, không phải Chợ nổi Cái Răng. Không ghi đè điểm tham quan. Không thêm mã tỉnh. Danh sách chữ đã vào sổ atlas của mã 92, vẫn chưa đi được, vẫn không có mã. Không thêm nút du lịch.

## Trang đã mở

Ngày đọc: 08/12/2026. Trang trả về được.

[Tổ chức hành chính thành phố Cần Thơ](https://cantho.gov.vn/to-chuc-hanh-chinh/to-chuc-hanh-chinh-thanh-pho-can-tho-329698), cổng thành phố, trang ghi ngày 24/02/2026. Trang viết: sau sắp xếp, thành phố Cần Thơ có 103 đơn vị hành chính cấp xã, gồm 31 phường và 72 xã, và dẫn Nghị quyết 202/2025/QH15 cùng Nghị quyết 1668/NQ-UBTVQH15 năm 2025. Danh sách 103 tên trên trang được chép nguyên, đúng thứ tự, vào hồ sơ nguồn. Đếm lại: 31 dòng «Phường», 72 dòng «Xã». Trang không in mã đơn vị, nên hồ sơ không có mã.

Trang [Giới thiệu chung](https://cantho.gov.vn/gioi-thieu-chung-ve-thanh-pho-can-tho/gioi-thieu-chung-286508), ghi ngày 01/07/2025, nhắc cùng hai nghị quyết và cùng con số 103, nhưng không in đủ 103 tên. Không lấy tên từ trang này.

`danhmuchanhchinh.gso.gov.vn` và `gso.gov.vn` không phân giải tên miền trong ngày đọc. Toàn văn nghị quyết không mở được từ `vanban.chinhphu.vn` ở lượt này. Tên không lấy từ hai nơi đó.

## Chưa làm

- Không sửa `server/`, `web/vietnam-catalog.js`, `web/territory.js`, `web/engine.js`, `web/app.js`, `server/engine.js`.
- Không build, không đụng cổng 4173, không viết `xom-tet.sqlite`.
- Không đổi camera, không vẽ người.
- Không sửa `docs/production/00-danh-muc-task.md`.
- Chưa có mã xã/phường, vì trang không in mã.

## Đã khép

Phần mã xã/phường khép ở đây. Trang nguồn không in mã. Không bịa mã. Danh sách trong sổ atlas vẫn là chữ, không phải nút đi.

## Nghiệm thu

| Tiêu chí | Trạng thái | Cách biết |
|---|---|---|
| Có trang mở được | Đạt | URL cổng Cần Thơ ở trên, đọc 08/12/2026 |
| Tên không bịa | Đạt | 103 tên trong hồ sơ nguồn, đúng thứ tự trang |
| Không thêm mã | Đạt | Trang không in mã; hồ sơ không ghi mã |
| Không đè Chợ nổi Cái Răng | Đạt | `place` mã 92 không đổi |
| Danh sách chữ đã vào sổ atlas | Đạt | Mã 92 hiện tên dạng chữ, vẫn chưa đi được, vẫn không có mã |
