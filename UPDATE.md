# Nhật ký cập nhật

Mỗi lần sửa web thì thêm một mục **ở trên cùng** (mới nhất nằm đầu), theo mẫu bên dưới.

Web tự đọc file này: số phiên bản mới nhất hiện ở chân trang (ví dụ `v1.0`), và phần **"Cho người xem"** của từng bản hiện trong nút **Cập nhật** trên header. Phần **"Ghi chú kỹ thuật"** chỉ để bạn xem trên GitHub.

## Quy tắc viết

- Dòng tiêu đề của mỗi bản phải đúng dạng `Version X.X - NĂM-THÁNG-NGÀY` sau hai dấu `##` (xem mẫu bên dưới). Ghi sai thì web không nhận ra bản đó.
- **Cho người xem:** viết ngắn, dễ hiểu, chia nhóm **Thêm mới**, **Cải thiện**, **Sửa lỗi** (nhóm nào không có thì bỏ). Mỗi ý bắt đầu bằng dấu `-`. Không ghi tên file hay tên hàm.
- **Ghi chú kỹ thuật:** ghi file, mục, việc cần làm trên Google Sheets, đã thử ở đâu.

## Cách đánh số phiên bản

- `0.0` là bản đầu tiên.
- Thêm tính năng hoặc đổi giao diện lớn: tăng số đầu hoặc số giữa (`1.0`, `1.1`...).
- Sửa lỗi nhỏ, sửa chữ: thêm số cuối (`1.1.1`).
- Chỉ sửa dữ liệu trên Google Sheets (giá, sản phẩm, ảnh) thì **không cần tăng phiên bản**: nhớ đổi cột `capNhat` của dòng đó, web sẽ tự báo "Mới" hoặc "Cập nhật" ở mục Có gì mới.

## Mẫu để chép

```
## Version X.X - NĂM-THÁNG-NGÀY

### Cho người xem
**Thêm mới**
- ...

**Cải thiện**
- ...

**Sửa lỗi**
- ...

### Ghi chú kỹ thuật
- Nội dung thay đổi. (file, mục: tên hàm hoặc khối)
- Cần làm thêm trên Google Sheets (nếu có): ...
- Đã thử: thử ở đâu (OneCompiler, điện thoại...), lỗi còn lại.
```

---

## Version 1.0 - 2026-12-21

### Cho người xem
**Thêm mới**
- Nút **Có gì mới** trên đầu trang: xem nhanh những nhạc cụ vừa được thêm hoặc cập nhật thông tin.
- Nút **Cập nhật**: xem lịch sử các phiên bản của web và những gì đã thay đổi.
- Nhãn **Mới** và **Cập nhật** trên thẻ nhạc cụ, kèm chấm đỏ ở nút khi có nội dung bạn chưa xem. Nhãn tự mất sau khi bạn xem chi tiết, hoặc khi bấm "Đánh dấu tất cả đã đọc".
- Thêm 2 nhạc cụ: Yamaha YDP-105 và Yamaha b1.

**Cải thiện**
- Hộp gợi ý giờ hiện tất cả nhạc cụ phù hợp (trước đây chỉ hiện 3), sắp xếp theo tên A-Z.
- Dòng thông tin trong hộp gợi ý gọn hơn: hãng và dòng đàn.
- Thông tin và giá của các nhạc cụ được rà soát lại, chỉ giữ những đặc điểm riêng của từng mẫu đàn.

### Ghi chú kỹ thuật
- Thêm nút "Có gì mới" và "Cập nhật" vào menu, mỗi nút có chấm đỏ; nút ☰ trên điện thoại cũng hiện chấm khi có mục chưa đọc. (`index.html` `#main-nav`, `.menu-toggle`; `styles.css` [13])
- Hộp "Có gì mới" (`#moi-dialog`) lấy các sản phẩm có `capNhat` mới nhất cùng các sản phẩm chưa đọc, xếp theo loại rồi tên A-Z. Mục đã đọc chuyển xám nhưng vẫn nằm trong danh sách khi còn thuộc đợt mới nhất. (`script.js` mục 9: `dsCoGiMoi`, `veCoGiMoi`)
- Trạng thái chưa đọc lưu theo từng trình duyệt trong `localStorage`: `daDoc` (danh sách `id|capNhat`), `daDocPB` (phiên bản đã đọc), `daTuMo` (tránh tự mở lặp lại). Lần đầu vào web thì không hiện nhãn hay chấm đỏ. Hộp "Có gì mới" tự mở khi có mục chưa đọc, chỉ một lần cho mỗi đợt thay đổi.
- Nhãn "Mới" (id chưa có trong `daDoc`) và "Cập nhật" (`capNhat` lớn hơn ngày đã lưu) hiện ở trang chủ, kết quả lọc, hộp gợi ý và hộp "Có gì mới". Không hiện ở bảng so sánh và lịch sử so sánh. (`script.js` `nhan`, `stickerNhan`; `styles.css` `.sticker`, `.card-top`)
- Hộp "Cập nhật" (`#cn-dialog`) tải `UPDATE.md` bằng `fetch` (no-store), chỉ hiện khối "Cho người xem" của mỗi bản. Số phiên bản ở chân trang (`#foot-ver`) lấy từ bản mới nhất trong file. Khi mở bằng OneCompiler hoặc `file://` thì không tải được, web chỉ hiện thông báo nhẹ. (`script.js` `taiNhatKy`, `mdSangHtml`, `veNhatKy`)
- Hộp gợi ý: bỏ giới hạn 3 kết quả, sắp xếp theo `ten` A-Z, dòng nhỏ gồm `hang · nhanh`. Hộp "Có gì mới" hiện `loại · hãng · dòng đàn`. (`script.js` `timGoiY`, `veCoGiMoi`)
- Nút "Đánh dấu tất cả đã đọc": thêm màu khi rê chuột và khi nhấn. (`styles.css` [13])
- Dữ liệu trên Google Sheets: thêm cột `capNhat` (dạng chữ `YYYY-MM-DD`), thêm 2 sản phẩm `yamaha-ydp105`, `yamaha-b1`. Các sản phẩm đều chưa có link mua (`#`).

