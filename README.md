# 💌 Thiệp Mời Lễ Thành Hôn (Troll Bạn Bè)

Website thiệp mời đám cưới giả 2 lớp giao diện (HTML, CSS, JavaScript thuần), tối ưu cho điện thoại Android & iPhone và sẵn sàng triển khai miễn phí trên **GitHub Pages**.

## Cấu trúc dự án

- `index.html` – Giao diện lớp 1 (thiệp cưới sang trọng) & Open Graph meta tags.
- `styles.css` – Giao diện responsive ưu tiên mobile, hiệu ứng mở phong bì, đếm ngược và màn hình troll.
- `app.js` – Xử lý mở phong bì, đếm ngược 3 giây, phát âm thanh troll, pháo giấy, emoji rơi và chia sẻ link.
- `assets/og-wedding-preview.jpg` – Ảnh xem trước Open Graph kích thước `1200 × 630` pixel.
- `assets/wedding-bg.jpg` – Ảnh nền thiệp cưới (bướm vàng & hoa lãng mạn).
- `assets/meme-troll.jpg` – Ảnh meme hài hước cho lớp giao diện troll.
- `assets/troll-sound.wav` – Âm thanh troll nội bộ, tự phát sau khi người dùng bấm mở thiệp.
- `.nojekyll` – Đảm bảo GitHub Pages phục vụ toàn bộ file tĩnh nguyên vẹn.

## Lưu ý khi chia sẻ link qua Messenger / Zalo / Facebook

Để ảnh xem trước hiển thị chuẩn nhất trên mọi nền tảng mạng xã hội sau khi deploy, bạn có thể thay đường dẫn `og:image` trong `index.html` thành URL đầy đủ:

```html
<meta property="og:image" content="https://<ten-github-cua-ban>.github.io/<ten-repo>/assets/og-wedding-preview.jpg" />
```
