# Tin chữ và lịch sử — Prompt 09

Backend NestJS/TypeORM/PostgreSQL. Auth thật vẫn theo trạng thái 05; kiểm thử 09 dùng proof development có chữ ký, không gọi provider. Flutter demo chưa nối API này.

## API runtime

| Route | Kết quả |
|---|---|
| POST /v1/conversations `{peerUserId}` | 201 cặp mới, 200 cặp đã có; cặp canonical unique, không tự chat |
| GET /v1/conversations `?limit=&cursor=` | Trang chat của actor, UUID giảm dần; cursor ký gắn actor/scope, TTL 15 phút |
| GET /v1/conversations/:id | Summary thành viên, profile null khi block/peer không khả dụng |
| POST /v1/conversations/:id/messages | `{clientMessageId,kind:'text',originalText}`; Message, 201 mới/200 replay/409 khác payload |
| GET /v1/conversations/:id/messages | `beforeSequence` decimal int64 dương, exclusive; limit mặc định 20/tối đa 100; sequence DESC |
| GET /v1/conversations/:id/messages/:messageId | Message đúng chat, chỉ thành viên |

Envelope/JSON/Bearer theo API_CONTRACT. UUID lowercase canonical. Không nhận sender, recipient, sequence, settings hoặc grant từ client. Summary có access hint; backend vẫn kiểm tra quyền gửi thật. canUpload chỉ biểu thị quyền liên hệ; chưa có upload runtime ở 09. Receipt chỉ đọc dữ liệu đã lưu, chưa có receipt mutation/realtime ở 10.

## Gửi và giao dịch

1. Xác định member từ DB, pair advisory lock + users SHARE theo 08; kiểm tra active/onboarding/session.
2. Khóa advisory `message-send:<actorId>` cấp account trong transaction: thống nhất dedupe mọi conversation và cửa sổ gửi. Không dựa bộ đếm RAM hoặc process.
3. Tìm `(senderId,clientMessageId)` trước quota pending/rate. Cùng conversation/kind/originalText chính xác trả bản đã lưu; khác trả CLIENT_MESSAGE_CONFLICT. Replay vẫn cần actor/member hợp lệ; sau block có thể trả tin cũ theo C20, không gửi mới.
4. Giữ nguyên text hợp lệ tối đa 2.000 Unicode scalar; không trim/normalize/cắt. Từ chối rỗng/whitespace-only, NUL, surrogate lẻ. Rate 30 tin mới/cửa sổ trượt 60 giây/account dùng index `(sender_id,accepted_at)`, clock PostgreSQL thực sau chờ. RATE_LIMITED 429; pending quota riêng vẫn áp dụng.
5. Khóa settings recipient FOR SHARE, kiểm tra lại session/contact; reserve pending bằng policy 08 trong cùng transaction. Trigger lấy targetLanguage/settingsVersion và UPDATE conversation counter RETURNING sequence, không MAX+1.
6. Lưu message/version/grant immutable, translation pending, translation_job pending, outbox message.created cùng transaction. Payload outbox chỉ ID/version/sender/contact epoch, không sao chép chat. Kiểm tra lại session trước kết thúc. Controller chỉ nhận kết quả sau commit; lỗi storage rollback tất cả, cả quota và sequence.

Rate dùng `accepted_at DEFAULT clock_timestamp()` thay `created_at DEFAULT now()` vì transaction có thể chờ khóa. Session guard trong transaction cũng dùng clock_timestamp cho expiry. Không dịch, không emit socket, không chạy worker ở 09. Job/outbox tồn tại bền vững để 10/11 tiếp nhận; chưa nghiệm thu phục hồi lease/delivery.

## Đọc lịch sử và projection

C20: thành viên tiếp tục đọc tin đã lưu sau block/decline/unfollow, không tự xóa/dịch lại. Peer profile null và peerReceipt null khi block. Không trả phone/identity/object key hoặc contact grant nội bộ. Tin chứa ID hai bên để nhận diện nội dung đã lưu, không phải truy cập public profile.

Người gửi nhận nguyên văn với translatedText null; recipient nhận bản dịch đã lưu chỉ ở status translated, trạng thái khác fallback nguyên văn ở client sau này. Đọc không tạo job/call dịch. Sequence/settingsVersion/messageVersion/unread/receipt là chuỗi decimal, kể cả trên mức Number.MAX_SAFE_INTEGER. Preview/lastSequence/unread/receipt của mỗi summary cùng SQL snapshot. List bootstrap theo UUID là best-effort, client reload trang đầu khi có chat mới; không suy UUID là thời gian.

Chưa có hide/revoke API hoặc chính sách retention. Nếu DB đã có revoked_at thì projection phòng vệ trả tombstone không nội dung; không coi là đã hoàn chỉnh thao tác thu hồi 19. Lịch sử không sinh receipt. Các mục P06/P07/O02/O04 còn nguyên trạng thái.

## Migration và kiểm tra

Thêm `1798772400000-MessageAcceptance.ts`: version/contact snapshot/accepted_at, rate index, trigger chống sửa grant, outbox payload. Không thêm bảng hoặc dependency. Tin trước migration được backfill accepted_at từ created_at, version 1, mode direct; đây là giá trị tương thích schema, không tự cấp quyền phát sự kiện: bước 10 phải recheck policy live và epoch lưu, không suy quyền chỉ từ mode. Trước 09 chưa có API gửi runtime.

Chỉ chạy migration qua `npm run db:test` trên DB test ngẫu nhiên. Không startup auto-migrate, không tự migrate development. Test PostgreSQL/HTTP trong `apps/api/test/database/messages.mjs` bao gồm concurrency/replay/cross-instance/rollback/quota/expiry guard trong lúc chờ/settings hai chiều/commit visibility/Unicode/cursor/bigint/privacy/history; không provider thật. Hướng dẫn chạy cluster ở LOCAL_DEVELOPMENT.