## Version 0.0 - 2026-12-18

### Cho người xem
**Thêm mới**
- Tra cứu nhạc cụ theo loại: piano, keyboard, violin, guitar, bass, trống. Có ô tìm kiếm và nhiều cách sắp xếp.
- Xem chi tiết từng nhạc cụ: ưu điểm, nhược điểm, phù hợp với ai, màu sắc và giá tham khảo.
- So sánh tối đa 3 nhạc cụ cạnh nhau và xem lại lịch sử so sánh.
- Nút trái tim để lưu nhạc cụ yêu thích.
- Hộp "Bạn đang tìm nhạc cụ như thế nào?" giúp lọc theo loại, dòng đàn, thương hiệu và khoảng giá.
- Cẩm nang chọn đàn cho người mới, đổi theo loại nhạc cụ đang chọn.

### Ghi chú kỹ thuật
- Header dính một hàng: tên web, ô tìm kiếm, menu (menu ☰ chỉ đổi ở màn hình dưới 768px). (`index.html` header; `styles.css` [2], [12])
- Mọi kích thước co giãn theo cửa sổ bằng `clamp()`. (`styles.css` [1] đến [6])
- Tiêu đề "Hiểu rõ nhạc cụ trước khi chọn mua", các phần ngăn bằng đường kẻ. (`index.html`; `styles.css` [3])
- Nút nổi "Bạn đang tìm nhạc cụ như thế nào?" (điện thoại hiện "Tìm đàn") và nút ^ lên đầu trang. (`styles.css` [4], [10])
- Footer hai cột: Giới thiệu và Lưu ý, kèm dòng bản quyền. (`index.html` footer; `styles.css` [11])
- Chip lọc theo loại, nút Yêu thích, 7 kiểu sắp xếp, phân trang 15 thẻ mỗi trang. (`script.js` mục 5; `styles.css` [5])
- Thẻ sản phẩm gọn (ảnh, tên, dòng đàn, mô tả, phù hợp với, "Giá tham khảo", Xem chi tiết, ô So sánh). Thẻ không có link mua. (`script.js` `veCard`; `styles.css` [6])
- Hộp Xem chi tiết: ảnh, ưu và nhược điểm, phù hợp với, màu sắc, giá và nút "Link mua" (chỉ hiện khi có link thật). (`script.js` `moChiTiet`, `nutNoiBan`; `styles.css` [6])
- Chip màu tô màu thật, hỗ trợ 2 màu bằng `+` (chuyển màu mượt), chữ tự đổi đen hoặc trắng. (`script.js` `MAU_SAC`, `veMau`; `styles.css` `.mau-item`, `.mau-to`)
- So sánh tối đa 3 nhạc cụ, có lịch sử so sánh (mở lại bằng nút So sánh, lọc theo chip, hiện 3 dòng rồi cuộn). Bảng so sánh gồm: Loại, Dòng đàn, Thương hiệu, Giá tham khảo, Màu sắc, Ưu điểm, Nhược điểm, Phù hợp với, nút Link mua. (`script.js` mục 6, `moSoSanh`)
- Yêu thích lưu bằng `localStorage`. (`script.js` `veTim`, mục 8)
- Hộp gợi ý: lọc Loại, Dòng đàn, Thương hiệu, Khoảng giá. Đã bỏ lọc "Tình trạng". (`index.html` `#gy-dialog`; `script.js` mục 7)
- Cẩm nang chọn đàn đổi theo loại đang chọn. (`script.js` mục 2, `HUONG_DAN`)
- Sản phẩm đọc từ Google Sheets (CSV công bố lên web), có thông báo khi đang tải hoặc tải lỗi. Các cột: `capNhat, id, ten, loai, nhanh, hang, gia, moTa, uu, nhuoc, anh, link, phuHop, mau`. (`script.js` `LINK_BANG`, `docCSV`, `taoDanhSach`, `taiDuLieu`)
- Ngày "cập nhật lần cuối" lấy từ cột `capNhat` mới nhất, `NGAY_CAP_NHAT` chỉ là ngày dự phòng. (`script.js` mục 10, `hienNgay`)
- Đã sửa lỗi: bỏ tick "So sánh" bên ngoài thì ô tick trong hộp gợi ý cũng được bỏ theo.
- Dữ liệu sản phẩm cần được đối chiếu lại giá và thông số với nguồn chính thức. Link affiliate đang để `#` vì Accesstrade chưa duyệt, nên chưa có nút "Link mua".
