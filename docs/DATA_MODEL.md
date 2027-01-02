# Mô hình dữ liệu nội bộ — Prompt 02

Trạng thái: đã kiểm thử trên PostgreSQL 18.6 UTF-8, timezone UTC, TypeORM 1.1.4. Đây là mô hình tại thời điểm nhiệm vụ 02, không phải bản schema.sql/ERD bàn giao cuối dự án. Migration TypeScript chứa DDL SQL là nguồn cấu trúc có thẩm quyền; không dùng synchronize.

## Cấu trúc và mục đích

| Bảng | Vai trò và khóa chính |
|---|---|
| users | UUID cố định; username chưa có khi onboarding, giá trị chuẩn hóa duy nhất; hồ sơ không dịch. |
| user_settings | PK user_id; receive_language và interface_language riêng, version tăng khi thay đổi. |
| auth_identities | UUID; provider + provider_subject duy nhất; chưa chọn nhà cung cấp. |
| user_sessions | UUID; user, device, hash refresh token, hết hạn/thu hồi. |
| session_refresh_history | Thêm ở 05: hash refresh đã dùng (PK), session FK, consumed_at; phát hiện replay và thu hồi family. |
| auth_otp_challenges | Thêm ở 06 local/test: purpose, user/session/device binding, số private, provider reference private, expiry/cooldown, attempt snapshot và consume. |
| auth_otp_usage | Thêm ở 06: counter theo scope/window UTC; scope phone/device/IP dùng HMAC, global counter không cần account. |
| auth_identity_proof_uses | Thêm ở 06: hash Google proof đã dùng link, user FK và consumed_at; không lưu raw proof. |
| contact_requests | Thêm ở 08: một record mỗi conversation/requester, recipient FK cùng member, state/version quyết định và counter pending 0..1. |
| follows | PK follower_id + followed_id, không tự follow. |
| blocks | PK blocker_id + blocked_id, không tự block. |
| conversations | UUID; cặp UUID user_low < user_high duy nhất; counter last_sequence. |
| conversation_members | PK conversation_id + user_id; đúng cặp của conversation, trạng thái tin chờ nullable, cursor ẩn lịch sử dự kiến. |
| messages | UUID; sender, recipient, client_message_id, sequence, text hoặc attachment, snapshot ngôn ngữ, reply/revoke dự kiến. |
| message_translations | PK message_id; recipient + target_language + settings_version khớp snapshot tin; trạng thái và kết quả dịch. |
| attachments | UUID; object key riêng, owner/conversation, MIME, byte_size, trạng thái xác minh; không lưu bytes ảnh. |
| message_receipts | PK conversation_id + user_id; mốc nhận/đọc cấp tài khoản, tăng đơn điệu, không vượt sequence đã cấp. |
| device_tokens | UUID; session và user phải khớp, provider + token duy nhất; dữ liệu nhạy cảm, không log. |
| translation_jobs | PK message_id; retry, next_attempt_at, lease_id/lease_until, lỗi đã lọc. |
| outbox_events | UUID; loại sự kiện, conversation/message, thời điểm sẵn sàng, retry, lease và processed_at. |
| usage_counters | PK user_id + metric + period_start; used không âm, period_end hợp lệ. |
| reports | UUID; reporter, người hoặc tin bị báo cáo, lý do và trạng thái xử lý. |

Sau migration 08 có 22 bảng nghiệp vụ (bốn migration); TypeORM quản lý app_migrations riêng. FK không cấu hình cascade xóa dữ liệu nghiệp vụ; quy trình xóa tài khoản/retention history/challenge/usage/proof/request chưa được chốt. Không tự chạy migration mới lên DB phát triển/production. Đây vẫn là mô hình nội bộ, chưa xuất schema.sql/ERD cuối dự án.

07 không thêm migration: policy username/tên/bio được xác nhận áp qua validation API, giữ dữ liệu cũ và generated normalization/unique constraint hiện có. Onboarding lưu users + user_settings atomically; settings row UPDATE/SHARE được dùng chung với trigger snapshot message. Chi tiết và giới hạn Unicode tại [ACCOUNT_BACKEND.md](ACCOUNT_BACKEND.md); không tự coi các cột nullable trước onboarding là public profile đã hoàn tất.

