# Hợp đồng realtime và đồng bộ — v1

Thiết kế 1.0, 31/12/2026 — Prompt 03; cập nhật 05 có gateway **auth/session** runtime, chưa có business events/chat/sync runtime. Bám [HTTP API](API_CONTRACT.md), [mô hình dữ liệu](DATA_MODEL.md) và DTO shared ../contracts/v1/types.ts. Socket.IO tối ưu latency, PostgreSQL/HTTP sync là nguồn bền vững.

## 1. Auth, quyền và kết nối

**Cập nhật 08:** đã có ContactPolicyService dùng chung live contact state/khóa cặp cho HTTP và để 09/10/17 dùng khi triển khai. Business socket vẫn chưa có. P01 đã chốt; block commit phải chặn send/event mới, unblock không restore grant. Event pending phải mang requestVersion snapshot có thẩm quyền khi lưu, rồi authorizeReceive so với state hiện tại; không được thay epoch cũ bằng epoch mới. Đồng bộ counter/message/outbox và message visibility/thu hồi phải hoàn thiện ở 09–10; 08 không tự phát event hoặc quyết quyền đọc history. [Hướng dẫn policy](CONTACTS_BACKEND.md).

- Namespace runtime /chat ở 05. accessToken qua handshake auth, không query string/refresh token; WSS production. Xác thực phiên và origin trước xử lý. `session.check` phản hồi chính `{userId,sessionId}` qua ACK, không có nội dung chat. Guard kiểm tra DB mỗi packet/event; polling 1 giây phát hiện hết hạn/thu hồi ngoài process (cộng thời gian query), revoke cùng process ngắt ngay sau commit. Business events ở 10 cần kiểm tra quyền/phiên ngay trước phát nội dung; không dựa polling để phát nội dung trái quyền. Xem [AUTH_PROVIDER.md](AUTH_PROVIDER.md).
- Backend tự ánh xạ phiên→actor→đích user/session/room nội bộ. Không lệnh client join(roomId), subscribe(userId) hoặc gửi tùy ý. Nếu subscription tối ưu được thêm, conversationId chỉ là đề nghị và phải check quyền server.
- Mỗi event/replay kiểm tra phiên, membership, visibility và policy block/tin chờ giống HTTP. Room không thay quyền. Khi quyền đổi, hủy routing liên quan; invalidation tối thiểu cho actor đã biết hội thoại, không phát nội dung/preview/URL ký khi mất quyền.
- Hết hạn/thu hồi: dừng phát/xử lý, disconnect, refresh HTTP hoặc login. Logout thiết bị khác phải thu hồi socket đang mở, không chỉ kiểm tra handshake. Control dự kiến session.revoked {sessionId} chỉ cho phiên đó nếu còn kết nối; không dựa việc client chắc chắn nhận.
- Send/receipt dùng HTTP commit; không mutation socket song song hoặc dùng ACK transport thay commit. Không thêm typing/presence/gọi.

## 2. Envelope và danh mục

Mỗi event nghiệp vụ có contractVersion:1,eventId UUID ổn định khi retry,type,occurredAt UTC,data. Socket event name đúng type. Server chọn scope; cùng envelope trong HTTP SyncPage. EventId dùng dedup, không phải cursor; occurredAt/thứ tự đến không dùng so version.

| Tên | data | Đích và merge | Phạm vi |
|---|---|---|---|
| message.created | ActiveMessage đầy đủ theo viewer | Thành viên/thiết bị còn quyền, upsert messageId, reconcile senderId+clientMessageId; version 1 khi vừa tạo | CORE 09–10 |
| translation.updated | TextMessage đầy đủ version mới | Viewer còn quyền; recipient bản dịch khi translated, sender metadata/nguyên văn; cùng ID/sequence/snapshot | CORE 10–11 |
| receipt.updated | Receipt | Actor và participant được phép biết, merge max từng mốc (conversationId,userId) | CORE 10, UI P06 |
| settings.updated | UserSettings | Chỉ tài khoản chủ, settingsVersion tăng; không dịch lại tin cũ | CORE 07/10 |
| conversation.changed | {conversationId} | Actor được quyền hoặc từng biết để invalidation/refetch summary/access; 403/404 loại khỏi cache truy cập | CORE 08–10, P01 |
| message.revoked | ProposedRevokedMessage không nội dung | Viewer được phép biết tombstone, version mới, hủy preview/cache theo policy | PROPOSAL P07/O02/O04,19 |
| message.hidden | {conversationId,messageId} | Chỉ phiên của actor hide, marker local không hiện lại, không gửi peer | PROPOSAL P07/O04,19 |

