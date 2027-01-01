# Nghiệm thu Prompt 06 — OTP và identity local/test

Ngày 01/01/2027. **DONE_VERIFIED — chỉ local/test**, đúng lựa chọn người dùng: “Chỉ hoàn thiện local/test ở bước này; chưa chọn provider thật”. Báo cáo này không nghiệm thu SMS/provider/auth native thật hoặc thay đổi P02/O01/O03 production. Prompt 05 tổng thể giữ trạng thái riêng; nền session local 05 đã được dùng và kiểm tra hồi quy trong 06.

## Kết quả

- API login phone qua challenge, chuẩn hóa E.164 và country allowlist; fixture development cho số test private, không gửi SMS. OTP sai/hết hạn/replay, max attempts, cooldown, phone/device/IP/global daily send budget được thực thi trên PostgreSQL, có tranh chấp và nhiều app instance. Không trả OTP, phone hay provider reference qua API/log.
- OTP đúng consume cùng transaction cấp session/link; storage error rollback để không mất proof khi chưa lưu phiên. OTP đúng nhưng đăng ký bị tắt vẫn consume rồi trả 401. Reservation gửi được commit trước provider; lỗi gửi giữ usage/cooldown, không tự gọi lại.
- Link Google sau proof hợp lệ gần đây (iat trong 300 giây), hash proof link dùng một lần; link phone sau OTP có binding account/session/purpose. Identity thuộc account khác trả 409 `IDENTITY_CONFLICT`, không merge hoặc mất dữ liệu.
- Unlink chỉ của mình, khóa và đếm trong transaction, giữ ít nhất một identity kể cả hai request đồng thời; 409 `LAST_IDENTITY`. Không tự chấm dứt các session còn hiệu lực khi unlink; vẫn dùng cơ chế revoke 05.
- Mặc định OTP và quản lý identity tắt, registration vẫn false. Production từ chối OTP fake và bật quản lý identity local. Không chọn provider/billing/vùng SMS/retention thật.

## Mã và tài liệu chính

- [OTP service](../apps/api/src/auth/otp.service.ts), [development provider](../apps/api/src/auth/otp-provider.ts), [identity service](../apps/api/src/auth/identity.service.ts), [controller](../apps/api/src/auth/otp.controller.ts), [cấu hình](../apps/api/src/config/otp.ts).
- [Migration](../apps/api/src/database/migrations/1798765200000-OtpAndIdentityProofs.ts): `auth_otp_challenges`, `auth_otp_usage`, `auth_identity_proof_uses`. Tổng ba migration/21 bảng nghiệp vụ. Không auto migrate/seed khởi động.
- [Integration test](../apps/api/test/database/otp.mjs), test config/phone; DTO và negative typechecks trong contracts/v1.
- [Hướng dẫn](../docs/OTP_AND_IDENTITIES.md), [API](../docs/API_CONTRACT.md), [provider](../docs/AUTH_PROVIDER.md), [quyết định](../docs/DECISIONS.md), [tiến độ](../docs/IMPLEMENTATION_STATUS.md).

Thư viện mới ở 06: `libphonenumber-js@1.13.19` exact/lockfile, kiểm tra số bằng metadata max. Giữ NestJS/TypeORM/PostgreSQL; session/Google verifier/crypto dùng thư viện chuẩn hiện có, không tự viết thuật toán mật mã hoặc thêm ORM/queue.

## Bằng chứng kiểm chứng

Môi trường: Node 26.14.0, TypeORM 1.1.4, PostgreSQL 18.6 UTF8/UTC trên cluster local riêng, Windows; provider giả được bật tường minh trong test.

| Lệnh | Kết quả |
|---|---|
| npm run db:test | Exit 0, 15/15 nhóm; ba migration từ rỗng/repeat/down cả ba/up lại, DB constraints, auth/socket hồi quy, OTP/identity/concurrency/limits/rollback/privacy |
| npm run test:auth | Exit 0, 4 PASS + 1 Google smoke thật SKIP; Google SDK với certificate local, cấu hình production/fake/identity opt-in, chuẩn hóa số |
| npm test | Exit 0, 31/31 unit |
| npm run test:contracts | Exit 0, 11/11, TypeScript và hai negative check mới cho OTP string và phone server-owned |
| npm run verify:local | Exit 0, build + 31 unit + TypeORM/UTF8 + 2/2 HTTP e2e |
| npm ls --depth=0 | Exit 0, dependency/phiên bản trực tiếp hợp lệ |
| git diff --check | Exit 0 |

Test mới đã chạy fail trước khi có validation/route/feature gate. Trong triển khai, test bắt một lỗi transaction khi OTP đúng nhưng đăng ký tắt: exception làm rollback consume; đã chuyển thành outcome được commit trước trả 401 và chạy lại đạt. Các assert HTTP và console không in secrets khi thất bại; database được kiểm tra thật, không mock SQL.

## Bảo toàn và giới hạn

- Giữ thay đổi 05 chưa commit đầu lượt; không reset/stage/commit/push. Chỉ refactor session 05 để cấp phiên cùng transaction và thống nhất identity lock phục vụ 06.
- Không sửa `.env`, migrate/seed database phát triển hoặc cấu hình toàn máy. Chỉ tạo/migrate/seed/drop DB test ngẫu nhiên; cluster do test bật được dừng sạch, dữ liệu phát triển giữ nguyên.
- Không OAuth project, billing, SMS thật hoặc gọi dịch/ảnh tính phí; không Flutter UI, secure storage hoặc native build. Không tự bắt đầu Prompt 07.
- Fixed test codes chỉ ở development fixtures. Chưa tích hợp provider thật, ngân sách tiền/vùng SMS, consent/reCAPTCHA/APNs/callback, hoặc log của provider thật. Trước tích hợp thật cần quyết định/config/kiểm chứng riêng; verify mạng cần timeout/idempotency/claim/recovery phù hợp, không chỉ thay lớp giả trong transaction hiện tại.
- Retention/xóa dữ liệu xác thực vẫn chưa chốt; không tự chạy job cleanup. `schema.sql` và ERD cuối dự án chưa bàn giao.

Mốc 06 local/test đã hoàn tất theo phạm vi được xác nhận. Các giới hạn bên trên được giữ làm phụ thuộc cho nhiệm vụ tích hợp thật khi được giao sau này.