08 dùng `contact_requests` làm authority mỗi chiều, không lấy `conversation_members.request_state` cũ làm grant. Block không xóa conversation/member/messages/translations; chỉ xóa follows giữa cặp và invalidates request/grant version. 09 đã lưu grant snapshot cùng message/outbox; recheck quyền trước emit vẫn thuộc 10. Xem [CONTACTS_BACKEND.md](CONTACTS_BACKEND.md) và [MESSAGES_BACKEND.md](MESSAGES_BACKEND.md).

## Sơ đồ quan hệ phục vụ triển khai

```mermaid
erDiagram
    USERS ||--o| USER_SETTINGS : configures
    USERS ||--o{ AUTH_IDENTITIES : links
    USERS ||--o{ USER_SESSIONS : owns
    USER_SESSIONS ||--o{ DEVICE_TOKENS : targets
```

```mermaid
erDiagram
    USERS ||--o{ CONVERSATION_MEMBERS : joins
    CONVERSATIONS ||--|{ CONVERSATION_MEMBERS : has
    CONVERSATIONS ||--o{ MESSAGES : orders
    CONVERSATION_MEMBERS ||--o{ MESSAGE_RECEIPTS : tracks
```

Hai thành viên được tạo tự động khi thêm conversation; FK ghép và CHECK chỉ cho phép hai UUID của cặp. Tin yêu cầu sender/recipient khác nhau và đều là thành viên cùng conversation. Mỗi người có quan hệ follow và block có hướng tới người khác.

```mermaid
erDiagram
    MESSAGES ||--o| MESSAGE_TRANSLATIONS : snapshot
    MESSAGE_TRANSLATIONS ||--o| TRANSLATION_JOBS : queues
    MESSAGES ||--o{ OUTBOX_EVENTS : emits
    ATTACHMENTS o|--o| MESSAGES : attaches
```

Bảng reports tham chiếu users/messages; usage_counters tham chiếu users. Đây là sơ đồ logic theo nhóm, không phải ERD đầy đủ cuối dự án.

## Ràng buộc và giao dịch

- UUID do PostgreSQL tạo; cấm đổi ID tài khoản. Username chuẩn hóa bằng cắt khoảng trắng ngoài, Unicode NFC + casefold (pg_unicode_fast), NFC lần cuối. Yêu cầu PostgreSQL 18 trở lên là lựa chọn kỹ thuật của migration; đã xác minh trên 18.6. Chặn chuỗi rỗng và giới hạn kỹ thuật 512 byte để khóa index có kích thước hữu hạn; chưa áp quy tắc sản phẩm 3–30 ký tự ASCII hay cấm đổi username.
- Cặp người dùng chuẩn hóa bằng least/greatest UUID; unique và CHECK chống cặp đảo/người tự chat. Không triển khai quyền gửi, follow lẫn nhau hay chấp nhận tin chờ ở bước này.
- Trigger trước INSERT messages khóa settings người nhận bằng FOR SHARE, chụp target_language/version; UPDATE cấu hình khóa cùng hàng, nên hai giao dịch có thứ tự xác định. Snapshot không thay đổi; bản dịch FK ghép vào đúng tin và snapshot; ảnh không có ngôn ngữ đích.
- Trigger tăng last_sequence bằng UPDATE trên hàng conversation rồi gán sequence. Unique (conversation_id, sequence) cũng là index lịch sử phân trang theo mốc, dùng điều kiện sequence < cursor và ORDER BY sequence DESC. Không tự gán thứ tự từ client; lock theo thứ tự settings rồi conversation. Giao dịch bị lỗi unique rollback counter. Backend bước 09 cần xử lý unique (sender_id,client_message_id) bằng đọc lại tin đã lưu, không trả thành công cho nội dung gửi trùng khác payload. Không giả định sequence liên tục khi sử dụng ON CONFLICT DO NOTHING.
- Lưu message, translation row, job và outbox trong cùng transaction tại bước 09; migration cung cấp FK, unique và lease nhưng không chạy worker hay tự gửi sự kiện. Bài test chứng minh rollback cùng nhau; chưa có logic nhận/gửi API.
- Bản dịch không được thay snapshot; việc kiểm tra revoked_at, quyền đọc ghi, chống tác vụ đến muộn và khóa khi ghi kết quả thuộc 11/19. Nội dung tin bất biến để không thêm sửa tin; xóa vật lý/anonymization theo chính sách sau sẽ có migration riêng nếu cần.
- Ảnh phải có attachment cùng conversation, đúng sender và status ready lúc ghi tin. Backend 17 xác minh object thực, bytes/MIME/quyền; DB chưa giới hạn MB/định dạng cụ thể. Avatar chỉ lưu object key.
- Receipt cấp tài khoản đủ để biểu diễn mốc nhận/đọc; FK membership, mốc đọc không vượt mốc nhận, không lùi hoặc vượt last_sequence. Mốc ẩn lịch sử chỉ là cấu trúc dự kiến, không thực thi chính sách xóa phía mình.
- Index hướng ngược follow/block và member lookup hỗ trợ truy vấn. Job/outbox có index partial cho công việc sẵn sàng/lease. Quota toàn hệ thống, thời gian chu kỳ, mức giới hạn và xử lý hết quota chưa được chọn. Không gọi dịch vụ ngoài.

