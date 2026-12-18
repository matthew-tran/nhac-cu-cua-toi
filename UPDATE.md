# Nhật ký cập nhật

Mỗi lần sửa web thì thêm một mục **ở trên cùng** (mục mới nhất nằm đầu), theo mẫu bên dưới. Ghi rõ đổi cái gì và ở file nào, mục nào để sau này dễ tìm lại.

## Cách đánh số phiên bản

- `0.0` là bản đầu tiên.
- Thêm tính năng hoặc đổi giao diện lớn: tăng số đầu hoặc số giữa (`0.1`, `0.2`, `1.0`...).
- Sửa lỗi nhỏ, sửa chữ: thêm số cuối (`0.1.1`).
- Chỉ sửa dữ liệu trên Google Sheets (giá, sản phẩm, ảnh) thì **không cần tăng phiên bản**. Có thể ghi một dòng vào mục "Dữ liệu" nếu muốn nhớ.

## Mẫu để chép

```
## Version X.X - NĂM-THÁNG-NGÀY
**Tóm tắt:** một câu nói bản này làm gì.

**Thay đổi**
- Nội dung thay đổi. (file, mục: tên hàm hoặc khối)

**Cần làm thêm trên Google Sheets (nếu có)**
- ...

**Đã thử:** thử ở đâu (OneCompiler, điện thoại...), có lỗi gì còn lại.
```

---

## Version 0.0 - 2026-12-18
**Tóm tắt:** bản đầu tiên, web hoàn chỉnh các chức năng chính, dữ liệu lấy từ Google Sheets.

**Giao diện**
- Header dính một hàng: tên web, ô tìm kiếm, menu (menu ☰ chỉ đổi ở màn hình dưới 768px). (`index.html` header; `styles.css` [2], [12])
- Mọi kích thước co giãn theo cửa sổ bằng `clamp()`. (`styles.css` [1] đến [6])
- Tiêu đề "Hiểu rõ nhạc cụ trước khi chọn mua", các phần ngăn bằng đường kẻ. (`index.html`; `styles.css` [3])
- Nút nổi "Bạn đang tìm nhạc cụ như thế nào?" (điện thoại hiện "Tìm đàn") và nút ^ lên đầu trang. (`styles.css` [4], [10])
- Footer hai cột: Giới thiệu và Lưu ý, kèm dòng bản quyền. (`index.html` footer; `styles.css` [11])

**Tra cứu**
- Chip lọc theo loại, nút Yêu thích, 7 kiểu sắp xếp, phân trang 15 thẻ mỗi trang. (`script.js` mục 5; `styles.css` [5])
- Thẻ sản phẩm gọn (ảnh, tên, dòng đàn, mô tả, phù hợp với, "Giá tham khảo", Xem chi tiết, ô So sánh). Thẻ không có link mua. (`script.js` `veCard`; `styles.css` [6])
- Hộp **Xem chi tiết**: ảnh, ưu và nhược điểm, phù hợp với, màu sắc, giá và nút "Xem nơi bán" (chỉ hiện khi có link thật). (`script.js` `moChiTiet`, `nutNoiBan`; `styles.css` [6])
- Chip màu tô màu thật, hỗ trợ 2 màu bằng `+` (chuyển màu mượt), chữ tự đổi đen hoặc trắng. (`script.js` `MAU_SAC`, `veMau`; `styles.css` `.mau-item`, `.mau-to`)
- Giá hiển thị là giá sàn, ghi nhãn "Giá tham khảo", không có chữ "Từ".

**So sánh, yêu thích, gợi ý**
- So sánh tối đa 3 nhạc cụ, có lịch sử so sánh (mở lại bằng nút So sánh, lọc theo chip, hiện 3 dòng rồi cuộn). (`script.js` mục 6)
- Bảng so sánh gồm: Loại, Dòng đàn, Thương hiệu, Giá tham khảo, Màu sắc, Ưu điểm, Nhược điểm, Phù hợp với, nút Xem nơi bán. (`script.js` `moSoSanh`)
- Yêu thích lưu bằng `localStorage`. (`script.js` `veTim`, mục 8)
- Hộp gợi ý: lọc Loại, Dòng đàn, Thương hiệu, Khoảng giá. Đã bỏ lọc "Tình trạng". (`index.html` `#gy-dialog`; `script.js` mục 7)
- Cẩm nang chọn đàn đổi theo loại đang chọn. (`script.js` mục 2, `HUONG_DAN`)

**Dữ liệu**
- Sản phẩm đọc từ Google Sheets (CSV công bố lên web), có thông báo khi đang tải hoặc tải lỗi. (`script.js` `LINK_BANG`, `docCSV`, `taoDanhSach`, `taiDuLieu`)
- Các cột: `id, ten, loai, nhanh, hang, gia, moTa, uu, nhuoc, anh, link, phuHop, mau` (cột `tinhTrang` đã bỏ).

**Đã sửa lỗi**
- Bỏ tick "So sánh" bên ngoài thì ô tick trong hộp gợi ý cũng được bỏ theo.

**Ghi chú**
- Dữ liệu sản phẩm đang là dữ liệu mẫu, cần đối chiếu lại giá và thông số.
- Link affiliate đang để `#` vì Accesstrade chưa duyệt, nên chưa có nút "Xem nơi bán".
- Ngày "cập nhật lần cuối" đang đặt cố định trong `NGAY_CAP_NHAT`.
