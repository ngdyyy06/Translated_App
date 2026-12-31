# Hợp đồng HTTP API — v1

Thiết kế 1.0, 31/12/2026 — Prompt 03. Căn cứ kế hoạch, sổ quyết định, [mô hình dữ liệu](DATA_MODEL.md) và [hợp đồng realtime](REALTIME_CONTRACT.md). Đây là hợp đồng triển khai tương lai, chưa phải API đang chạy. CORE là yêu cầu đã chốt, PROPOSAL (mã) cần xác nhận trước khi kích hoạt, GAP cần bổ sung ở nhiệm vụ phụ thuộc. DTO kiểm tra bằng TypeScript tại ../contracts/v1/types.ts; ví dụ giả tại ../contracts/v1/examples.ts. Các ví dụ messagePage, translation/receipt/settings event và sync là projection của Bob (người nhận); sendTextSuccess là ack cho Alice. TypeScript và test:contracts kiểm tra DTO/ví dụ/invariants, chưa thay validation runtime đối với request từ mạng.

## 1. Quy ước chung

| Thành phần | Hợp đồng |
|---|---|
| Base path | /v1 cho nghiệp vụ; HTTPS/WSS production; host từ cấu hình. Health hiện có GET /health, /health/live, /health/ready giữ nguyên không prefix/response hiện tại; ready 503 khi DB không sẵn sàng. |
| Auth | Authorization: Bearer accessToken; server xác định actor/session từ phiên, không tin actor/role từ client. /me, /users, /conversations, /sync, /reports cần xác thực. Login/challenge/refresh là ngoại lệ theo điều kiện route; refresh cần credential, link cần phiên và proof mới. Không token qua query string. |
| Content | JSON; ảnh upload/download bytes theo grant, không base64 ảnh trong JSON. Limit body kỹ thuật đang có, giới hạn nghiệp vụ cấu hình ở bước phụ thuộc. |
| Success | 200 đọc/cập nhật/replay, 201 tạo, 202 chỉ nếu công việc tiếp nhận bền vững; Success<T>={success:true,data,requestId,timestamp}. |
| Failure | HTTP đúng nghĩa, Failure={success:false,error:{code,statusCode,message},requestId,timestamp}. Không stack/SQL/payload/OTP/token/URL ký trong lỗi/log. |
| Request ID | X-Request-Id do server sinh, khớp body; không dùng chống trùng tin. |
| Validation | Từ chối field mutation ngoài DTO, enum/range/ID sai, trường server-owned; kiểm tra quyền trước truy vấn/ghi. |
| Time | UTC ISO 8601 YYYY-MM-DDTHH:mm:ss.sssZ; không dùng timestamp so thứ tự/version. |
| ID | UUID canonical chữ thường cho account/conversation/message/clientMessageId/attachment/session/event. Account ID không đổi. Client tạo UUID v4 cho clientMessageId một lần trước lưu local. |
| Bigint | sequence,lastSequence,settingsVersion,messageVersion,receipt cursor,byteSize,count bigint là chuỗi decimal canonical 0..9223372036854775807, không leading zero. sequence/version/byteSize >0; cursor/count có thể 0. So số nguyên lớn, không lexical/số JS. |
| Pagination | Page<T>={items:T[],nextCursor (string hoặc null),hasMore:boolean}; cursor opaque gắn actor/query/sort, null khi hết. limit hữu hạn, server cấu hình; 422 nếu sai. History dùng mốc sequence riêng. |
| Retry | GET an toàn; mutation idempotent nếu mô tả. Timeout chưa biết commit, retry gửi dùng cùng UUID/payload. |

Nghiệp vụ tương lai dùng envelope; health hiện tại giữ response status/service hoặc status/checks. Filter 01 hiện chỉ có HTTP_ERROR, INTERNAL_ERROR, SERVICE_UNAVAILABLE; domain code ở mục 10 phải bổ sung runtime sau. API camelCase, SQL snake_case.

## 2. Xác thực và phiên

