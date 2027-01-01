# Prompt 04 — Kế hoạch khung Flutter

**Goal:** Dựng client demo Flutter theo trang chủ đã duyệt, bản địa hóa Việt/Anh/Nhật và kiểm chứng local.

**Architecture:** Tổ chức theo feature; `go_router` quản lý URL, `ChangeNotifier` quản lý thiết lập/phiên demo trong bộ nhớ. Repository và HTTP client được truyền vào, không gọi provider dịch/auth/ảnh thật.

**Tech Stack:** Flutter stable/Dart, Material, go_router, http; bản địa hóa ARB + gen-l10n. Phiên bản thực tế sẽ ghi theo SDK và lockfile resolver thành công.

**Spec:** Prompt 04 trong `BO_PROMPT_CODEX_TRANSLATED_APP.md`, `docs/DECISIONS.md`, ảnh đen chủ đạo đã duyệt.

## Ràng buộc

- Chỉ Prompt 04, không sửa backend/schema, không làm auth/chat thật hoặc Prompt 05.
- Giữ desktop: sidebar, search/ngôn ngữ, inbox, hồ sơ; mobile: luồng nút đã duyệt. Đen chủ đạo, trắng/đỏ làm điểm nhấn; bổ sung theme sáng theo Prompt 04.
- Chỉ chuỗi giao diện bản địa hóa; nội dung người dùng/demo giữ nguyên. Ngôn ngữ nhận tin demo không tự đổi theo ngôn ngữ giao diện.
- Demo có nhãn, state chỉ trong RAM, không xác nhận gửi/lưu thật. Production không được âm thầm dùng repository giả; cấu hình thật thiếu phải bị từ chối.
- Không commit/push, không sửa PATH/máy hoặc database.

## Điểm kiểm tra cần ưu tiên

1. 320/390/768/1440px và text scale lớn: các nút còn truy cập được, không overflow.
2. Chuyển vi/en/ja không đổi tên/username/nội dung tin hoặc snapshot ngôn ngữ nhận tin.
3. Điều hướng trực tiếp/back, đăng xuất/đổi tài khoản demo không để hiển thị lại phiên cũ.
4. Cấu hình production/demo/API URL sai bị từ chối, HTTP lỗi không lộ body nhạy cảm.
5. Mọi thao tác chưa tích hợp phải ghi rõ trạng thái demo/chưa khả dụng, không tạo cảm giác đã gửi/đã xác minh thật.

## Công việc và nghiệm thu

- [x] Chuẩn bị SDK riêng nếu tải được; tạo `apps/client`, cấu hình phụ thuộc và lockfile thật, platform scaffold không ghi đè file sẵn có.
- [x] Viết test cấu hình/repository và widget cho locale, phiên demo, router, kích thước màn hình; chạy trước và ghi nhận kết quả thật.
- [x] Tạo `lib/core/{config,network,theme,widgets}`, `lib/l10n`, `lib/features/{home,chat,people,profile,auth,settings}`, `lib/app`.
- [x] Dựng trang chủ theo mẫu và khung login/onboarding/chat/search/profile/settings; trạng thái demo rõ, bộ icon viền nhất quán.
- [x] Chạy gen-l10n, formatter, analyze, 14 unit/widget test, build web và kiểm tra bản build trong Chrome. Suite Chrome của Flutter bị runner stalled, ghi riêng chưa đạt; native còn thiếu toolchain.
- [x] Ghi hướng dẫn `docs/CLIENT_DEVELOPMENT.md`, cập nhật quyết định/tiến độ/môi trường, báo cáo `reports/04_FLUTTER_FOUNDATION_REPORT.md`.

Người dùng đã yêu cầu thực hiện phần tiếp theo và duyệt thiết kế; triển khai trực tiếp trong phiên này. Không yêu cầu duyệt lại kế hoạch hoặc commit theo ví dụ skill.
