# Nghiệm thu Prompt 07 — Tài khoản/hồ sơ/settings backend

Ngày 01/01/2027. **DONE_VERIFIED — backend local, PostgreSQL thật, auth fixture development/test.** Người dùng đã đồng ý cả ba quy tắc P03/P04/P05 và yêu cầu hoàn chỉnh 07. Không nghiệm thu provider Google/SMS thật hoặc UI/native ở mốc này.

## Phạm vi hoàn thành

- Năm route: GET me, POST onboarding, PATCH profile, GET/PUT settings. SessionGuard xác định account, không tin ID client; mutation kiểm tra lại account/session khi lấy lock. Me/profile projection không có phone/identity/normalized username/private object key/token/hash.
- Username 3–30 ASCII a-z/số/._, chưa cho đổi. PostgreSQL generated normalized column và unique constraint quyết định collision; trùng trả 409 USERNAME_TAKEN, không kiểm tra rồi ghi tách rời. Case/space khác của dữ liệu cũ vẫn được constraint phát hiện. Không rewrite dữ liệu lịch sử.
- Onboarding ghi username/displayName và hai ngôn ngữ/version 1 cùng transaction; response sau commit. Hai request cùng account chỉ một thành công; đã có username/settings trả INVALID_STATE, không ghi đè. Storage failure rollback cả profile/settings.
- Tên bắt buộc không toàn whitespace, 1–80 Unicode scalar; bio tùy chọn tối đa 500. Không trim/normalize/đổi case/cắt nội dung hợp lệ, giữ Unicode/NFD/emoji/CRLF. Từ chối NUL/surrogate lẻ không lưu được ở UTF8. Bio null khác chuỗi rỗng; PATCH chỉ thay trường được gửi, concurrent patch khác trường không làm mất dữ liệu. Username/owner/settings/avatar không được sửa bằng PATCH profile.
- Hai ngôn ngữ độc lập vi/en/ja; expectedSettingsVersion là decimal int64 string. Stale trả 409, no-op giữ version/timestamp, đổi ngôn ngữ tăng version một lần, không tràn int64. Cùng settings row lock với trigger send tạo mốc nhận tin rõ ràng. Không sửa tin/bản dịch cũ, không gọi dịch hoặc tạo job/outbox từ account service.

## File chính

- [Account service](../apps/api/src/accounts/account.service.ts), [controller](../apps/api/src/accounts/account.controller.ts), [profile validation](../apps/api/src/accounts/profile-validation.ts), [settings validation](../apps/api/src/accounts/settings-validation.ts), lỗi domain và filter an toàn.
- [Account integration test](../apps/api/test/database/account.mjs), [profile integration test](../apps/api/test/database/profile.mjs), test runner PostgreSQL riêng.
- DTO Me/OwnProfile/OnboardingRequest/UpdateProfileRequest và negative typechecks trong contracts/v1.
- [Hướng dẫn backend](../docs/ACCOUNT_BACKEND.md), [API](../docs/API_CONTRACT.md), [quyết định](../docs/DECISIONS.md), [tiến độ](../docs/IMPLEMENTATION_STATUS.md).

Không thêm dependency/migration; TypeORM/PostgreSQL và schema normalization/version/snapshot hiện có được giữ nhất quán. Ba migration/21 bảng vẫn là schema hiện tại.

## Bằng chứng kiểm chứng

Môi trường: Windows, Node 26.14.0, TypeORM 1.1.4, PostgreSQL 18.6 UTF8/UTC, HTTP/Socket.IO local với auth fixture có nhãn. Không mock database hoặc gọi provider thật mặc định.

| Lệnh | Kết quả |
|---|---|
| npm run db:test | Exit 0, 17/17 nhóm: migration/ràng buộc/hồi quy auth/OTP, account/settings, onboarding/profile, concurrency/rollback/privacy/Unicode/snapshot |
| npm test | Exit 0, 31/31 unit |
| npm run test:contracts | Exit 0, 11/11; TypeScript và hai negative check mới cho immutable username/server-owned actor |
| npm run test:auth | Exit 0, 4 PASS + 1 Google smoke thật SKIP |
| npm run verify:local | Exit 0, build/31 unit/TypeORM UTF8/2 HTTP e2e |
| npm ls --depth=0 | Exit 0 |
| git diff --check | Exit 0 |

Test HTTP mới fail trước route/validation. Regression khi revoke trong lúc chờ settings lock đã tái hiện lỗi trước sửa: API kiểm tra phiên sau account lock nhưng chưa kiểm tra sau settings lock. Đã thêm lần kiểm tra đúng điểm và chạy lại 17 nhóm đạt; version không bị ghi khi request bị từ chối. Không che lỗi bằng mock.

Các bài quan trọng khác: hai account chọn cùng username, hai onboarding cùng account, collision username cũ được chuẩn hóa; lỗi settings insert không để lại profile dở dang; username 3/30 và Unicode 80/500 boundary; PATCH partial song song; ID/field injection; raw Unicode/NFD/emoji giữ nguyên; session revoke khi chờ account hoặc settings; send giữ SHARE trước update và tin sau commit; chiều settings trước send trong hồi quy schema; tin/bản dịch cũ và job/outbox không đổi. Console test profile không lộ nội dung hồ sơ/token/key.

## Bảo toàn và giới hạn

- Giữ thay đổi 05–06 và phần nền 07 đã có; không reset, stage, commit hoặc push. `.env`/database phát triển/cấu hình máy không sửa. Chỉ DB test ngẫu nhiên do script tạo được migrate/seed/drop, cluster do test bật được dừng sạch.
- Không OAuth project/billing/SMS/dịch/ảnh thật. 05 còn quyết định provider/Google thật, 06 chỉ local/test; nghiệm thu 07 không nâng các trạng thái đó hoặc tuyên bố production.
- Public user/search/follow/block API thuộc 08; avatar upload/download riêng tư và Flutter UI chưa thuộc 07. AvatarAvailable chỉ là metadata, không cấp quyền tải ảnh. Business settings realtime/durable feed thuộc 10.
- Không tự sửa partial/legacy onboarding state từ SQL/import hoặc viết lại profile cũ. Không thay retention/xóa tài khoản, xuất schema.sql/ERD tổng thể hoặc thực hiện 08.

Không còn policy chặn phạm vi 07 đã giao. Mốc backend 07 hoàn tất; dừng tại đây để người dùng tự commit/push khi muốn.