Google/OTP đã chốt; PROPOSAL P02/O01: đăng ký độc lập/liên kết, SDK/provider, callback, thời hạn phiên và refresh transport quyết định ở 05–06. Proof opaque từ flow đã xác minh; không tin email/phone/userId tự khai. SessionResult dự kiến gồm userId, sessionId, accessToken, accessExpiresAt, onboardingRequired, refresh credential theo transport duyệt, không hash/OTP/provider subject.

| Method / route | Request DTO | Response data / điều kiện | Phạm vi |
|---|---|---|---|
| POST /v1/auth/google/exchange | {proof,deviceId} | SessionResult; xác minh issuer/audience/expiry theo SDK | 05, P02/O01 |
| POST /v1/auth/otp/challenges | {phoneNumber,deviceId} | {challengeId,expiresAt,resendAfter}; E.164; không lộ account tồn tại | 06, P02/O01/O03 |
| POST /v1/auth/otp/verify | {challengeId,code,deviceId} | SessionResult; code string giữ số 0 đầu | 06 |
| POST /v1/auth/refresh | refresh credential theo transport, deviceId nếu flow yêu cầu | SessionResult; xoay credential; 401 nếu không hợp lệ | 05, PROPOSAL transport |
| POST /v1/auth/logout | {} | {revoked:true}; thu hồi phiên hiện tại | 05 |
| GET /v1/me/sessions | cursor,limit | Page<{id,deviceId,createdAt,expiresAt,revokedAt}> của mình | 05 |
| DELETE /v1/me/sessions/{sessionId} | none | {sessionId,revoked:true}; chỉ phiên mình, idempotent | 05 |
| GET /v1/me/identities | none | [{identityId,provider,createdAt}] | 06,P02 |
| POST /v1/me/identities/google | {proof} | {identityId,provider}; phiên hiện tại + proof mới | 06,P02 |
| POST /v1/me/identities/phone/challenges | {phoneNumber} | Challenge gắn user/session/purpose link | 06,P02 |
| POST /v1/me/identities/phone/verify | {challengeId,code} | {identityId,provider}; không dùng challenge login để link | 06,P02 |
| DELETE /v1/me/identities/{identityId} | none | {identityId,removed:true}; không gỡ phương thức cuối | 06,P02 |

Unique provider + provider_subject; link transaction, identity của account khác 409, không tự gộp. OTP hạn dùng/giới hạn thử/gửi lại/chi phí cấu hình O03, không SMS thật khi chưa xác nhận. GAP: challenge/rotation history chưa có, tùy SDK/storage 05–06. Hash refresh lưu user_sessions; raw không log. Native body dùng secure storage nếu chọn; web cookie HttpOnly/Secure cần CSRF, origin allowlist và CORS phù hợp nếu chọn; không token localStorage/query theo mặc định. Chưa quyết transport.

## 3. Hồ sơ và ngôn ngữ

PublicProfile={id,username,displayName,bio,avatarAvailable}; chỉ account onboarding xong và được phép xem; không phone/identity/session/settings riêng/object key. Hồ sơ nguyên văn; unique username theo PG chuẩn hóa; 512 byte kỹ thuật không phải quy tắc P03 ASCII/3–30/có đổi được; trường/giới hạn P05 chưa chốt.

| Method / route | Request DTO | Response data / quyền | Phạm vi |
|---|---|---|---|
| GET /v1/me | none | Me: id,onboardingRequired,profile (username nullable),settings nullable trước onboarding | 07 CORE |
| POST /v1/me/onboarding | {username,displayName,receiveLanguage,interfaceLanguage} | Me; ghi hồ sơ/settings atomically; 409 nếu đã xong, đọc /me | 07 CORE,P03–P05 |
| PATCH /v1/me/profile | {displayName?,bio?,username?} | Me; chỉ field được duyệt, username nếu P03 cho đổi | 07,P03/P05 |
| GET /v1/me/settings | none | UserSettings {receiveLanguage,interfaceLanguage,settingsVersion,updatedAt} | 07 CORE |
| PUT /v1/me/settings | {receiveLanguage,interfaceLanguage,expectedSettingsVersion} | UserSettings; 409 nếu version cũ | 07 CORE |
| GET /v1/users/{userId} | none | PublicProfile nếu có quyền | 08 CORE |
| GET /v1/users?q=...&cursor=...&limit=... | tìm username chuẩn hóa, không phone | Page<PublicProfile> đã lọc | 08 CORE |
| GET /v1/users/{userId}/avatar-access | none | DownloadGrant nếu avatar được phép; upload chưa duyệt | PROPOSAL P05 |

