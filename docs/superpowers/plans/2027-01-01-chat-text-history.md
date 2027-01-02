# Prompt 09 — API tin chữ và lịch sử

**Goal:** Lưu tin chữ, job/outbox cùng transaction; lịch sử chỉ dành thành viên, không gọi dịch.
**Architecture:** Dùng ContactPolicyService và khóa cặp hiện có, thêm khóa gửi cấp tài khoản để đồng bộ dedupe/rate. Trigger PostgreSQL chụp settings và cấp sequence. Cursor danh sách ký gắn actor/scope; lịch sử keyset sequence độc quyền.
**Tech Stack:** NestJS/TypeORM/PostgreSQL, không dependency mới.
**Spec:** BO_PROMPT_CODEX_TRANSLATED_APP.md Prompt 09; API_CONTRACT; quyết định người dùng 09.

## Ràng buộc

- Chỉ backend 09, không worker/realtime 10, không Google/SMS thật; không commit/push.
- Giữ nguyên Unicode hợp lệ, tối đa 2.000 scalar; 30 tin mới/60 giây/account, replay không tính.
- Thành viên giữ quyền đọc lịch sử sau block/decline/unfollow; peer profile null khi block. Không tự xóa/dịch lại.
- Giữ migration cũ, chỉ migrate database test ngẫu nhiên; không sửa .env.

## Review focus

- Retry cùng ID khác conversation phải conflict trước khi mất quota pending.
- Chờ khóa settings/session không được vượt guard sau revoke.
- Rollback outbox phải trả lại sequence, quota và toàn bộ message/job.
- Cursor không bị lặp khi có tin mới, bigint không mất độ chính xác.
- Block không lộ profile, bản dịch chỉ trả cho recipient; lỗi không lộ nội dung.

## Thực hiện trực tiếp trong phiên theo phạm vi người dùng đã giao

- [x] Viết integration PostgreSQL/HTTP fail trước route; kiểm thử validation Unicode và history cursor.
- [x] Migration thêm messageVersion/grant immutable và index rate; ghi outbox metadata không sao chép nội dung chat.
- [x] Message controller/service/projection: create/get/list/history/single/send; ack sau commit.
- [x] Test race/dedupe/rollback/settings/quota/phân quyền; sửa lỗi liên quan, chạy hồi quy.
- [x] Cập nhật contracts/decisions/status/hướng dẫn và báo cáo mốc bằng kết quả thực tế.
