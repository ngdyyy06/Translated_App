# Prompt 05 — Kế hoạch xác thực và phiên backend

**Goal:** Xác minh Google và quản lý phiên PostgreSQL cho HTTP/Socket.IO.

**Architecture:** Adapter proof tách khỏi session; SDK xác minh Google, jose cấp/kiểm tra access JWT; refresh opaque xoay trong giao dịch PostgreSQL, chỉ lưu hash. Guard luôn kiểm tra trạng thái tài khoản và phiên bền vững.

**Tech Stack:** NestJS/TypeORM/PostgreSQL hiện có, google-auth-library, jose, Socket.IO qua NestJS; khóa phiên bản trong lockfile.

**Spec:** Prompt 05, kế hoạch §4.1/9/10, C11/C12/C19, P02/O01 trong DECISIONS.md.

## Ràng buộc

- Chỉ 05; không triển khai OTP, liên kết, onboarding/profile hoặc Flutter login.
- Không tự chọn quyết định chi phí/provider; hỏi điểm chặn, tiếp tục session độc lập. Không tài khoản cloud/billing/SMS hoặc OAuth thật khi thiếu cấu hình.
- Không commit/push; không migration/seed trên database phát triển. Chỉ tạo/xóa database test của lần chạy.
- Fake chỉ khi bật tường minh dev/test; production thiếu cấu hình hoặc dùng fake phải bị từ chối.

## Điểm kiểm tra ưu tiên

1. Proof hết hạn/sai issuer/audience/chữ ký không được tạo phiên; chỉ subject đã xác minh xác định account.
2. Cùng identity đăng nhập đồng thời phải cùng account; email giống nhau không gộp account.
3. Refresh đồng thời/replay phải xoay nguyên tử và thu hồi family khi dùng lại; lỗi không rollback thu hồi.
4. Phiên hết hạn/thu hồi/account disabled bị chặn ở HTTP và socket đang mở; không room tùy ý.
5. Malformed input, token qua query và origin lạ bị từ chối; log/response không chứa proof, hash hoặc lỗi provider.

## Thực hiện

- [x] Adapter/config: `apps/api/src/config/auth.ts`, `auth/identity-verifier.ts`; test cấu hình production và SDK verification với certificate local.
- [x] Session: `session.service.ts`, migration refresh history; kiểm thử PostgreSQL thật, concurrency/rollback/replay/thu hồi.
- [x] HTTP/Socket: controller/envelope/guards/gateway/adapter; HTTP và websocket/polling thật với provider giả có nhãn.
- [x] Hợp đồng/types, `docs/AUTH_PROVIDER.md`, hướng dẫn cấu hình và tiến độ; build/unit/contracts/db/auth/verify:local đạt. Phạm vi và bằng chứng trong IMPLEMENTATION_STATUS.md.
- [ ] P02/O01 cần người dùng xác nhận; adapter đúng provider nếu chọn Firebase/Auth0. Google login/callback/smoke thật còn thiếu credentials, không tính chứng chỉ local là đăng nhập thật.

Thực hiện trực tiếp trong phiên theo yêu cầu “làm hoàn chỉnh”; không tạo bước duyệt kế hoạch hoặc commit từ ví dụ skill. Các quyết định sản phẩm đang hỏi vẫn là điều kiện trước phần phụ thuộc.