Hai ngôn ngữ vi/en/ja; mặc định giống nhau P04 chưa chốt; onboarding gửi hai giá trị rõ. Check expectedSettingsVersion và update cùng transaction/row lock; không đổi giá trị thì version không tăng. Snapshot cũ không sửa; offline chỉ hiệu lực sau server commit. Không dịch hồ sơ/tạo job khi đổi settings.

<!-- fixture: profile -->
```json
{
  "id": "22222222-2222-4222-8222-222222222222",
  "username": "demo_ja",
  "displayName": "テストユーザー",
  "bio": "プロフィール",
  "avatarAvailable": false
}
```

<!-- fixture: updateSettings -->
```json
{
  "receiveLanguage": "en",
  "interfaceLanguage": "ja",
  "expectedSettingsVersion": "7"
}
```

<!-- fixture: settings -->
```json
{
  "receiveLanguage": "en",
  "interfaceLanguage": "ja",
  "settingsVersion": "8",
  "updatedAt": "2026-12-31T08:30:03.000Z"
}
```


## 4. Follow, block, tin chờ

| Method / route | Request DTO | Response data / quyền | Phạm vi |
|---|---|---|---|
| PUT /v1/me/following/{userId} | {} | {userId,following:true}; idempotent | 08 CORE |
| DELETE /v1/me/following/{userId} | none | {userId,following:false}; idempotent | 08 CORE |
| GET /v1/users/{userId}/followers | cursor,limit | Page<PublicProfile> có quyền | 08 CORE |
| GET /v1/users/{userId}/following | cursor,limit | Page<PublicProfile> có quyền | 08 CORE |
| PUT /v1/me/blocks/{userId} | {} | {userId,blocked:true}; idempotent | 08 CORE |
| DELETE /v1/me/blocks/{userId} | none | {userId,blocked:false}; idempotent | 08 CORE |
| GET /v1/me/blocks | cursor,limit | Page<{userId,profile (PublicProfile hoặc null)}> chỉ danh sách mình block | 08 CORE |
| GET /v1/me/message-requests | cursor,limit | Page<ConversationSummary> được phép | PROPOSAL P01 |
| PUT /v1/conversations/{conversationId}/request | {decision: 'accepted' hoặc 'declined'} | ConversationSummary; chỉ người được phép chuyển state; replay an toàn | PROPOSAL P01 |

Không tự follow/block (422). Block hai chiều ngăn gửi mới; quyền đọc lịch sử/ảnh cũ và nhận event theo policy đã chốt, không tự xóa lịch sử. Không lộ ai block ai; 403 chung nếu đối tượng được biết, 404 nếu không có quyền biết. Access={canReadHistory,canSend,canUpload,requestState:null|'pending'|'accepted'|'declined'}, booleans do server tính, chỉ phục vụ UI không thay guard. P01 follow lẫn nhau/người lạ/tin chờ/giới hạn/unfollow chưa chốt; hỏi trước 08, không mở chat theo giả định. HTTP/socket/upload dùng cùng policy; kiểm tra trong giao dịch hoặc cơ chế chống TOCTOU khi quyền thay đổi.

## 5. Hội thoại và lịch sử

| Method / route | Request DTO | Response data | Phạm vi |
|---|---|---|---|
| POST /v1/conversations | {peerUserId} | ConversationSummary; 201 cặp mới, 200 cặp đã có và còn quyền | 09 CORE,P01 |
| GET /v1/conversations | cursor,limit | Page<ConversationSummary> của mình | 09 CORE |
| GET /v1/conversations/{conversationId} | none | ConversationSummary nếu member và có quyền | 09 CORE |
| GET /v1/conversations/{conversationId}/messages | beforeSequence?,limit | MessagePage {items,nextBeforeSequence,hasMore} | 09 CORE |
| GET /v1/conversations/{conversationId}/messages/{messageId} | none | Message đúng conversation và visibility | 09 CORE |

