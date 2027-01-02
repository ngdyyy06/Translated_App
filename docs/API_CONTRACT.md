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

Google/OTP đã chốt; P02/O01 vẫn cần xác nhận đăng ký độc lập/liên kết và provider tổng thể. **Cập nhật 05:** sáu route Google/session dưới đây đã có runtime và kiểm thử local; không áp dụng tuyên bố “chưa chạy” ở phần giới thiệu cho riêng các route này. Google adapter hiện nhận Google ID token trực tiếp; chưa nhận Firebase/Auth0 token. `AUTH_ALLOW_REGISTRATION=false` mặc định khi P02 chưa chốt. Proof từ flow đã xác minh; không tin email/phone/userId tự khai. `SessionResult={userId,sessionId,accessToken,accessExpiresAt,refreshToken,refreshExpiresAt,onboardingRequired}`; không hash/provider subject. Chi tiết [AUTH_PROVIDER.md](AUTH_PROVIDER.md).

| Method / route | Request DTO | Response data / điều kiện | Phạm vi |
|---|---|---|---|
| POST /v1/auth/google/exchange | {proof,deviceId} | SessionResult; xác minh issuer/audience/expiry theo SDK | 05, P02/O01 |
| POST /v1/auth/otp/challenges | {phoneNumber,deviceId} | {challengeId,expiresAt,resendAfter}; E.164; không lộ account tồn tại | 06, P02/O01/O03 |
| POST /v1/auth/otp/verify | {challengeId,code,deviceId} | SessionResult; code string giữ số 0 đầu | 06 |
| POST /v1/auth/refresh | {refreshToken} trong JSON | SessionResult; xoay credential nguyên tử; 401 nếu không hợp lệ/replay | 05 runtime local |
| POST /v1/auth/logout | {} | {revoked:true}; thu hồi phiên hiện tại | 05 |
| GET /v1/me/sessions | cursor,limit | Page<{id,deviceId,createdAt,expiresAt,revokedAt}> của mình | 05 |
| DELETE /v1/me/sessions/{sessionId} | none | {sessionId,revoked:true}; chỉ phiên mình, idempotent | 05 |
| GET /v1/me/identities | none | [{identityId,provider,createdAt}] | 06,P02 |
| POST /v1/me/identities/google | {proof} | {identityId,provider}; phiên hiện tại + proof mới | 06,P02 |
| POST /v1/me/identities/phone/challenges | {phoneNumber} | Challenge gắn user/session/purpose link | 06,P02 |
| POST /v1/me/identities/phone/verify | {challengeId,code} | {identityId,provider}; không dùng challenge login để link | 06,P02 |
| DELETE /v1/me/identities/{identityId} | none | {identityId,removed:true}; không gỡ phương thức cuối | 06,P02 |

Unique provider + provider_subject; không tự gộp theo email/số điện thoại giống nhau. **Cập nhật 06: người dùng chỉ duyệt local/test, chưa chọn provider thật.** Các route OTP/identity ở bảng trên đã có runtime local opt-in; default OTP disabled và quản lý identity tắt. Production từ chối OTP fake hoặc bật quản lý identity của giai đoạn local này. P02/O01/O03 chưa được tự chốt cho production. 05 đã bổ sung `session_refresh_history` lưu hash đã dùng; raw refresh chỉ ở response cho client, không log/lưu DB. Chi tiết [OTP_AND_IDENTITIES.md](OTP_AND_IDENTITIES.md).

Runtime 05 dùng JSON body cho refresh, Bearer cho access, không cookie ambient. Web chỉ RAM (chưa persisted login); secure storage native sẽ triển khai ở 13/16. Không token qua query/localStorage. Nếu sau này dùng cookie HttpOnly/Secure phải bổ sung CSRF/origin/CORS. POST auth/OTP/link trả 201; GET/DELETE trả 200, đều có envelope. Validation auth trả 400, credential sai/hết hạn/thu hồi trả 401, revoke phiên/identity không thuộc mình trả 404, feature disabled trả 503 sau xác thực nếu route yêu cầu phiên. 06 bổ sung mã lỗi xác định `OTP_INVALID`/`OTP_EXPIRED` (401), `RATE_LIMITED` (429), `IDENTITY_CONFLICT`/`LAST_IDENTITY` (409), không chuyển lỗi tùy ý của SDK vào response. Các mã domain khác ở mục 10 chưa có runtime.

