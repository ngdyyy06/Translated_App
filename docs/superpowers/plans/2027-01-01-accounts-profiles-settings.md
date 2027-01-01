# Prompt 07 — Tài khoản, hồ sơ và ngôn ngữ backend

**Goal:** API onboarding/hồ sơ/settings có phân quyền, unique username PostgreSQL và settings version đồng bộ cấp account.

**Architecture:** Account controller/service sau SessionGuard 05; PostgreSQL là nguồn dữ liệu. GET me join profile/settings trong một statement; mutation transaction có kiểm tra account/session. Settings dùng row lock và expectedSettingsVersion, tương thích trigger snapshot message hiện có.

**Tech Stack:** NestJS/TypeScript, TypeORM SQL transaction, PostgreSQL 18; không dependency/provider mới.

**Spec:** Prompt 07, kế hoạch §4.1/5.2/7, C03/C10/C11, hợp đồng HTTP §3. P03/P04/P05 đang hỏi trước khi đóng cứng policy.

## Ràng buộc

- Chỉ backend 07; không Flutter, search/follow/block API 08, avatar upload, worker dịch hoặc provider thật.
- Bảo toàn thay đổi 05–06 chưa commit; không stage/commit/push, không migration/seed DB phát triển.
- Hồ sơ lưu nguyên văn sau validation; normalized username chỉ do PostgreSQL sinh, không dịch hoặc tạo job khi đọc/sửa profile/settings.
- Chỉ vi/en/ja, hai trường ngôn ngữ riêng; không tự quyết UI default khi P04 chưa trả lời.

## Ưu tiên kiểm tra

1. A không sửa B bằng ID trong body/query/route; active session/account cần kiểm tra lại khi mutation chờ lock.
2. Onboarding đồng thời/same username: một commit, rollback không dở dang profile/settings; bắt đúng unique constraint, không giấu lỗi SQL khác.
3. Unicode/emoji/NFD và khoảng trắng hợp lệ giữ nguyên; không nhận surrogate lẻ hoặc NUL không lưu được ở PostgreSQL.
4. Version là decimal int64 string, stale conflict, no-op không tăng; hai thiết bị cùng version chỉ một update khi dữ liệu khác.
5. Settings update cạnh tranh message snapshot cả hai thứ tự: tin cũ bất biến, tin mới dùng version đã commit; không job/API dịch phát sinh từ profile/settings.

## Thực hiện trực tiếp

- [x] Đọc source/schema/contracts; người dùng đã đồng ý cả ba quy tắc P03/P04/P05, ghi vào DECISIONS trước triển khai phần phụ thuộc.
- [x] Test HTTP me/settings trên PostgreSQL fail trước implementation; account read/settings/version + phân quyền đã đạt.
- [x] Test onboarding/profile/username fail khi chưa có route; validation + transaction + lỗi domain theo policy đã chốt đạt.
- [x] Đồng thời, rollback, Unicode, snapshot và bảo mật đạt; test phiên bị revoke trong lúc chờ settings đã bắt lỗi, sửa và chạy lại green, hồi quy 05–06 đạt.
- [x] DTO/hợp đồng/hướng dẫn, build/unit/contracts/auth/db/verify:local đạt; cập nhật tiến độ và báo cáo 07. Không bắt đầu 08.