ConversationSummary={id,peer:PublicProfile,access:Access,lastSequence,lastMessage:Message|null,myReceipt:Receipt|null,peerReceipt:Receipt|null,unreadCount}. lastSequence/unreadCount decimal string, receipt null khi chưa có/không được chia sẻ. Preview tin cuối được phép, không lộ hide/revoke; unread chỉ tin nhận được phép chưa đọc, không tính hiệu hai sequence. UI P06. Cặp UUID chuẩn hóa unique, không tự chat/nhận member list; retry/concurrency một cặp, recheck quyền. List bootstrap keyset ID ổn định, client sắp theo hoạt động. History mặc định mới nhất ORDER BY sequence DESC, beforeSequence độc quyền (<), nextBeforeSequence bằng sequence thấp nhất trang nếu còn trang, null nếu hết. Client đảo thứ tự hiển thị; không giả định sequence liên tục, không timestamp/offset hoặc gọi dịch khi đọc.

<!-- fixture: createConversation -->
```json
{
  "peerUserId": "22222222-2222-4222-8222-222222222222"
}
```

<!-- fixture: messagePage -->
```json
{
  "items": [
    {
      "id": "66666666-6666-4666-8666-666666666666",
      "conversationId": "33333333-3333-4333-8333-333333333333",
      "senderId": "11111111-1111-4111-8111-111111111111",
      "recipientId": "22222222-2222-4222-8222-222222222222",
      "clientMessageId": "77777777-7777-4777-8777-777777777777",
      "sequence": "43",
      "messageVersion": "1",
      "createdAt": "2026-12-31T08:30:02.000Z",
      "state": "active",
      "kind": "image",
      "originalText": null,
      "attachment": {
        "id": "88888888-8888-4888-8888-888888888888",
        "mimeType": "image/png",
        "byteSize": "1024"
      },
      "targetLanguage": null,
      "settingsVersion": null,
      "translation": null
    },
    {
      "id": "44444444-4444-4444-8444-444444444444",
      "conversationId": "33333333-3333-4333-8333-333333333333",
      "senderId": "11111111-1111-4111-8111-111111111111",
      "recipientId": "22222222-2222-4222-8222-222222222222",
      "clientMessageId": "55555555-5555-4555-8555-555555555555",
      "sequence": "42",
      "messageVersion": "2",
      "createdAt": "2026-12-31T08:30:00.000Z",
      "state": "active",
      "kind": "text",
      "originalText": "Xin chào 👋",
      "attachment": null,
      "targetLanguage": "ja",
      "settingsVersion": "7",
      "translation": {
        "status": "translated",
        "sourceLanguage": "vi",
        "translatedText": "こんにちは 👋",
        "updatedAt": "2026-12-31T08:30:01.000Z"
      }
    }
  ],
  "nextBeforeSequence": "42",
  "hasMore": true
}
```


## 6. Gửi chữ, snapshot và job dịch

| Method / route | Request DTO | Response data / quyền | Phạm vi |
|---|---|---|---|
| POST /v1/conversations/{conversationId}/messages | SendTextRequest {clientMessageId,kind:'text',originalText} | Message; 201 sau commit, 200 replay cùng payload, 409 khi reuse khác payload | 09 CORE |
| GET /v1/conversations/{conversationId}/messages/{messageId}/translation | none | {messageId,targetLanguage,settingsVersion,messageVersion,translation}; chỉ text có quyền đọc | 11 CORE |
| POST /v1/conversations/{conversationId}/messages/{messageId}/translation/retry | {} | Message; 202 job đã lưu, 200 nếu đã pending/processing phù hợp; không tạo tin mới | 11 CORE, O03 |