OTP local: phone bắt buộc prefix `+`, chuẩn hóa E.164 bằng `libphonenumber-js/max`, không đoán vùng từ số nội địa, không extension/OCR/dịch hồ sơ. Chỉ vùng và số test được cấu hình riêng; không SMS thật. `code` là string đúng 6 chữ số, UUID challenge do backend tạo. Challenge login gắn deviceId; challenge link gắn userId/sessionId/mục đích, dùng sai route/phiên bị từ chối. Không echo phone/code/provider reference. Hạn dùng/max attempts chụp ở lúc tạo; attempt sai commit, consume thành công và cấp phiên/link cùng transaction. Mã hợp lệ nhưng account bị từ chối đăng nhập vẫn consume; storage error rollback để không mất proof khi chưa cấp phiên. Hết cooldown thì tạo challenge mới bằng POST; không có resend endpoint riêng. Hạn mức phone/device/IP/UTC calendar day lưu PostgreSQL, dự trữ trước provider call; failed/uncertain send giữ usage. Đây là hạn mức test cấu hình, không là chính sách phí SMS production.

Link Google yêu cầu proof đã xác minh mới (iat trong 300 giây); hash proof chỉ dùng link một lần. Conflict không đổi owner/không merge account; link phone conflict consume challenge nhưng trả 409. GET identities không trả subject/phone/email. Unlink khóa identity rồi account, chỉ gỡ identity của mình và giữ ít nhất một identity, kể cả hai request đồng thời. Không đổi username/follow/chat; không tự thu hồi mọi session khi unlink. Muốn kết thúc phiên dùng endpoint session của 05. Client mất response verify/link không retry mù: refresh danh sách identity hoặc đăng nhập lại theo tình trạng, không dùng challenge đã consume.

Exchange chỉ nhận đúng `{proof,deviceId}` (string không rỗng; proof tối đa 16384 code units, deviceId tối đa 256); không nhận userId/email/profile từ client. Refresh token 43 ký tự base64url, không có deviceId trong request; deviceId là nhãn, không là bằng chứng thiết bị. `GET /me/sessions` có limit mặc định 20, tối đa 100; cursor UUID opaque chỉ có ý nghĩa trong query của account hiện tại, sort UUID giảm dần, `Page={items,nextCursor,hasMore}`. Đây là danh sách best-effort khi phiên mới xuất hiện; client reload trang đầu để cập nhật, không suy ra UUID là thời gian. DELETE cùng session của mình idempotent khi actor còn phiên hợp lệ; logout lại bằng credential đã thu hồi trả 401. Replay refresh thu hồi cả session family và commit trước 401; client single-flight refresh, không retry token cũ sau timeout. Cấp phiên chỉ trả response sau transaction commit; lỗi storage rollback cả user/identity/session.

## 3. Hồ sơ và ngôn ngữ

PublicProfile={id,username,displayName,bio,avatarAvailable}; chỉ account onboarding xong và được phép xem; không phone/identity/session/settings riêng/object key. Hồ sơ nguyên văn; unique username theo PG chuẩn hóa. **Người dùng đã chốt P03/P04 và phần tên/tiểu sử P05 ngày 01/01/2027:** onboarding username 3–30 ASCII `a-z`, số, `.`/`_`, chưa cho đổi; displayName bắt buộc không rỗng/không toàn whitespace, tối đa 80 Unicode scalar, bio tùy chọn tối đa 500; hai ngôn ngữ độc lập vi/en/ja. Giới hạn SQL 512 byte vẫn là bảo vệ kỹ thuật, không tự đổi/rewrite dữ liệu cũ.

**Cập nhật runtime 07:** `GET /v1/me`, `POST /v1/me/onboarding`, `PATCH /v1/me/profile`, `GET /v1/me/settings`, `PUT /v1/me/settings` đã có runtime và kiểm thử local PostgreSQL. `Me.profile.username` có thể null và `Me.settings=null` trước onboarding; profile/settings mutation cần đủ username/settings, thiếu trả 403 `ONBOARDING_REQUIRED`. Onboarding khóa account, ghi profile/settings atomically, trùng username 409 `USERNAME_TAKEN`, có username hoặc settings sẵn 409 `INVALID_STATE` để không ghi đè dữ liệu cũ. POST trả 201, PATCH/GET/PUT 200. Version cũ hoặc đã đạt trần int64 và muốn đổi trả 409 `SETTINGS_VERSION_CONFLICT`; no-op giữ nguyên cả version/timestamp. Actor từ phiên và được kiểm tra lại sau row lock. Validation/field ngoài DTO 400. Xem [ACCOUNT_BACKEND.md](ACCOUNT_BACKEND.md). Public `/users` và tìm kiếm vẫn thuộc 08, không phải phần đã chạy ở 07.

