# Prompt 06 — OTP và liên kết identity

**Goal:** Hoàn thiện phần độc lập local/test của OTP phone và liên kết identity, giữ tích hợp SMS thật chờ O01/O03.

**Architecture:** Provider OTP riêng; challenge/attempt/cooldown/usage bền vững PostgreSQL. Xác minh thành công và cấp phiên/link/consume challenge cùng transaction. Identity lock thống nhất với Google exchange để tranh chấp không gộp account và unlink không bỏ phương thức cuối.

**Tech Stack:** NestJS, TypeORM/PostgreSQL, jose/Node crypto hiện có, libphonenumber-js để parse quốc tế; không ORM/queue mới.

**Spec:** Prompt 06, kế hoạch §4.1/9/10; AUTH_PROVIDER.md; C11/C12/C19, O01/O03.

## Giới hạn

- Không SMS thật/provider tự chọn/billing, không migrate DB phát triển, không commit/push. Bảo toàn thay đổi 05 chưa commit.
- Không tự mở đăng ký production; reuse `AUTH_ALLOW_REGISTRATION=false`. Quyền triển khai linking/unlinking theo Prompt 06 được giao, không tự chốt các phần P02 còn lại.
- Fake chỉ dev/test, chỉ số test cấu hình; mọi limit/region/budget fake phải cấu hình tường minh. Không trả/log OTP hoặc provider reference.

## Kiểm tra ưu tiên

1. Sai/hết hạn/replay OTP, mất response, sai mục đích/phiên; attempt thất bại phải commit, challenge thành công dùng đúng một lần.
2. Cooldown/phone/device/IP/global usage không vượt khi gửi đồng thời; đếm bền vững dù app restart.
3. Google proof mới, phone do provider xác minh; identity thuộc account khác trả IDENTITY_CONFLICT, không gộp.
4. Hai account link cùng identity hoặc hai yêu cầu unlink cuối đồng thời: chỉ kết quả hợp lệ, không mất dữ liệu.
5. Production từ chối fake, disabled không gửi gì; response/log không OTP/token/phone/private reference.

## Thực hiện trực tiếp theo yêu cầu

- [x] Test config/parse và fake OTP adapter; validation/route/feature gate đã có lần fail trước triển khai.
- [x] Migration challenge/usage/proof use; HTTP trên PostgreSQL riêng, không mock database.
- [x] Session issue cùng transaction, identity locks nhất quán; Google proof freshness và consume link proof.
- [x] Runtime endpoint, mã lỗi xác định, concurrency/rollback/limits và hồi quy 05 đạt.
- [x] Hợp đồng/DTO/cấu hình/tiến độ và báo cáo 06; người dùng chốt chỉ local/test, chưa chọn provider thật. Không bắt đầu 07.