MessageIdentity={id,conversationId,senderId,recipientId,clientMessageId,sequence,messageVersion,createdAt}. Active text thêm state:'active',kind:'text',originalText nguyên văn,attachment:null,targetLanguage,settingsVersion,translation. Translation={status,sourceLanguage,translatedText,updatedAt}; sourceLanguage nullable/mã nhận diện, không suy ra từ setting người gửi. Snapshot người nhận chỉ server gán. MessageVersion bắt đầu "1", tăng khi thay đổi hiển thị (dịch/thu hồi), không đồng nhất sequence/settingsVersion. GAP: migration 02 chưa có message_version, bổ sung trước cập nhật multi-device 09–10. ReplyToId chỉ thêm khi P07 duyệt.

<!-- fixture: sendText -->
```json
{
  "clientMessageId": "55555555-5555-4555-8555-555555555555",
  "kind": "text",
  "originalText": "Xin chào 👋"
}
```

<!-- fixture: sendTextSuccess -->
```json
{
  "success": true,
  "data": {
    "id": "44444444-4444-4444-8444-444444444444",
    "conversationId": "33333333-3333-4333-8333-333333333333",
    "senderId": "11111111-1111-4111-8111-111111111111",
    "recipientId": "22222222-2222-4222-8222-222222222222",
    "clientMessageId": "55555555-5555-4555-8555-555555555555",
    "sequence": "42",
    "messageVersion": "1",
    "createdAt": "2026-12-31T08:30:00.000Z",
    "state": "active",
    "kind": "text",
    "originalText": "Xin chào 👋",
    "attachment": null,
    "targetLanguage": "ja",
    "settingsVersion": "7",
    "translation": {
      "status": "pending",
      "sourceLanguage": null,
      "translatedText": null,
      "updatedAt": "2026-12-31T08:30:00.000Z"
    }
  },
  "requestId": "99999999-9999-4999-8999-999999999999",
  "timestamp": "2026-12-31T08:30:00.000Z"
}
```

<!-- fixture: conflict -->
```json
{
  "success": false,
  "error": {
    "code": "CLIENT_MESSAGE_CONFLICT",
    "statusCode": 409,
    "message": "Request conflicts with an existing message"
  },
  "requestId": "99999999-9999-4999-8999-999999999999",
  "timestamp": "2026-12-31T08:30:00.000Z"
}
```


Giao dịch:
1. Auth, onboarding, membership/policy/rate limit; validate Unicode/độ dài cấu hình, không trim/cắt nội dung thật để so mã; không dịch hồ sơ/ảnh.
2. Unique senderId + clientMessageId trên mọi conversation. Cùng conversation/kind/originalText chính xác (replyToId nếu duyệt) là replay; khác trả 409 CLIENT_MESSAGE_CONFLICT. Recheck quyền trước trả nội dung; replay đúng không tính usage/sinh job mới. Race unique rollback giao dịch thua, đọc lại tin thật.
3. Trigger 02 khóa settings người nhận FOR SHARE và tăng last_sequence; lưu tin, translation pending, job/outbox cùng transaction; chỉ ack sau commit, lỗi rollback hết.
4. Worker 11 dùng snapshot cũ, claim/lease/retry/quota; client không gọi provider thô/claim job/sửa lease/attempts/kết quả. Retry chỉ người nhận được phép, state hợp lệ và không thu hồi; job duy nhất, giới hạn O03.
5. pending→processing→translated/not_needed/failed/quota_exceeded; retry được phép về pending. translatedText chỉ dành recipient khi translated; sender luôn hiển thị nguyên văn, metadata trạng thái có thể có, translatedText null. not_needed dùng nguyên văn; pending/processing/failed/quota_exceeded fallback nguyên văn, không tạo tin mới. Lỗi dịch không làm tin đã commit thành gửi thất bại. Revoke là PROPOSAL; worker trễ không phục hồi tin.

Trạng thái gửi riêng: client lưu UUID/payload trước gửi (sending), sau commit/ack hoặc sync cùng senderId+clientMessageId thì sent; received/read dựa receipt người nhận; failed lỗi gửi cuối, timeout chưa rõ outcome retry cùng UUID. P06 UI chưa duyệt. Socket emit, translation success hoặc lưu local không phải ack/receipt.