| Method / route | Request DTO | Response data / quyền | Phạm vi |
|---|---|---|---|
| GET /v1/me | none | Me: id,onboardingRequired,profile (username nullable),settings nullable trước onboarding | 07 CORE |
| POST /v1/me/onboarding | {username,displayName,receiveLanguage,interfaceLanguage} | Me; ghi hồ sơ/settings atomically; 409 nếu đã xong, đọc /me | 07 CORE,P03–P05 |
| PATCH /v1/me/profile | {displayName?,bio?}, ít nhất một field | Me; username bất biến; bio null hoặc string | 07 runtime |
| GET /v1/me/settings | none | UserSettings {receiveLanguage,interfaceLanguage,settingsVersion,updatedAt} | 07 CORE |
| PUT /v1/me/settings | {receiveLanguage,interfaceLanguage,expectedSettingsVersion} | UserSettings; 409 nếu version cũ | 07 CORE |
| GET /v1/users/{userId} | none | PublicProfile nếu có quyền | 08 runtime local |
| GET /v1/users?q=...&cursor=...&limit=... | tìm prefix username chuẩn hóa literal, không phone | Page<PublicProfile> đã lọc | 08 runtime local |
| GET /v1/users/{userId}/avatar-access | none | DownloadGrant nếu avatar được phép; upload chưa duyệt | PROPOSAL P05 |

Hai ngôn ngữ độc lập vi/en/ja, onboarding gửi cả hai rõ ràng, không tự sao chép giá trị. Check expectedSettingsVersion và update cùng transaction/row lock; không đổi giá trị thì version không tăng. Snapshot cũ không sửa; offline chỉ hiệu lực sau server commit. Không dịch hồ sơ/tạo job khi đổi profile/settings. Unicode scalar không phải UTF-16 units hoặc grapheme; giữ nguyên NFD/emoji/whitespace hợp lệ, từ chối NUL/surrogate lẻ. Không trim/normalize hồ sơ hoặc tự sửa username input. Public profile endpoint ở 08 phải dùng cùng whitelist DTO, không thêm phone/identity/private object key.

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
| POST /v1/me/message-requests | {peerUserId} | ContactRequestSummary; mở/tìm lại yêu cầu, không gửi tin | 08 runtime local, P01 DA_CHOT |
| GET /v1/me/message-requests | state=pending hoặc declined, cursor,limit | Page<ContactRequestSummary> incoming và chưa direct | 08 runtime local |
| PUT /v1/conversations/{conversationId}/request | {decision:'accepted' hoặc 'declined',expectedRequestVersion} | ContactRequestSummary; chỉ recipient, stale 409, replay ngay an toàn | 08 runtime local |

**08/P01 đã được duyệt và triển khai:** mutual follow cho direct; một chiều/người lạ có pending, một tin chữ mỗi chiều và không ảnh trước accept. Recipient accept cấp hai chiều, giữ sau unfollow; declined chỉ recipient mở lại hoặc mutual consent. Block ẩn profile/search/list hai chiều, ngăn follow/send/event, xóa follow hai chiều và hủy accepted grant; unblock không tự khôi phục. Không tự xóa history, không tự chốt read/download history.

`ContactRequestSummary={id,conversationId,peer,direction,state,requestVersion,pendingTextUsed,pendingTextLimit,permissions,createdAt,updatedAt}`. `permissions={mode:'direct'|'request'|'denied',canSendText,canSendImage,canReceiveEvents,pendingTextRemaining}` chỉ là hint, không có canReadHistory=true mặc định. `expectedRequestVersion` decimal int64 string bắt buộc; stale 409 REQUEST_VERSION_CONFLICT chống accept cũ phục hồi quyền sau block. Same transition replay an toàn, version tăng khi decision/block/mutual transition; counter reservation không tăng decision version. Slot reset bởi recipient accept hoặc mutual consent mới, không reset do open/replay/unblock.

Search/page cần phiên và onboarding, limit 20 mặc định/100 tối đa. PG normalize/casefold và literal starts_with, sort username chuẩn hóa COLLATE C + UUID; cursor ký jose scope actor/query/owner/state, hạn 15 phút, sai/expired 400. GET public profile trong app không cho anonymous; active/onboarded/unblocked cả hai chiều mới hiện. GET blocks trả profile null theo visibility, chỉ owner xem block của mình. Không nhận phone/identity query, field ngoài DTO hoặc UUID không canonical. CONTACT_SELF 422; unknown/blocked 404 chung; REQUEST_NOT_ALLOWED 403; PENDING_LIMIT_REACHED 429; không lộ hướng block hoặc private profile fields.

`ContactPolicyService.withPair` giữ PostgreSQL pair lock + users SHARE, recheck session và live state; mọi mutation follow/block/request và future authorize send/image/event dùng cùng policy/transaction. Pending quota rollback với storage failure. `authorizeMessage` trả requestId/version để 09–10 lưu cùng authority; `authorizeReceive` pending phải dùng sender/version đã lưu, không lấy lại version mới cho event cũ. Dedupe trước reserve; booleans UI không thay guard. Metadata request API của 08 không có message preview/receipt/unread. Send/history và ConversationSummary ở mục 5 đã có runtime 09 theo C20/C21; upload/business socket vẫn ở 17/10 chưa triển khai. Xem [CONTACTS_BACKEND.md](CONTACTS_BACKEND.md).