session.revoked là control kết nối, không thuộc SyncEvent feed. Ví dụ revoke là proposal; targetLanguage/settingsVersion null trong projection tombstone, snapshot gốc trong DB không viết lại; nếu policy không cho xem tombstone chỉ invalidation.

<!-- fixture: messageCreated -->
```json
{
  "contractVersion": 1,
  "eventId": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
  "type": "message.created",
  "occurredAt": "2026-12-31T08:30:00.000Z",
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
  }
}
```

<!-- fixture: translationUpdated -->
```json
{
  "contractVersion": 1,
  "eventId": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  "type": "translation.updated",
  "occurredAt": "2026-12-31T08:30:01.000Z",
  "data": {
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
}
```

<!-- fixture: receiptUpdated -->
```json
{
  "contractVersion": 1,
  "eventId": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  "type": "receipt.updated",
  "occurredAt": "2026-12-31T08:30:02.000Z",
  "data": {
    "conversationId": "33333333-3333-4333-8333-333333333333",
    "userId": "22222222-2222-4222-8222-222222222222",
    "receivedThroughSequence": "42",
    "readThroughSequence": "41",
    "updatedAt": "2026-12-31T08:30:02.000Z"
  }
}
```

<!-- fixture: settingsUpdated -->
```json
{
  "contractVersion": 1,
  "eventId": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
  "type": "settings.updated",
  "occurredAt": "2026-12-31T08:30:03.000Z",
  "data": {
    "receiveLanguage": "en",
    "interfaceLanguage": "ja",
    "settingsVersion": "8",
    "updatedAt": "2026-12-31T08:30:03.000Z"
  }
}
```

<!-- fixture: messageRevoked -->
```json
{
  "contractVersion": 1,
  "eventId": "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
  "type": "message.revoked",
  "occurredAt": "2026-12-31T08:30:04.000Z",
  "data": {
    "id": "44444444-4444-4444-8444-444444444444",
    "conversationId": "33333333-3333-4333-8333-333333333333",
    "senderId": "11111111-1111-4111-8111-111111111111",
    "recipientId": "22222222-2222-4222-8222-222222222222",
    "clientMessageId": "55555555-5555-4555-8555-555555555555",
    "sequence": "42",
    "messageVersion": "3",
    "createdAt": "2026-12-31T08:30:00.000Z",
    "state": "revoked",
    "kind": "text",
    "originalText": null,
    "attachment": null,
    "targetLanguage": null,
    "settingsVersion": null,
    "translation": null,
    "revokedAt": "2026-12-31T08:30:04.000Z"
  }
}
```


## 3. Outbox, version và lưu bền vững