## Kiểm thử và chạy migration

Lệnh dưới đây chỉ dùng cluster PostgreSQL native riêng của dự án, dùng binaries từ PATH hoặc POSTGRES_BIN. Nếu chưa có cluster riêng, khởi tạo bằng hướng dẫn LOCAL_DEVELOPMENT.md trước.

```powershell
$env:POSTGRES_BIN = '<postgresql-bin-directory>'
npm run db:test
```

Lệnh build, xác minh ownership marker của cluster riêng, tạo database translated_app_test_<random-hex> mới từ template0, migration thật, seed ba tài khoản giả vi/ja/en và một hội thoại có tin gốc/translation job/outbox. Seed chỉ chạy NODE_ENV=test trong đúng database test mới; không có credential thật, không có SMS/dịch/upload. Kiểm tra unique khi tranh chấp, FK, ảnh, snapshot, receipt, rollback và migration down/up. Chỉ drop database do tiến trình vừa tạo, không drop database phát triển. Nếu cluster đã chạy trước đó thì để nguyên, nếu lệnh bật cluster thì dừng sau kiểm tra.

Migration thực tế cho database phát triển phải do người dùng chủ động chạy sau khi kiểm tra DATABASE_URL trỏ đúng database đã chọn; không chạy trên dữ liệu thật ngoài phạm vi. Các lệnh đã có: npm run build, npm run db:migration:show, npm run db:migration:run. Initial down bị chặn ngoài NODE_ENV=test và tên test đúng định dạng. Không tự rollback trên database thật.

## Kết quả nghiệm thu 31/12/2026

- npm run db:test: 13/13 kiểm tra đạt, gồm migration từ rỗng, rerun không lặp, seed, 17 bảng, username tranh chấp Unicode, identity/follow/block, pair, membership, chống gửi lặp và order, snapshot và race đổi ngôn ngữ, atomic rollback, ảnh, receipt/job/outbox/usage, down/up test-only. PostgreSQL test đã được xóa riêng an toàn.
- npm run verify:local: build đạt, 28/28 unit test và 2/2 HTTP e2e đạt; PostgreSQL native/TypeORM UTF-8 đạt. Không có dependency mới.
- Database phát triển chưa chạy migration/seed tự động; chỉ kiểm chứng migration trên database test theo Prompt 02. Không triển khai auth, API, worker, client hoặc provider. Schema.sql và ERD đầy đủ sẽ xuất đồng bộ từ phiên bản cuối khi dự án hoàn chỉnh.

## Bổ sung runtime Prompt 09 — 02/01/2027

Migration thứ năm `1798772400000-MessageAcceptance.ts` thêm `messages.message_version`, `contact_mode`, `contact_request_id`, `contact_request_version` và `accepted_at`; trigger giữ grant bất biến và kiểm tra request đúng conversation/sender/recipient/version khi insert pending. Index `(sender_id,accepted_at)` phục vụ cửa sổ 30 tin/60 giây cấp tài khoản. `outbox_events.payload` là JSON object chứa metadata ID/version/contact epoch, không lưu lại text. Tổng vẫn 22 bảng nghiệp vụ.

API 09 đã lưu message/translation pending/job/outbox cùng transaction; khóa gửi cấp account thực hiện dedupe trước quota và khóa cặp/settings như 08/07. Trigger sequence/snapshot cũ giữ nguyên. Các đoạn “chưa có API” phía trên là nghiệm thu lịch sử 02, không phải trạng thái 09. Không worker/emit hoặc migration development tự động. Xem [MESSAGES_BACKEND.md](MESSAGES_BACKEND.md).
