# 🎶 Nhạc Cụ Của Tôi

Trang web tĩnh giúp người mới ở Việt Nam **tra cứu và so sánh nhạc cụ**: giới thiệu, đặc điểm, ưu nhược điểm, so sánh và cẩm nang chọn đàn. Link mua hàng (affiliate) chỉ là phần phụ, để người xem mua cho tiện.

- Trang web: https://nhac-cu-cua-toi.huuphucday.workers.dev
- Phiên bản hiện tại: xem [UPDATE.md](UPDATE.md)

---

## 1. Tính năng

- Tra cứu theo loại (Piano, Keyboard, Violin, Guitar, Bass, Drum), tìm kiếm trên header, sắp xếp (giá, tên, thương hiệu, dòng đàn).
- Thẻ sản phẩm gọn, bấm **Xem chi tiết** để xem ảnh, ưu và nhược điểm, phù hợp với ai, màu sắc, giá tham khảo và nút **Xem nơi bán**.
- **So sánh** tối đa 3 nhạc cụ, có **lịch sử so sánh** (mở lại được).
- **Yêu thích** (thả tim), lưu trên trình duyệt của người xem.
- Nút nổi **"Bạn đang tìm nhạc cụ như thế nào?"**: lọc theo loại, dòng đàn, thương hiệu, khoảng giá.
- **Cẩm nang chọn đàn** đổi theo loại đang chọn.
- Phân trang 15 thẻ mỗi trang. Giao diện co giãn theo cửa sổ, dùng tốt trên điện thoại.

## 2. Cấu trúc thư mục

```
index.html   khung trang (header, các phần, hộp thoại, footer)
styles.css   giao diện, màu sắc, bố cục
script.js    chức năng: tải dữ liệu, lọc, so sánh, yêu thích...
favicon.png, favicon-512.png, apple-touch-icon.png   logo trên tab
hinh_piano/ ...   thư mục ảnh sản phẩm (nếu dùng ảnh trong repo)
README.md    file này
UPDATE.md    nhật ký các phiên bản
```

Mục lục nằm ở đầu `styles.css` và `script.js`. Dùng Ctrl+F theo số mục (ví dụ `[6]` hoặc `6.`) để tìm nhanh.

## 3. Dữ liệu sản phẩm (Google Sheets)

Sản phẩm **không nằm trong code**. Chúng nằm ở Google Sheets (tab `san-pham`), đã "Công bố lên web" dạng CSV. `script.js` đọc bảng này qua hằng số `LINK_BANG` mỗi khi mở trang. Muốn thêm hay sửa sản phẩm thì sửa trên Sheets, **không cần commit**.

Dòng đầu của bảng là tên cột, không được đổi:

| Cột | Ý nghĩa | Ghi chú |
|---|---|---|
| `id` | Mã sản phẩm | Không trùng nhau |
| `ten` | Tên sản phẩm | |
| `loai` | Loại | `piano`, `keyboard`, `violin`, `guitar`, `bass`, `trong` |
| `nhanh` | Dòng đàn | Phải trùng tên trong `NHANH` ở `script.js` |
| `hang` | Thương hiệu | Phải trùng tên trong `HANG` ở `script.js` |
| `gia` | Giá tham khảo (giá sàn) | Số tiền, ví dụ `12900000` |
| `moTa` | Mô tả ngắn | Hiện trên thẻ |
| `uu` | Ưu điểm | Nhiều ý ngăn bằng dấu `;` |
| `nhuoc` | Nhược điểm | Nhiều ý ngăn bằng dấu `;` |
| `anh` | Ảnh | Link `https://...` hoặc đường dẫn trong repo (`hinh_piano/yamaha-p45.jpg`). Để trống thì dùng biểu tượng |
| `link` | Link affiliate | Chưa có thì ghi `#` (nút "Xem nơi bán" sẽ tự ẩn) |
| `phuHop` | Phù hợp với ai | Để trống thì không hiện |
| `mau` | Màu sắc | Xem mục 4 |
| `capNhat` (tùy chọn) | Ngày cập nhật sản phẩm | Dạng `2026-12-18`, ô định dạng "Văn bản thuần túy". Chỉ có tác dụng khi `script.js` đã có phần ngày tự động |

