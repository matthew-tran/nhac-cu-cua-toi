# 🎶 Nhạc Cụ Của Tôi

Web tra cứu và so sánh nhạc cụ cho người mới bắt đầu tại Việt Nam: piano, keyboard, violin, guitar, bass và trống.

**Xem web:** [https://nhac-cu-cua-toi.<tên>.workers.dev](https://nhac-cu-cua-toi.huuphucday.workers.dev/)

> ⚠️ Dự án đang hoàn thiện. Giá và thông tin sản phẩm hiện là **dữ liệu mẫu**, chưa được đối chiếu với sàn bán. Link mua hàng chưa được gắn.

## Tính năng

- Tìm theo tên, loại, thương hiệu hoặc nhánh (gõ không dấu cũng được)
- Lọc theo loại nhạc cụ, sắp xếp theo giá hoặc tên
- So sánh tối đa 3 sản phẩm
- Gợi ý nhanh theo loại, nhánh, thương hiệu, tình trạng và khoảng giá
- Hướng dẫn "Cách chọn mua" cho từng loại
- Giao diện dùng được trên điện thoại và máy tính

## Công nghệ

HTML, CSS và JavaScript thuần. Không framework, không backend, không cần build.

## Cấu trúc

| File | Nội dung |
|---|---|
| `index.html` | Khung trang |
| `styles.css` | Giao diện, màu sắc (đổi ở `:root`) |
| `script.js` | Dữ liệu sản phẩm và chức năng |

## Chạy trên máy

Tải repo về, đặt 3 file cùng một thư mục rồi mở `index.html` bằng trình duyệt.

## Thêm sản phẩm

Trong `script.js`, copy một khối `{ ... }` trong mảng `nhacCu` rồi sửa nội dung:

- `id`: không trùng với sản phẩm khác
- `loai`: trùng một khóa trong `LOAI`
- `nhanh`, `hang`: trùng đúng tên trong `NHANH`, `HANG`
- `tinhTrang`: `'Mới'` hoặc `'Đã qua sử dụng'`
- `gia`: số nguyên, không dấu chấm
- `anh`: link ảnh, để `''` thì dùng icon
- `link`: link affiliate

Sau khi kiểm tra lại giá, nhớ cập nhật `NGAY_CAP_NHAT`.

## Triển khai

Web chạy trên Cloudflare, tự cập nhật khi commit lên GitHub.

## Affiliate

Trang dùng link affiliate: khi bạn mua qua link, mình có thể nhận một khoản hoa hồng nhỏ, giá bạn trả không đổi.
