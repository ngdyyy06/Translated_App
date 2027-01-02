# Nghiệm thu Prompt 08 — Contacts và quyền liên hệ

Ngày 01/01/2027. **DONE_VERIFIED — backend local, PostgreSQL thật, auth fixture development/test.** Người dùng đã duyệt cả ba câu hỏi P01 trong lượt này. Không nghiệm thu gửi tin/ảnh/realtime business, provider thật hoặc UI ở mốc 08.

## Kết quả

- Search username chuẩn hóa PostgreSQL, prefix literal, phân trang keyset/cursor ký đúng actor/query. Public profile và follower/following lọc active/onboarded/block hai chiều, không phone/identity/private object key hoặc tự dịch hồ sơ.
- Follow/unfollow và block/unblock idempotent, không self/duplicate. Block xóa follow hai chiều, hủy accepted grant và chặn liên hệ; unblock không khôi phục. Chỉ owner xem danh sách mình block, profile bị ẩn trả null. History giữ nguyên, chưa tự quyết read/download.
- Request mỗi chiều một row bền vững; mutual follow direct, accepted cho hai chiều và giữ sau unfollow. Pending một tin chữ mỗi chiều, không ảnh. Decline chỉ recipient mở lại hoặc mutual consent. Không tự direct chỉ vì client mở request; POST request không gửi tin.
- Recipient accept/decline cần expectedRequestVersion; stale 409, replay cùng transition an toàn. Version invalidates khi block/mutual thay đổi; stale accept sau block/unblock không phục hồi grant. Slot reset bởi consent accept/mutual, không reset do open/replay/unblock.
- ContactPolicyService dùng pair advisory lock/users SHARE/session recheck và live state chung; quota reserve/write cùng transaction, rollback và concurrency đúng. Pending receive kiểm tra sender/version authority, gồm sự kiện self cho thiết bị khác; event epoch cũ sau block/unblock không qua guard dù đã có pending mới.

## File và hợp đồng

- [Policy](../apps/api/src/contacts/contact-policy.service.ts), [service](../apps/api/src/contacts/contact.service.ts), [controller](../apps/api/src/contacts/contact.controller.ts), cursor/validation/types/domain error.
- [Migration 08](../apps/api/src/database/migrations/1798768800000-ContactRequests.ts): thêm contact_requests, unique conversation/requester, FK hai member, CHECK counter/version. Hiện bốn migration/22 bảng; member request_state legacy không làm authority.
- [HTTP test](../apps/api/test/database/contacts.mjs), [policy/concurrency test](../apps/api/test/database/contact-policy.mjs), unit validation và DTO/typechecks.
- [Hướng dẫn](../docs/CONTACTS_BACKEND.md), [API](../docs/API_CONTRACT.md), [realtime dependency](../docs/REALTIME_CONTRACT.md), [quyết định](../docs/DECISIONS.md), [tiến độ](../docs/IMPLEMENTATION_STATUS.md).

12 route runtime của 08 gồm search/profile/followers/following, follow/unfollow, block/unblock/list blocks, open/list request và request decision. Thêm POST /me/message-requests riêng để khởi tạo metadata/conversation skeleton, chưa thực hiện POST/list/send/history API conversation của 09. DTO request riêng không giả làm Message/ConversationSummary có preview/receipt/unread.

## Bằng chứng kiểm chứng

Môi trường Node 26.14.0, TypeORM 1.1.4, PostgreSQL 18.6 UTF8/UTC, HTTP local. Không mock PostgreSQL hoặc gọi provider thật mặc định.

| Lệnh | Kết quả |
|---|---|
| npm run db:test | Exit 0, 19/19 nhóm; bốn migration từ rỗng/repeat/down/up, 05–07 hồi quy, contacts HTTP và locked policy concurrency |
| npm test | Exit 0, 35/35 unit |
| npm run test:contracts | Exit 0, 11/11 + hai negative check mới cho version bắt buộc/permission server-owned |
| npm run test:auth | Exit 0, 4 PASS + 1 Google smoke thật SKIP |
| npm run verify:local | Exit 0, build/35 unit/TypeORM UTF8/2 HTTP e2e |
| npm ls --depth=0 | Exit 0 |
| git diff --check | Exit 0 |

Test quan trọng: cursor tamper/expired/cross actor/query/endpoint/token confusion; literal underscore và Unicode NFC/casefold legacy; thông tin private bị loại; follow/block hai chiều và race; pending slot đồng thời chỉ một commit; slot rollback khi storage callback lỗi; block/unblock không bypass quota/decline; chỉ recipient quyết định; stale accept/event epoch; message count không giảm khi block; waiter thấy block/session revoke sau khi nhận pair lock; FK/member/self/max slot ở DB. Test mới đã có fail trước implementation; các lỗi policy receive/replay phát hiện trong kiểm thử đã được sửa và chạy lại đạt.

## Phạm vi và phụ thuộc còn lại

- Method authorize send/image/receive được kiểm tra bằng transaction và SQL fixture; chưa có HTTP send/history, upload/download hoặc business Socket.IO transport. 09–10 phải dedupe trước reserve và lưu requestId/version grant cùng message/event authority; không lấy version mới để hợp thức hóa event cũ. 10 vẫn phải kiểm membership/message visibility/thu hồi/outbox/feed; 17 recheck quyền ảnh đúng thao tác.
- Quyền đọc/tải history và retention còn mở, không suy ra từ direct hoặc tự xóa nội dung. Profile public trong app cần session; cursor là handle metadata public có chữ ký, không credential hoặc dữ liệu mã hóa bí mật.
- Không dependency mới/Redis/queue/provider; CONTACT_PENDING_TEXT_LIMIT chỉ nhận 1 như đã duyệt. Không cloud/SMS/dịch/ảnh tính phí, không Flutter/native build. Giữ giới hạn provider/auth thật của 05–06.
- DB phát triển/.env/cấu hình máy giữ nguyên; chỉ DB test ngẫu nhiên được migrate/seed/drop, cluster do test bật dừng sạch. Không stage/commit/push, không kế thừa quyền push riêng lượt 05–07. Không bắt đầu 09 hoặc xuất schema.sql/ERD cuối.

Phạm vi backend 08 đã hoàn tất theo P01 được xác nhận; các mục kế tiếp chỉ là dependency cho nhiệm vụ được giao sau.
