# Nghiệm thu Prompt 09 — Tin chữ và lịch sử API

Ngày 02/01/2027. **DONE_VERIFIED — backend local, PostgreSQL thật, auth fixture.** Phạm vi chỉ 09; 10 chưa bắt đầu. Người dùng xác nhận C20/C21 và yêu cầu tiếp tục hoàn chỉnh rồi đẩy kết quả lên Git.

## Kết quả

- Sáu route create/list/detail conversation, send text, list/single message. Cặp unique canonical, cursor list ký gắn actor/scope và history sequence exclusive. Outsider không đọc/gửi được.
- 2.000 Unicode scalar/tin, giữ nguyên text hợp lệ; 30 tin mới/60 giây/account trên PostgreSQL. Retry chính xác trả tin đã lưu trước khi tính rate/pending slot; mã cũ khác conversation/kind/raw text trả 409. App instance khác đọc cùng idempotency bền vững.
- Pair lock và sender lock phối hợp policy 08. Settings SHARE đồng bộ cập nhật 07, kiểm tra phiên sau chờ. Một transaction lưu tin/sequence/snapshot ngôn ngữ, translation pending, job và outbox với grant/version immutable. Chỉ ack sau commit, lỗi outbox rollback cả quota và sequence.
- Member giữ quyền đọc lịch sử sau block/decline/unfollow. Block ẩn peer profile và peerReceipt trong summary, chặn gửi mới; replay được đọc lại theo C20. Người gửi có nguyên văn/translatedText null; recipient chỉ đọc bản dịch đã lưu. Đọc không dịch lại hoặc tạo job/receipt.
- Bigint dùng decimal string cả history/summary/settingsVersion. Metadata outbox không sao chép text. Projection không lộ phone/identity/private object key/grant nội bộ. Dữ liệu có revoked_at được redaction phòng vệ, chưa có thao tác thu hồi.

## File chính

`apps/api/src/messages/*`; migration `1798772400000-MessageAcceptance.ts`; AppModule/filter và session expiry trong ContactPolicy; `apps/api/test/database/messages.mjs`, `scripts/test-database.mjs`; contracts DTO/typechecks/test; docs API/DATA_MODEL/DECISIONS/IMPLEMENTATION_STATUS/LOCAL_DEVELOPMENT/REALTIME, [hướng dẫn](../docs/MESSAGES_BACKEND.md) và [kế hoạch](../docs/superpowers/plans/2027-01-01-chat-text-history.md).

## Kiểm chứng thực tế

| Lệnh | Kết quả |
|---|---|
| `npm run db:test` với POSTGRES_BIN riêng tiến trình | exit 0; 20/20 nhóm, năm migration/22 bảng; down cả năm/up lại đạt |
| `npm test` | exit 0; 35/35 unit |
| `npm run test:contracts` | exit 0; 11/11 cùng negative typecheck bigint/grant mới |
| `npm run test:auth` | exit 0; 4 PASS + 1 Google smoke thật SKIP |
| `npm run verify:local` | exit 0; build/35 unit, TypeORM PostgreSQL UTF8, 2 HTTP e2e |
| `npm ls --depth=0` | dependency đúng lockfile, không thêm thư viện |
| `git diff --check` | exit 0 sau sửa CR cuối dòng do công cụ append Markdown |

Integration test gồm create race, concurrent same ID và khác ID, 29→30 rate race khác conversation, rolling window expiry bằng fixture test, retry sau quota/block, pending rollback, outbox storage failure, ack chưa phát và row chưa thấy trước commit, đổi settings cả hai hướng khóa, revoke khi đang chờ settings, đọc từ app instance khác, history giữa lúc có tin mới tới hết trang, outsider/wrong conversation, Unicode/emoji boundary, bigint vượt MAX_SAFE_INTEGER và settingsVersion int64 max, declined history, stored translation và no extra jobs khi đọc.

TDD: test HTTP mới fail trước route. Build ban đầu thiếu type Express và callback type; dùng ServerResponse Node sẵn có và khai báo row thay cài dependency. Test cũ đếm tổng job/outbox bằng hằng số không còn đúng khi thêm fixture API; đổi sang snapshot tổng trước/sau rollback. Chạy lại đầy đủ đạt, không mock PostgreSQL. Kiểm tra clock cho expiry dùng clock_timestamp để không dùng mốc bắt đầu transaction sau chờ.

## Dữ liệu, giới hạn và bàn giao

Chỉ tạo/migrate/seed/drop database test ngẫu nhiên, cluster do lệnh bật đã dừng sạch; database phát triển và .env không thay đổi. Không cloud/SMS/Google Translation thật, không provider auth mới, không billing/deploy hoặc schema.sql/ERD cuối. Chưa nối UI Flutter, chưa build nền tảng mới. Web có sẵn vẫn là demo 04.

Job/outbox mới chỉ ghi bền vững; worker/durable feed/realtime/receipt ở 10–11 chưa nghiệm thu. Image transport/tải ảnh, hide/revoke/retention và các P/O chưa duyệt vẫn giữ trạng thái. Không coi local/test là production hoặc đăng nhập Google thật.

Đã push commit mã `30628b1ae980a25b2d0cfbcd896a1a6383b61a3c` (08–09) lên main; remote được xác minh khớp SHA local. Nhật ký đồng bộ được commit riêng trong IMPLEMENTATION_STATUS. Không tự bắt đầu Prompt 10.
