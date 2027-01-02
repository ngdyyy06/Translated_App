# Contacts, block và quyền liên hệ — Prompt 08

P01 đã được người dùng xác nhận trong lượt 08: mutual follow chat trực tiếp; một chiều/người lạ vào tin chờ; recipient accept cấp quyền hai chiều, giữ sau unfollow. Mỗi chiều trước accept tối đa một tin chữ, không ảnh. Decline chỉ được mở lại bởi recipient hoặc khi hai bên trở thành mutual. Block ẩn discovery hai chiều, ngăn follow/send/event, xóa follow cả hai và hủy accepted grant. Unblock không khôi phục follow/grant hoặc tự reset quota. Không xóa lịch sử; quyền đọc/tải lịch sử còn để bước tương ứng.

## API runtime

Tất cả route cần session và account onboarding hoàn tất. DTO public chỉ `{id,username,displayName,bio,avatarAvailable}`, giữ nguyên nội dung, không phone/identity/object key/secret. Thành công có envelope, GET/PUT/DELETE 200, POST request 201 kể cả replay tìm lại cùng record.

| Route | Request / kết quả |
|---|---|
| GET /v1/users | q bắt buộc, cursor/limit tùy chọn; Page<PublicProfile> tìm prefix username literal |
| GET /v1/users/{userId} | PublicProfile nếu active/onboarded và không block hai chiều; nếu không 404 |
| GET /v1/users/{userId}/followers hoặc /following | Page<PublicProfile>, lọc visibility của owner và từng item theo viewer |
| PUT /v1/me/following/{userId} | `{}`, idempotent `{userId,following:true}` |
| DELETE /v1/me/following/{userId} | `{userId,following:false}`; xóa follow mình ngay cả peer đã ẩn/disabled |
| PUT /v1/me/blocks/{userId} | `{}`, `{userId,blocked:true}`; có thể block ngược người đã block mình |
| DELETE /v1/me/blocks/{userId} | `{userId,blocked:false}`; chỉ gỡ block của mình, không khôi phục follow/grant |
| GET /v1/me/blocks | Page<{userId,profile:null}> chỉ block do mình tạo; không trả metadata của người bị ẩn |
| POST /v1/me/message-requests | `{peerUserId}`, ContactRequestSummary; tạo/tìm lại cặp và request của chiều mình, không lưu tin |
| GET /v1/me/message-requests | state=pending mặc định hoặc declined, cursor/limit; Page<ContactRequestSummary> gửi đến mình, loại các cặp đã direct hoặc block |
| PUT /v1/conversations/{conversationId}/request | `{decision:'accepted'|'declined',expectedRequestVersion}`; chỉ recipient quyết định, trả ContactRequestSummary |

`ContactRequestSummary={id,conversationId,peer,direction,state,requestVersion,pendingTextUsed,pendingTextLimit,permissions,createdAt,updatedAt}`. `permissions={mode:'direct'|'request'|'denied',canSendText,canSendImage,canReceiveEvents,pendingTextRemaining}`; direct có remaining=null. Đây là hint giao diện, không thay authorization. Không chứa canReadHistory hoặc cấp quyền tải ảnh/lịch sử. Danh sách request là metadata của yêu cầu liên hệ, có thể chưa có tin; chưa có preview/messages/receipt/unread của 09–10.

Recipient được accept lại request declined để chủ động mở lại. Decline sau accepted bị từ chối (hủy grant qua block); accept/decline replay ngay cùng transition an toàn. `expectedRequestVersion` là decimal int64 string dương; thiếu/sai trả 400, stale trả 409 `REQUEST_VERSION_CONFLICT`. Block và mutual transition tăng version; replay accept cũ sau block/unblock không phục hồi grant. `text_used` thay đổi không làm version quyết định tăng, tránh buộc recipient reload chỉ vì tin đầu tiên vừa được lưu.

Self follow/block/open request 422 `CONTACT_SELF`; bị block/peer không visible trả 404 chung, không lộ hướng block. Actor chưa onboarding 403; decision của sender 403, người ngoài conversation 404; request bị decline 403 `REQUEST_NOT_ALLOWED`; hết pending slot 429 `PENDING_LIMIT_REACHED`. Không tin userId/permission/state client tự khai; field mutation ngoài DTO bị từ chối.

## Search và cursor

PostgreSQL chuẩn hóa query bằng cùng NFC/casefold/btrim như generated username column; raw profile không đổi. `starts_with` dùng prefix literal, `%`/`_` không phải wildcard. Hỗ trợ tìm cả username Unicode legacy, không tìm theo phone/email/contacts. Query UTF8 tối đa 512 byte, không rỗng/NUL/surrogate lẻ; query parameter ngoài DTO bị từ chối.

Pagination limit mặc định 20, tối đa 100; profiles sort `(username_normalized COLLATE C,id)` tăng, block/request sort ID tăng. Cursor ký `jose` HS256, typ/audience riêng, scope gồm actor/query/owner/state, hạn 15 phút. Cursor không là credential đăng nhập, không được dùng thay access JWT; access JWT cũng không dùng làm cursor. Cursor opaque là handle client phải giữ nguyên, không có cam kết mã hóa bí mật metadata public. Mất hiệu lực/tamper/cross actor/query/endpoint trả 400, reload trang đầu. Dữ liệu live có thể thay đổi giữa trang; không phải database snapshot dài hạn.