## 7. Ảnh riêng tư

| Method / route | Request DTO | Response data / quyền | Phạm vi |
|---|---|---|---|
| POST /v1/conversations/{conversationId}/attachments | UploadInitRequest {mimeType,byteSize} | 201 UploadGrant {attachmentId,uploadUrl,method:'PUT',headers,expiresAt} | 17 CORE,P09/O03 |
| POST /v1/conversations/{conversationId}/messages/image | FinalizeImageRequest {attachmentId,clientMessageId} | 201 Message sau xác minh object và commit, 200 replay cùng payload | 17 CORE |
| GET /v1/conversations/{conversationId}/messages/{messageId}/attachment-access | none | DownloadGrant {url,expiresAt}; check quyền, ready và hide/revoke policy | 17 CORE |

Grant ngắn hạn đúng một object/method thuộc actor/conversation; không ghi URL ký vào DB/cache/log/event, không client chọn object key/bucket. Client PUT bytes nguyên bản theo header, sau đó finalize. Server xác minh object tồn tại, MIME/bytes/owner/quyền, status ready + message + outbox cùng transaction sau xác minh. Không resize/nén/OCR/AI. Cùng senderId+clientMessageId và attachmentId/kind/conversation replay; khác 409; attachment_id unique không gắn nhiều tin. Upload-init có thể sinh dangling attachment nếu mất response; cleanup riêng theo cấu hình 17, không upload vô hạn. ImageMessage=MessageIdentity + state:'active',kind:'image',originalText:null,attachment:{id,mimeType,byteSize},targetLanguage:null,settingsVersion:null,translation:null. Không job dịch. 10 MB/định dạng P09 chưa chốt; O03 hạn mức, O02/O04 quyền sau thu hồi cần xác nhận. Không hứa xóa file đã tải bên ngoài.

<!-- fixture: finalizeImage -->
```json
{
  "attachmentId": "88888888-8888-4888-8888-888888888888",
  "clientMessageId": "77777777-7777-4777-8777-777777777777"
}
```


## 8. Receipt, sync và thao tác tin

| Method / route | Request DTO | Response data / quyền | Phạm vi |
|---|---|---|---|
| PUT /v1/conversations/{conversationId}/receipt | {receivedThroughSequence,readThroughSequence} | Receipt cấp account {conversationId,userId,receivedThroughSequence,readThroughSequence,updatedAt} | 10 CORE |
| GET /v1/sync/bootstrap | none | SyncBootstrap {cursor}; checkpoint trước tải snapshot | 10 CORE,GAP |
| GET /v1/sync?cursor=...&limit=... | cursor opaque scoped account | SyncPage {events,nextCursor,hasMore}; cursor hết hạn/sai scope 409 SYNC_RESET_REQUIRED | 10 CORE,GAP |
| POST /v1/conversations/{conversationId}/messages/{messageId}/hide | {} | {conversationId,messageId,hidden:true}; chỉ account mình | PROPOSAL P07/O04,GAP |
| POST /v1/conversations/{conversationId}/messages/{messageId}/revoke | {} | ProposedRevokedMessage tombstone theo policy quyền/thời hạn | PROPOSAL P07/O02/O04 |
| Send text/image reply | thêm replyToId vào DTO gửi sau duyệt | Message; tin cùng conversation, preview theo viewer | PROPOSAL P07 |

Receipt actor hiện tại, không nhận userId trong body; read ≤ received ≤ conversation.last_sequence, mốc phải thuộc dữ liệu được phép. Received sau lưu thành công tin được mốc đại diện, read sau thực sự mở xem. Nhiều thiết bị merge max từng mốc; stale không update lùi; vượt trần 422. Không xác nhận hàng loạt tin chưa xử lý, sequence có thể có gap. Emit sau commit; socket ack không phải receipt. Chi tiết sync ở REALTIME_CONTRACT.md.

<!-- fixture: updateReceipt -->
```json
{
  "receivedThroughSequence": "42",
  "readThroughSequence": "41"
}
```