## 5. Hội thoại và lịch sử

| Method / route | Request DTO | Response data | Phạm vi |
|---|---|---|---|
| POST /v1/conversations | {peerUserId} | ConversationSummary; 201 cặp mới, 200 cặp đã có và còn quyền | 09 runtime local, P01 |
| GET /v1/conversations | cursor,limit | Page<ConversationSummary> của mình | 09 runtime local |
| GET /v1/conversations/{conversationId} | none | ConversationSummary nếu member | 09 runtime local |
| GET /v1/conversations/{conversationId}/messages | beforeSequence?,limit | MessagePage {items,nextBeforeSequence,hasMore} | 09 runtime local |
| GET /v1/conversations/{conversationId}/messages/{messageId} | none | Message đúng conversation, chỉ member | 09 runtime local |

ConversationSummary={id,peer:PublicProfile|null,access:Access,lastSequence,lastMessage:Message|null,myReceipt:Receipt|null,peerReceipt:Receipt|null,unreadCount}. Access runtime 09={canReadHistory,canSend,canUpload,requestState}; requestState pending/accepted/declined/blocked. canUpload là quyền liên hệ, chưa có API upload. C20: member giữ quyền đọc tin đã lưu sau block/decline/unfollow; peer và peerReceipt null khi block. Peer cũng null nếu không còn active/onboarded. lastSequence/unreadCount decimal string, receipt null khi chưa có/không chia sẻ; unread đếm tin nhận chưa đọc và chưa revoked, không lấy hiệu sequence. Không có hide/revoke mutation hoặc receipt mutation ở 09; projection revoked phòng vệ redacts nội dung. UI P06 giữ đề xuất. Cặp canonical unique, không tự chat/nhận member list. List bootstrap UUID giảm dần, cursor ký gắn actor/scope TTL 15 phút; best-effort khi có chat mới, client reload/sắp theo hoạt động. History mới nhất ORDER BY sequence DESC, beforeSequence exclusive (<), int64 dương; nextBeforeSequence thấp nhất trang nếu còn trang, null nếu hết. Limit mặc định 20/tối đa 100. Không timestamp/offset hoặc gọi dịch khi đọc. Xem [MESSAGES_BACKEND.md](MESSAGES_BACKEND.md).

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
| POST /v1/conversations/{conversationId}/messages | SendTextRequest {clientMessageId,kind:'text',originalText} | Message; 201 sau commit, 200 replay cùng payload, 409 khi reuse khác payload | 09 runtime local |
| GET /v1/conversations/{conversationId}/messages/{messageId}/translation | none | {messageId,targetLanguage,settingsVersion,messageVersion,translation}; chỉ text có quyền đọc | 11 CORE |
| POST /v1/conversations/{conversationId}/messages/{messageId}/translation/retry | {} | Message; 202 job đã lưu, 200 nếu đã pending/processing phù hợp; không tạo tin mới | 11 CORE, O03 |

MessageIdentity={id,conversationId,senderId,recipientId,clientMessageId,sequence,messageVersion,createdAt}. Active text thêm state:'active',kind:'text',originalText nguyên văn,attachment:null,targetLanguage,settingsVersion,translation. Translation={status,sourceLanguage,translatedText,updatedAt}; sourceLanguage nullable/mã nhận diện, không suy ra từ setting người gửi. Snapshot người nhận chỉ server gán. MessageVersion bắt đầu "1", không đồng nhất sequence/settingsVersion; 09 đã bổ sung message_version qua migration MessageAcceptance. Tăng version khi dịch/thu hồi thay đổi hiển thị thuộc bước worker/thu hồi tương ứng, chưa chạy ở 09. ReplyToId chỉ thêm khi P07 duyệt.

Runtime 09 áp C21: 2.000 Unicode scalar, 30 tin mới/60 giây/account, giữ nguyên text hợp lệ; từ chối rỗng/whitespace-only, NUL và surrogate lẻ. Rate PostgreSQL dùng accepted_at clock_timestamp và khóa cấp account, không dùng RAM. Replay trước quota, cùng conversation/kind/raw text trả tin đã lưu, không thêm pending slot/job/outbox; sau block vẫn có thể replay theo quyền đọc C20. Lỗi khác payload CLIENT_MESSAGE_CONFLICT 409, hết rate RATE_LIMITED 429, pending vẫn PENDING_LIMIT_REACHED 429. Message/translation pending/job/outbox/grant cùng transaction, không Google hoặc business emit. Outbox payload chỉ metadata ID/version/contact epoch. Xem MESSAGES_BACKEND.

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