Nguồn đối chiếu: [PostgreSQL string functions](https://www.postgresql.org/docs/18/functions-string.html), [jose JWT verification](https://github.com/panva/jose/blob/main/docs/jwt/verify/functions/jwtVerify.md).

## Transaction và policy dùng chung

`ContactPolicyService.withPair(actor,peerId,work)` lấy advisory transaction lock theo cặp UUID canonical đã sort, khóa users SHARE theo thứ tự UUID, kiểm tra account/onboarding và kiểm tra lại session sau chờ; đọc blocks/follows/request trong transaction đó. Mọi follow/block/request mutation dùng cùng khóa, hoạt động qua nhiều DB connection/process, không Redis/queue. `withActor` dùng cho discovery/page; visibility luôn lọc tại SQL, không chỉ UI. [PostgreSQL locks](https://www.postgresql.org/docs/18/explicit-locking.html).

`contact_requests` có đúng một row mỗi `(conversation_id,requester_id)`, FK cả requester/recipient tới members của cùng conversation, CHECK không self và text_used trong 0..1. Cặp conversation UUID canonical unique và trigger tạo đúng hai member vẫn giữ từ 02. `conversation_members.request_state` là field thiết kế cũ, không phải authority của policy mới; đổi nó không cấp grant.

Mở request giữ quota/version của row cũ, không tự direct vì client yêu cầu. Nếu chưa có cặp, API request tạo conversation skeleton và hai membership làm dữ liệu cho chính yêu cầu liên hệ; chưa triển khai POST/list/history/send conversation API của 09. Hai chiều có thể có request riêng, không tự accept chéo. Mutual hiện tại cho direct; nếu chưa từng accept thì sau unfollow trở về request. Accepted trong ít nhất một chiều giữ direct tới khi block/account unavailable.

Slot được reset khi recipient chủ động accept hoặc khi follow chuyển thật sự sang mutual (hai bên đã có consent); follow replay không reset. Block chuyển accepted về pending và tăng version, giữ declined/counter; unblock/replay open không reset. Sau grant cũ bị hủy, không tự cấp lại chat hoàn toàn. Không xóa message/translation/history hoặc tự dịch profile khi thay đổi quan hệ.

## Tích hợp cần giữ ở 09/10/17

Các method đã được triển khai và kiểm thử ở 08, nhưng transport nghiệp vụ sau chưa được tạo ở 08:

1. Gửi tin phải dùng `withPair`; lookup dedupe bằng clientMessageId **trước** `authorizeMessage(ctx,kind)`. Method kiểm tra live state và atomically reserve slot pending cho text; image chỉ direct. Lưu message và outbox/job trong **cùng manager/transaction**, rollback cùng counter nếu lỗi. 08 chỉ kiểm thử bằng SQL fixture, không có HTTP send thật.
2. Pending authorization trả `{mode,requestId,requestVersion}`, direct trả IDs/version null. 09–10 phải lưu snapshot permission này với message/event authority tương ứng; schema message/outbox chi tiết làm tại các bước đó. Không tính lại version hiện tại rồi gắn vào event cũ, không tự nâng pending cũ thành grant mới.
3. Trước phát pair business event, dùng `withPair` và `authorizeReceive(ctx,sourceUserId,sourceRequestVersion)` với sender/version từ dữ liệu đã lưu có thẩm quyền, không từ client. Pending cần đúng source/request version hiện tại và đã dùng slot; event của chính sender cho thiết bị khác cũng được kiểm tra cùng rule. Event epoch cũ sau block/unblock bị từ chối dù có một pending mới. Direct cần live grant, không thay kiểm tra membership/message visibility/thu hồi ở 10.
4. Upload/finalize ảnh ở 17 phải recheck image permission trong transaction thích hợp; grant URL cũ không tự cho quyền khi block. Read/download history vẫn chờ quyết định tương ứng, không suy ra từ mode direct/pending. Quyền nội dung cụ thể, thu hồi, cursor sync/outbox delivery vẫn ở 09/10/17/19.

Giữ khóa pair tới hết thao tác authorization/write; không cache ctx hoặc chỉ dùng booleans từ UI. Block commit trước thì thao tác mới sau đó phải deny; thao tác đã giữ khóa hợp lệ trước block được hoàn tất trước khi block lấy khóa. Session socket control của 05 không mang nội dung chat, giữ nguyên; chưa thêm business Socket.IO event hoặc triển khai 10.

## Cấu hình và kiểm chứng

`CONTACT_PENDING_TEXT_LIMIT=1` là mức người dùng đã duyệt, giá trị khác bị từ chối ở config và CHECK DB. Không thêm provider, dependency, quota SMS/dịch hay bảng đếm tính phí. Migration 08 thêm một bảng `contact_requests`: hiện bốn migration/22 bảng nghiệp vụ. Không tự chạy migration/seed ở database phát triển.

`npm run db:test` kiểm tra HTTP, PostgreSQL thật, cursor/privacy, hai chiều block, follow/block race, pending reservation race/rollback, stale accept/event epoch, giữ history và session bị revoke khi chờ khóa. `npm test`, `npm run test:contracts`, `npm run test:auth`, `npm run verify:local` kiểm tra hồi quy; provider thật vẫn opt-in/skip như trước. Không đổi Flutter, không auto commit/push hoặc bắt đầu 09.


Cập nhật 09: quyền đọc lịch sử C20 đã được người dùng duyệt; message/API lưu contact grant/version cùng transaction. Xem [MESSAGES_BACKEND.md](MESSAGES_BACKEND.md). Quyền tải ảnh và phát sự kiện vẫn cần implementation/phạm vi tương ứng, không suy từ canReadHistory.