1. Giao dịch 09 ghi message/snapshot/translation/job/outbox cùng commit; ảnh finalize/receipt/settings/dịch cũng ghi sự kiện bền vững cùng transaction tương ứng. Không publish rollback/ack trước commit.
2. Worker claim lease owner, retry/backoff cấu hình, phục hồi lease hết hạn; mark processed sau xử lý. Crash giữa emit và mark có thể gửi lại cùng eventId; không exactly-once. Lỗi mã safe, không log chat/token/signed URL.
3. MessageVersion decimal bắt đầu 1, tăng transactionally với lock message khi thay đổi hiển thị. MessageId, sequence, sender, originalText, snapshot không đổi. Event mang đúng snapshot/version hậu commit, không lấy row mới rồi gắn version cũ; projection theo viewer và quyền lúc phát/replay. Nội dung cũ mất quyền: tombstone mới hơn/invalidation, không gửi payload cũ. Settings theo settingsVersion, receipt theo mốc đơn điệu, conversation.changed chỉ refetch. Hide marker cá nhân không bị text update ghi đè, unhide chưa chốt.
4. GAP thật: schema 02 outbox_events chỉ có UUID/type/conversation_id/message_id/lease/processed_at, chưa có message_version, actor/recipient scope, snapshot/version payload, event ngoài conversation (settings) hoặc account sync cursor. Không dùng UUID/created_at/sequence tin/last processed outbox làm sync cursor. Cần migration 09–10 trước cập nhật/reconnect; 11 version dịch; 19 hide per-message nếu duyệt. Không sửa migration trong 03.
5. Đề xuất kỹ thuật cho 10: durable feed theo account + ordered offset bigint tăng dưới lock account cùng transaction với thay đổi (hoặc cơ chế tương đương đảm bảo thứ tự commit). EventId ổn định, scope recipient/actor, payload/version nhất quán, event không cần conversation. Khi nhiều account khóa theo UUID tăng; khóa settings→conversation/message→feed nhất quán. Không dùng sequence cấp trước commit làm offset nếu commit lệch thứ tự. Outbox xử lý độc lập feed; retention O04/O07 chưa chốt. Feed có cùng quyền/retention chat, không lưu nội dung/secret thừa, replay projection theo quyền. Chưa chốt schema vật lý.
6. Test 02 chỉ chứng minh DB constraints/snapshot/rollback, không chứng minh socket/feed/worker. Nghiệm thu runtime ở 10/11/19.

## 4. Trùng, sai thứ tự và reconnect

- Dedup eventId trong cache scoped account, chỉ bỏ qua nếu đã commit local. Upsert message theo numeric messageVersion: cũ hơn bỏ, bằng nhau phải tương đương projection (khác hoặc dữ liệu thiếu thì refetch authority, không overwrite tombstone); full snapshot mới có thể vượt nhiều version. Version sai/gap nghi ngờ thì refetch theo quyền. Translation đến trước created có đủ định danh để upsert nếu conversation/quyền đã kiểm chứng, không tạo tin mới.
- Giữ marker revoke/hide/invalidation đã áp; created/translation cũ không phục hồi nội dung/ảnh. Revoked version mới thắng, hide scope actor không đổi global version. Quyền mất thì bỏ truy cập, dọn cache theo O04/O07.
- Tin hiển thị theo sequence, không socket/timestamp; gap hợp lệ. Receipt merge max; settings merge version lớn, không dịch lại. Sent chỉ khi HTTP ack hoặc sync authoritative xác nhận; emitted không phải delivered.
- Live event không tiến sync cursor. GET /v1/sync trả thay đổi bền vững theo account feed, cursor opaque account/feed-generation/offset; server kiểm scope, không offset tự khai. nextCursor bao phủ phần feed đã duyệt (kể cả event lọc quyền), không vượt uncommitted. Nếu quyền mất, lọc nội dung, invalidation phù hợp, không lộ user khác.
- Lần đầu/409 SYNC_RESET_REQUIRED: GET /v1/sync/bootstrap lấy checkpoint account **trước** tải snapshot; tải /me, conversations keyset ID ổn định và lịch sử theo quyền, buffer event live. Sau đó GET /v1/sync từ checkpoint tới hasMore=false, merge theo version; snapshot có thể mới hơn checkpoint. Commit data + nextCursor atomically local rồi mới trang kế.
- Reconnect có cursor: refresh nếu cần, connect/buffer live, pull HTTP sync từ cursor commit đến hết, merge buffer; sync lại khi foreground/phát hiện gap. Cursor expired/actor khác thì bootstrap lại; không reuse cursor user cũ. Timeout/crash giữa commit và lưu local thì replay trang an toàn; không lấy cursor event socket bỏ qua gap.
- Offline send lưu UUID/payload scoped account trước gửi, retry cùng mã khi kết nối (mất response sau commit không tạo tin trùng). Logout/đổi account cách ly cursor/cache/pending, O07 quyết định chính sách dọn/giữ; không gửi pending của account khác.

<!-- fixture: syncBootstrap -->
```json
{
  "cursor": "demo-sync-anchor"
}
```

