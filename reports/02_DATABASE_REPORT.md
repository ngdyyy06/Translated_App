# Báo cáo nghiệm thu database — Prompt 02

Ngày nghiệm thu: 31/12/2026. Trạng thái tại mốc nghiệm thu: **DONE_VERIFIED (local)**.

## Phạm vi hoàn thành

- SQL migration TypeORM trên PostgreSQL 18.6 UTF-8/UTC tạo 17 bảng nghiệp vụ, cùng các khóa chính, khóa ngoại, ràng buộc, chỉ mục và trigger.
- Chuẩn hóa username Unicode duy nhất; ID tài khoản cố định; follow/block và cặp chat riêng không lặp.
- Gán thứ tự tin nhắn nguyên tử, chống yêu cầu gửi trùng; giữ snapshot ngôn ngữ và phiên bản thiết lập.
- Cấu trúc ảnh riêng tư, mốc nhận/đọc, job dịch, outbox, usage và báo cáo người dùng.
- Seed ba tài khoản giả và một hội thoại trong database test riêng, không gọi dịch vụ thật.

## Kết quả kiểm tra

| Kiểm tra | Kết quả |
|---|---|
| Build TypeScript | PASS |
| Migration trên database trống và chạy lại | PASS |
| Kiểm thử database PostgreSQL thật (bao gồm rollback/up test-only) | 13/13 PASS |
| Unit test nền tảng | 28/28 PASS |
| HTTP e2e nền tảng | 2/2 PASS |
| Dọn database test được tạo riêng | PASS |

Các kiểm tra bao gồm tranh chấp username, chống gửi trùng đồng thời, thứ tự tin, khóa ngoại, snapshot khi đổi ngôn ngữ, rollback message/job/outbox, quyền sở hữu ảnh và cursor nhận/đọc. Không tự áp migration hoặc seed lên database phát triển; dữ liệu và cấu hình riêng giữ nguyên.

## Tài liệu và giới hạn

- [Mô hình dữ liệu nội bộ](../docs/DATA_MODEL.md).
- Migration: apps/api/src/database/migrations/1798675200000-InitialChatSchema.ts.
- Lệnh kiểm tra: npm run db:test và npm run verify:local.
- Chưa triển khai auth, API, xử lý chat, worker hoặc provider; các lựa chọn sản phẩm chưa chốt vẫn để mở. Yêu cầu PostgreSQL 18+ là lựa chọn kỹ thuật để chuẩn hóa Unicode.
- Schema.sql và ERD đầy đủ sẽ bàn giao một lần khi dự án hoàn chỉnh, không phải ở mốc này.