<!-- fixture: receipt -->
```json
{
  "conversationId": "33333333-3333-4333-8333-333333333333",
  "userId": "22222222-2222-4222-8222-222222222222",
  "receivedThroughSequence": "42",
  "readThroughSequence": "41",
  "updatedAt": "2026-12-31T08:30:02.000Z"
}
```


Xem bản gốc CORE dùng originalText đã có quyền; sao chép P07 local nếu duyệt. Không API sửa tin. Hide từng tin cần persistence per-account/per-message (GAP; hidden_through_sequence mới hỗ trợ cursor ẩn lịch sử). Không tự xóa vật lý. Tombstone dự kiến MessageIdentity + state:'revoked', kind gốc, revokedAt, originalText/attachment/targetLanguage/settingsVersion/translation null trong projection (DB giữ snapshot theo policy, không tự sửa); không hồi sinh preview/ảnh/bản dịch. Hide cá nhân khác revoke chung. O04/O07 quyết định cache/retention/xóa.

## 9. Biên dự kiến trước phát hành

| Route | Request/response data dự kiến | Điều kiện |
|---|---|---|
| PUT /v1/me/device-tokens | {provider,token} → {deviceTokenId} | 20, phiên/actor, P08, không log token |
| DELETE /v1/me/device-tokens/{deviceTokenId} | none → {removed:true} | 20, chỉ phiên/actor |
| POST /v1/reports | {reportedUserId?,reportedMessageId?,reason} → {reportId,status}; ít nhất một đối tượng | 21,O08, đối tượng được quyền biết |
| GET /v1/me/reports | cursor,limit → Page<{reportId,status,createdAt}> | 21, chỉ mình |
| POST /v1/me/deletion-requests | proof xác minh phiên mới → {requestId,status} sau ghi bền vững | PROPOSAL O04/O08,21; cần job/schema, không xóa thật trước policy |

Không mở admin route hoặc client tự gán role; admin/audit tại 21. Không gọi SDK/provider, OTP/push thật hoặc phát sinh phí trong 03.

## 10. Mã lỗi ổn định

| HTTP | error.code | Hành vi |
|---|---|---|
| 400 | INVALID_REQUEST, OTP_INVALID, OTP_EXPIRED | Body/proof/challenge sai/hết hạn; không lộ account tồn tại. |
| 401 | AUTH_REQUIRED, AUTH_EXPIRED, AUTH_REVOKED | Refresh hợp lệ một lần hoặc login lại; dừng socket. |
| 403 | FORBIDDEN, ONBOARDING_REQUIRED | Không quyền hoặc chưa onboarding, không lộ ai block. |
| 404 | NOT_FOUND | Không tồn tại hoặc không được phép biết. |
| 409 | USERNAME_TAKEN, IDENTITY_CONFLICT, LAST_IDENTITY, CLIENT_MESSAGE_CONFLICT, SETTINGS_VERSION_CONFLICT, INVALID_STATE, SYNC_RESET_REQUIRED | Xung đột unique/version/state; không retry mù, đọc state/bootstrap. |
| 413 | PAYLOAD_TOO_LARGE | Giới hạn dung lượng. |
| 415 | UNSUPPORTED_MEDIA_TYPE | Loại media không hợp lệ. |
| 422 | VALIDATION_FAILED | DTO/enum/ID/range/cursor receipt sai. |
| 429 | RATE_LIMITED, QUOTA_EXCEEDED | Giới hạn request/SMS/upload/retry; Retry-After nếu xác định. Quota tự động dịch sau commit: tin vẫn sent, translation.status=quota_exceeded. |
| 503 | SERVICE_UNAVAILABLE | DB/provider tạm không sẵn sàng, retry giới hạn cùng UUID. |
| 500 | INTERNAL_ERROR | Lỗi chung an toàn. |
| Theo HTTP hiện có | HTTP_ERROR | Fallback nền tảng 01; client fallback status nếu code lạ. |

Không tự chọn limit/thời hạn, username charset/có được đổi, refresh transport, block/history, xóa hoặc quota chưa xác nhận. Các GAP sẽ bổ sung 05/09–10/19/21, không sửa schema 02 ở Prompt 03.