Dòng thiếu `id`, `ten`, `loai`, `gia` hoặc trùng `id` sẽ bị bỏ qua và báo trong Console (F12). Sau khi sửa Sheets, Google cần vài phút để cập nhật bản công bố.

## 4. Cách ghi màu

- Các màu thường gặp ghi bằng tên tiếng Việt, ngăn bằng `;`: `Đen; Trắng; Đỏ`. Bảng có sẵn: Đen, Trắng, Đỏ, Xanh dương, Xanh lá, Vàng, Cam, Hồng, Tím, Nâu, Xám, Bạc, Vàng đồng, Kem, Gỗ.
- Một cây đàn có 2 màu thì nối bằng `+`: `Đỏ + Đen` (hiện chip chuyển màu mượt).
- Màu lạ thì ghi kèm mã màu: `Xanh ngọc:#1abc9c` hoặc `Đỏ đen:#d62828+#222222`.
- Màu không có trong bảng và không kèm mã thì chip hiện chữ thường, không tô màu.
- Muốn thêm tên màu mới vào bảng: thêm một dòng vào `MAU_SAC` trong `script.js` (tên viết thường, không dấu).

## 5. Chỉnh sửa và đăng

1. Sửa code trong OneCompiler (hoặc trực tiếp trên máy), thử bằng nút Run.
2. Chép 3 file `index.html`, `styles.css`, `script.js` sang GitHub, **commit cả 3 cùng lúc**.
3. Cloudflare tự triển khai sau 1 đến 2 phút. Nếu mở web vẫn thấy bản cũ thì bấm Ctrl+F5.
4. Ghi lại thay đổi vào `UPDATE.md`.

Các chỗ hay chỉnh:

| Muốn đổi | Sửa ở đâu |
|---|---|
| Màu cả web | `styles.css`, mục [1], khối `:root` |
| Chữ nút mua ("Xem nơi bán") | `script.js`, mục 1, `CHU_NUT_MUA` |
| Ngày "cập nhật lần cuối" | `script.js`, mục 1, `NGAY_CAP_NHAT` (chỉ sửa khi đã kiểm tra lại giá) |
| Số thẻ mỗi trang, số sản phẩm so sánh tối đa | `script.js`, mục 3, `SO_THE_MOI_TRANG`, `TOI_DA_SO_SANH` |
| Thêm loại nhạc cụ, dòng đàn, thương hiệu | `script.js`, mục 1: `LOAI`, `NHANH`, `HANG` |
| Nội dung Cẩm nang | `script.js`, mục 2, `HUONG_DAN` |
| Cột trong bảng so sánh | `script.js`, mục 6, mảng `dong` trong `moSoSanh` |
| Chữ ở footer, tiêu đề trang | `index.html` |

## 6. Lưu ý

- **Dữ liệu giá và thông số là dữ liệu mẫu**, cần đối chiếu lại với Shopee và trang hãng trước khi đăng chính thức. Khi kiểm tra lại giá thì cập nhật ngày.
- Link affiliate dùng `rel="sponsored noopener noreferrer"` và mở ở tab mới. Footer có ghi rõ trang có link affiliate.
- Không đặt API key hay mật khẩu trong code, vì web chạy hoàn toàn ở phía người xem.
- Dữ liệu yêu thích và lịch sử so sánh chỉ lưu trên trình duyệt của từng người xem (`localStorage`).
- Không dùng GitHub Pages để chạy trang này vì điều khoản của GitHub Pages không cho phép trang thương mại. Trang đang chạy trên Cloudflare, còn GitHub chỉ lưu code.

## 7. Việc còn lại

- Chờ Accesstrade duyệt (chiến dịch Shopee Việt Nam), sau đó dán link affiliate vào cột `link`.
- Kiểm tra lại giá, thông số và thay dữ liệu mẫu bằng dữ liệu thật.
- Bổ sung ảnh sản phẩm và các loại nhạc cụ mới (kèn, sáo...).