<!-- fixture: syncPage -->
```json
{
  "events": [
    {
      "contractVersion": 1,
      "eventId": "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      "type": "message.created",
      "occurredAt": "2026-12-31T08:30:00.000Z",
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
      }
    },
    {
      "contractVersion": 1,
      "eventId": "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
      "type": "translation.updated",
      "occurredAt": "2026-12-31T08:30:01.000Z",
      "data": {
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
    },
    {
      "contractVersion": 1,
      "eventId": "cccccccc-cccc-4ccc-8ccc-cccccccccccc",
      "type": "receipt.updated",
      "occurredAt": "2026-12-31T08:30:02.000Z",
      "data": {
        "conversationId": "33333333-3333-4333-8333-333333333333",
        "userId": "22222222-2222-4222-8222-222222222222",
        "receivedThroughSequence": "42",
        "readThroughSequence": "41",
        "updatedAt": "2026-12-31T08:30:02.000Z"
      }
    },
    {
      "contractVersion": 1,
      "eventId": "dddddddd-dddd-4ddd-8ddd-dddddddddddd",
      "type": "settings.updated",
      "occurredAt": "2026-12-31T08:30:03.000Z",
      "data": {
        "receiveLanguage": "en",
        "interfaceLanguage": "ja",
        "settingsVersion": "8",
        "updatedAt": "2026-12-31T08:30:03.000Z"
      }
    }
  ],
  "nextCursor": "demo-sync-next",
  "hasMore": false
}
```


```mermaid
sequenceDiagram
    participant C as Client
    participant A as HTTP API
    participant D as PostgreSQL
    participant W as Worker
    C->>A: Send text UUID
    A->>D: Commit message job outbox
    D-->>A: Commit OK
    A-->>C: Message version 1
    W->>D: Claim committed event
    W-->>C: Socket event
    C->>A: Sync from saved cursor
    A-->>C: Events and nextCursor
```

## 5. Receipt

HTTP PUT receipt chỉ actor hiện tại; read ≤ received ≤ last_sequence và mốc được phép. Received sau client thực sự nhận/lưu; read sau mở xem. Nhiều thiết bị merge max, không lùi, update/emit sau commit nếu đổi. Không xác nhận tin chưa xử lý; gaps do rollback/ẩn có thể hợp lệ. Không lấy eventId/ACK transport/translation job làm đã nhận/xem; UI P06 chưa chốt.

## 6. Tiêu chí test runtime sau này

| Tình huống | Kết quả phải có |
|---|---|
| Hai user/multi-device/room giả | Chỉ actor/member có quyền, room ID giả không mở quyền. |
| Mất response sau commit, retry UUID | Một tin/sequence/job; replay nếu còn quyền. |
| Event trùng/translation đến trước created | Một tin, merge version, không hạ bản dịch. |
| Crash worker sau emit/trước processed | Phục hồi lease, có thể replay cùng eventId, không mất change bền vững. |
| Settings đổi sau accept | Tin cũ snapshot cũ, tin mới lấy version mới; settings event chỉ actor. |
| Reconnect checkpoint/crash local commit | Cursor không nhảy; replay idempotent; expired bootstrap. |
| Session revoke/block đổi policy | Dừng event/sync trái quyền, invalidation đúng scope. |
| Receipt stale/forged actor/quá trần | Không lùi, không quyền thì từ chối. |
| PROPOSAL revoke/hide cùng worker trễ | Tombstone/marker thắng; hide chỉ account. |
| Logout/đổi account | Cách ly cache/cursor/pending/socket; policy O07. |

Đây là tiêu chí triển khai 10/11/19, chưa chạy runtime Socket.IO ở Prompt 03. Hiện kiểm tra DTO, ví dụ và invariants hợp đồng với test:contracts.


## Chuẩn bị đã có từ Prompt 09 (02/01/2027)

HTTP send đã lưu message_version, contact_mode/request ID/version và outbox payload metadata cùng transaction với message/translation job. Chưa có worker/durable feed/business emit/receipt mutation. Bước 10 phải recheck policy live trước phát, dùng authority epoch đã lưu, không nâng event cũ sang request version mới. C20 giữ quyền đọc lịch sử sau block không cho phép emit mới giữa hai bên khi block. Xem [MESSAGES_BACKEND.md](MESSAGES_BACKEND.md).
