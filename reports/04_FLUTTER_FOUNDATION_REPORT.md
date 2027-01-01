# Nghiệm thu Prompt 04 — Khung Flutter

Ngày: 01/01/2027. Trạng thái: **DONE_VERIFIED — local, UI/demo và web trên Chrome**. Chưa tích hợp tài khoản/chat/provider thật, chưa nghiệm thu bản native. Người dùng đã duyệt ảnh đen chủ đạo và yêu cầu làm bước tiếp theo; không thực hiện Prompt 05.

## Kết quả

- Tạo `apps/client` bằng Flutter/Dart với cấu trúc theo tính năng, URL router, state locale/theme/phiên demo và lớp HTTP inject được trong test.
- Trang chủ giữ sidebar, tìm kiếm/ngôn ngữ, inbox, cột hồ sơ trên desktop; một cột và điều hướng đáy trên mobile. Có chat, tìm người, following/followers, profile, settings, login và onboarding minh họa.
- Dark mặc định theo bản duyệt; có light/system trong cài đặt. Icon viền từ bộ Cupertino thực, không dùng ảnh icon sinh bằng AI. Avatar là placeholder chữ viết tắt.
- Chuỗi giao diện vi/en/ja từ ARB/gen-l10n. Đổi locale không đổi nội dung người dùng hoặc snapshot ngôn ngữ nhận tin demo. Không dịch menu/hồ sơ qua API.
- Demo có nhãn; thao tác gửi/follow/ảnh báo chưa tích hợp, không giả xác nhận lưu bền vững. Login Google/phone chưa khả dụng. Profile chỉ sửa RAM trong phiên demo.
- Production từ chối demo, URL thiếu/không HTTPS/chứa credentials/query/fragment; không âm thầm chuyển sang repo giả. Đây chưa phải client production đủ tính năng để phát hành.
- SDK Flutter 3.50.4/Dart 3.14.4 ở `.local/toolchains/flutter` trên D; pub cache `.local/pub-cache` trên D. Không đổi PATH hoặc cấu hình toàn máy. Wrapper `scripts/client-flutter.ps1` chạy từ thư mục gốc.

## Kiểm chứng thực tế

| Kiểm tra/lệnh | Kết quả và giới hạn |
|---|---|
| `flutter --version`, exact tag SDK | Flutter 3.50.4, Dart 3.14.4; tag `3.50.4`, ref `fd84ba6db81a704a5cc59ea539c3ecc244c930b3`. |
| `flutter pub get` | Exit 0, sinh lockfile resolver thật. Phiên bản trực tiếp exact, không thêm thư viện state/ORM hoặc provider. |
| `flutter gen-l10n` | Exit 0, đủ ba bộ tài nguyên. |
| `dart format --output=none --set-exit-if-changed apps/client/lib apps/client/test` | Exit 0; 23 file, 0 thay đổi sau lần format cuối. |
| `flutter analyze` | Exit 0, không issue sau sửa import đúng package standalone. |
| `flutter test --reporter expanded` | **14/14 PASS**, exit 0 ở lần cuối: cấu hình production, repo giả, HTTP client, reset phiên, locale, route/chat/logout, theme/follow và layout 320/390/768/1440px với scale chữ 1.5. |
| `flutter build web --debug --no-web-resources-cdn --no-wasm-dry-run` | Exit 0, bản cuối build thành công. Artifact `apps/client/build/web`. |
| Chrome qua Playwright CLI, bản build local | Trang chủ ở 1440×1000 và 390×1100, mở messages/chat, bản gốc, draft, logout xác nhận và Back redirect về login, demo onboarding → home; locale vi → en → ja → vi giữ nguyên tên/nội dung tin. Console bản build **0 errors, 0 warnings** khi kiểm tra. |
| `flutter test --platform chrome` | **BLOCKED_EXTERNAL ở runner**, không tính pass: runner DDC khởi động nhưng iframe JS stalled; diagnostic chính Flutter báo `Iframe JS Execution Stalled`, test không load. Đã dừng đúng runner và tiến trình con của lần kiểm tra. Không chứng minh nguyên nhân gốc trong SDK; không sửa SDK hoặc tắt assertion để che lỗi. Bản build chạy độc lập trong Chrome đã kiểm tra riêng ở dòng trên. |
| `flutter doctor -v` | Chrome dùng được. Không thêm PATH có chủ đích. Android thiếu cmdline-tools/license status chưa xác nhận; Windows thiếu bộ C++/CMake/Windows SDK; iOS/macOS/Linux chưa có môi trường build tương ứng. |
| `git diff --check` | Exit 0; không stage/commit/push. Backend/schema/dữ liệu không đổi; không chạy lại DB/backend suite vì không sửa các phần đó. |

Các lỗi đã xử lý trong phạm vi: cú pháp widget, import localization/Cupertino deprecated, lớp Material cho ink của ListTile, badge giãn hết chiều ngang và overflow logo/sidebar khi phóng chữ. Test đầu có lỗi đã được giữ đúng là lỗi; chỉ ghi pass sau khi chạy lại.

## Ảnh từ app chạy thật

- [Desktop 1440×1000](assets/04-home-desktop.png)
- [Mobile 390×1100](assets/04-home-mobile.png)
- [Ảnh thiết kế đã duyệt](../docs/design/home-approved-dark.png)

Ảnh app là screenshot bản build trong Chrome, không phải ảnh sinh mô phỏng. Font/chi tiết platform có thể khác ảnh concept; avatar dùng chữ viết tắt, không dùng ảnh thật. Có thanh nhãn demo để phân biệt chức năng minh họa.

## Giới hạn và bàn giao

- Chưa có auth Google/OTP, xác minh provider, backend follow/chat, Socket.IO, dịch NMT, upload ảnh, lưu offline hoặc push. Các mục đó không thuộc Prompt 04.
- Reset state demo không tương đương thu hồi phiên auth hoặc chứng nhận dọn sạch DOM/browser cache. Chưa dùng cho tài khoản thật. Đặc biệt auth/cache isolation cần kiểm thử trước các bước tích hợp tương ứng.
- Font CJK fallback trong web có thể tải từ Google Fonts CDN; không khẳng định chạy offline hoàn chỉnh.
- Các thư mục platform là scaffold, không phải bằng chứng đã hỗ trợ native. Android/Windows chưa build; iOS/macOS chưa kiểm chứng vì không có macOS/Xcode; Linux chưa build. Chưa cài workload toàn máy hoặc tự chấp nhận license Android.
- Định danh package và launcher icon là placeholder phát triển, không chốt bộ nhận diện phát hành hoặc thứ tự phát hành.
- Hướng dẫn chạy: [CLIENT_DEVELOPMENT.md](../docs/CLIENT_DEVELOPMENT.md). Bước tiếp theo **chỉ khi được giao** là 05; các quyết định provider/quota và quyền nghiệp vụ chưa được tự chốt.
