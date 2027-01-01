# OTP và identity — Prompt 06 local/test

Phạm vi được người dùng xác nhận: **“Chỉ hoàn thiện local/test ở bước này; chưa chọn provider thật.”** Không tích hợp/gửi SMS thật, không chốt provider/ngân sách/quy tắc đăng ký production. Xem [provider](AUTH_PROVIDER.md), [API](API_CONTRACT.md), [tiến độ](IMPLEMENTATION_STATUS.md).

## Luồng đã triển khai

1. `POST /v1/auth/otp/challenges` nhận `{phoneNumber,deviceId}`. Phone bắt buộc prefix `+`, không suy đoán quốc gia cho số nội địa; `libphonenumber-js/max` kiểm tra và chuẩn hóa E.164, từ chối extension và văn bản lẫn số. Chỉ chấp nhận country allowlist đã cấu hình. [Tài liệu thư viện](https://github.com/catamphetamine/libphonenumber-js).
2. PostgreSQL khóa việc dự trữ gửi, kiểm tra cooldown chung cho số và counter theo phone/device/IP/UTC calendar day. Hạn mức cùng có hiệu lực trên nhiều process. IP lấy từ socket, không tin `X-Forwarded-For`; deviceId là nhãn tự khai, không bằng chứng chống gian lận. Dùng HMAC Node chuẩn cho scope keys riêng tư, không tự viết thuật toán mật mã.
3. Ghi challenge `sending` và tăng usage cùng transaction, commit trước gọi provider. Adapter development chỉ mô phỏng phát challenge cho số test cấu hình; không gọi mạng/gửi SMS/tạo OTP thật. Nó ký reference riêng chứa phone/challenge ID/expiry bằng `jose`. Mã test cố định theo từng số ở môi trường private, không xuất qua API/log/reference.
4. Reference lưu private và trạng thái chuyển `ready`; API chỉ trả `{challengeId,expiresAt,resendAfter}`. Provider lỗi thì `failed`, usage/cooldown vẫn giữ; không refund khi chưa biết kết quả gửi. Crash sau reservation có thể để `sending`: không tự gọi lại provider hoặc tiêu tiền; người dùng tạo challenge mới sau cooldown. Adapter thật sau này phải giải quyết idempotency/timeout/reconciliation theo provider được chọn.
5. `POST /v1/auth/otp/verify` nhận `{challengeId,code,deviceId}`. Code string đúng 6 chữ số, giữ số 0 đầu. Backend khóa challenge; kiểm tra purpose/device/expiry/status/max attempts, provider xác minh reference + code, không tin số/userId trong request verify. Sai code tăng attempt bền vững rồi mới trả 401; hết hạn trả `OTP_EXPIRED`, trường hợp sai/dùng lại trả `OTP_INVALID`.
6. Đúng code: consume challenge và issue session của 05 cùng transaction; mapping duy nhất `development:phone + E.164 đã xác minh`. Cùng số đăng nhập lại tìm cùng account, không gộp với account Google theo email/số giống nhau. `AUTH_ALLOW_REGISTRATION=false` vẫn là mặc định; đúng code nhưng đăng nhập bị từ chối thì consume và trả 401. Lỗi storage rollback cả consume/attempt/identity/session, cho phép thử lại khi chưa có kết quả lưu bền vững. Sau response bị mất mà transaction đã commit, challenge đã consume; cần đăng nhập lại.

Mỗi lần xin lại sau cooldown tạo challenge mới. Trong thiết kế local hiện tại, challenge cũ chưa consume vẫn có hiệu lực đến TTL/max attempts, không hủy xác minh của thiết bị khác. Mã cố định chỉ là fixture của provider giả. Chính sách resend/invalidation và OTP do provider thật quản lý phải kiểm chứng lại trước khi tích hợp thật, không dùng fixture làm mô hình bảo mật production.

## Liên kết và gỡ identity

- Quản lý identity cần cờ opt-in, chỉ development/test. `GET /v1/me/identities` chỉ trả identityId/provider/createdAt của account hiện tại; không subject/phone/email/secret.
- `POST /v1/me/identities/google`: proof hợp lệ qua adapter 05, iat trong 300 giây; raw proof không lưu. Hash proof link dùng một lần; stale/replay trả 401. Đây là xác minh proof gần đây, chưa phải cam kết người dùng đã nhập lại thông tin Google qua tương tác mới; UI/flow provider thật còn phải kiểm chứng. Fake Google dùng namespace riêng.
- `POST /v1/me/identities/phone/challenges`: nhận `{phoneNumber}`, challenge gắn đúng account/session/purpose link và device lấy từ session backend. `POST .../phone/verify`: chỉ nhận `{challengeId,code}`. Không dùng challenge login để link, không dùng ở account hoặc session khác, kể cả session khác của cùng account.
- Chỉ sau provider verify mới được link. Khóa identity trước, rồi khóa account; dùng cùng hàm khóa với login của 05. Nếu identity thuộc account khác: 409 `IDENTITY_CONFLICT`, không chuyển owner hoặc merge. Phone proof đã đúng bị consume cả khi conflict; không thử lại cùng challenge. Không đổi username, profile, follows, chat hoặc settings.
- `DELETE /v1/me/identities/{identityId}`: chỉ gỡ của mình, ngoài scope trả 404. Khóa account và kiểm tra còn ít nhất một identity, kể cả hai unlink song song; nếu chỉ còn một trả 409 `LAST_IDENTITY`. Không tự thu hồi tất cả session khi unlink; session hiện có quản lý bằng API 05, đăng nhập mới chỉ dùng identity còn liên kết. Retention/account deletion chưa được quyết định.

## Cấu hình private

Mặc định `.env.example`: OTP `disabled`, `AUTH_IDENTITY_MANAGEMENT_ENABLED=false`; không sửa `.env` sẵn có. Chỉ khi chủ động chạy development/test mới dùng `AUTH_MODE=fake`, signing secrets độc lập như 05, `AUTH_OTP_MODE=fake`, `AUTH_IDENTITY_MANAGEMENT_ENABLED=true`. `AUTH_ALLOW_REGISTRATION` tùy kịch bản test, không tự mở đăng ký thật.

Khi bật fake, bắt buộc điền **tất cả** cấu hình sau; không có hạn mức/vùng SMS mặc định cho production:

| Biến | Ý nghĩa / ràng buộc kỹ thuật |
|---|---|
| AUTH_OTP_TEST_NUMBERS | JSON object số quốc tế → code string 6 chữ số, lưu private; không đưa code vào Git/chat/log |
| AUTH_OTP_ALLOWED_COUNTRIES | Danh sách mã country ISO được thư viện hỗ trợ, phân cách dấu phẩy |
| AUTH_OTP_TTL_SECONDS | 1–600 giây; snapshot trên challenge |
| AUTH_OTP_RESEND_SECONDS | 1–600 giây và không lớn hơn TTL |
| AUTH_OTP_MAX_ATTEMPTS | 1–10; snapshot trên challenge |
| AUTH_OTP_PHONE_HOURLY_LIMIT | 1–100 lượt dự trữ theo số/giờ UTC |
| AUTH_OTP_DEVICE_HOURLY_LIMIT | 1–1000 theo nhãn thiết bị/giờ UTC |
| AUTH_OTP_IP_HOURLY_LIMIT | 1–10000 theo IP socket/giờ UTC |
| AUTH_OTP_DAILY_SEND_LIMIT | 1–100000 toàn app/ngày UTC; đây là send units test, chưa là ngân sách tiền |

Giá trị trong integration test là fixture riêng, không là quyết định O03. Production từ chối `AUTH_OTP_MODE=fake` và từ chối bật cờ quản lý identity local. Provider thật chưa có; `AUTH_OTP_MODE` không tự nhận Firebase/Auth0 hoặc fallback. Khi feature disabled, route công khai trả 503; route cần phiên xác thực trước rồi trả 503. Google exchange/session 05 vẫn hoạt động đúng chế độ được cấu hình.

Thư viện mới duy nhất ở 06: `libphonenumber-js@1.13.19`, exact trong package/lockfile; dùng metadata max để kiểm tra số, không đoán bằng regex riêng. PostgreSQL/TypeORM/stack giữ nguyên.

## Schema và kiểm thử

Migration `1798765200000-OtpAndIdentityProofs.ts` thêm `auth_otp_challenges`, `auth_otp_usage`, `auth_identity_proof_uses`. Không chứa số/mã test và không seed tự động. Ba migration hiện tạo 21 bảng nghiệp vụ. Chỉ chạy ở DB test do script tạo; DB phát triển không được tự migrate. Retention/xóa/anonymize các bảng này còn ở O04; chưa có job tự xóa.

Provider giả verify trong transaction vì chỉ xử lý local, không gọi mạng. Khi có lựa chọn provider thật, phải xét timeout/idempotency/claim và phục hồi xác minh trước khi triển khai adapter mạng; không chỉ thay lớp giả rồi giữ transaction mở chờ mạng mà coi tích hợp đã hoàn tất.

```powershell
npm run test:auth
$env:POSTGRES_BIN = '<postgresql-bin-directory>'
npm run db:test
npm run test:contracts
npm run verify:local
```

`db:test` dùng HTTP/socket và PostgreSQL thật, provider giả có nhãn, không mock database. Bao gồm OTP sai/hết hạn/replay/leading-zero, durable attempts, purpose/device/session binding, canonical identity reuse, phone/Google conflict/race, last-identity unlink race, limits/cooldown/concurrent budget, state đọc từ app instance khác, failure reservation, rollback session storage và bảo toàn profile/follow/history. Thu console trong test app và kiểm tra không lộ OTP/token/phone/key; response cũng kiểm tra không lộ dữ liệu đó. Google smoke thật vẫn skip mặc định.

Chưa kiểm chứng SMS/provider thật, consent/reCAPTCHA/APNs, callback/secure storage hay phone UI Flutter. Chưa làm Prompt 07 hoặc 13. Những phần đó không thuộc nghiệm thu local/test 06 đã được người dùng chốt.
