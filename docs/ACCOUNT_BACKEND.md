# Tài khoản, hồ sơ và settings — Prompt 07

Các quyết định P03/P04/P05 cho 07 được người dùng xác nhận ngày 01/01/2027: username ASCII 3–30 ký tự `a-z`, số, `.`/`_`, chưa cho đổi; tên hiển thị 1–80 Unicode scalar; bio tùy chọn tối đa 500; hai ngôn ngữ chọn độc lập, chỉ vi/en/ja. Phạm vi backend 07 độc lập với việc chọn provider thật: session local của 05–06 dùng để kiểm thử, không nâng trạng thái Google/SMS production.

## API đã triển khai

- `GET /v1/me`: SessionGuard xác định actor; một SQL statement đọc profile/settings cùng snapshot. Trả `Me={id,onboardingRequired,profile,settings}`; trước onboarding username/settings có thể null. Profile chỉ có id, username, displayName, bio, avatarAvailable; không phone/identity/provider subject/normalized username/object key/hash/token.
- `POST /v1/me/onboarding`: đúng `{username,displayName,receiveLanguage,interfaceLanguage}`. Khóa account `FOR UPDATE`, kiểm tra lại session, ghi username/display name và settings version 1 cùng transaction; 201 với Me chỉ sau commit. Duy nhất username do constraint `users_username_unique` trên generated normalized column bảo vệ; đúng lỗi constraint này chuyển thành 409 `USERNAME_TAKEN`, lỗi DB khác không bị che thành lỗi username. Hai yêu cầu cùng account chỉ một được onboarding; có username/settings sẵn thì 409 `INVALID_STATE`, không ghi đè kể cả trạng thái partial từ import/SQL cũ. Đọc `/me` để kiểm tra sau mất response; không đổi username bằng cách onboarding lại.
- `PATCH /v1/me/profile`: body không rỗng, chỉ `{displayName?,bio?}`; cần onboarding hoàn tất. Username, ID, ngôn ngữ, identity, avatar/object key không được nhận. Khóa account `FOR UPDATE` và chỉ thay trường được gửi; hai bản vá khác trường đồng thời giữ cả hai thay đổi. Trả 200 với Me; không tăng settingsVersion. `bio:null` xóa về null, `bio:""` giữ chuỗi rỗng.
- `GET /v1/me/settings`: chỉ account đã có username/settings; thiếu trả 403 `ONBOARDING_REQUIRED`.
- `PUT /v1/me/settings`: nhận đúng `{receiveLanguage,interfaceLanguage,expectedSettingsVersion}`; chỉ vi/en/ja và decimal string int64 dương, không coercion số JS/leading zero. Version cũ trả 409 `SETTINGS_VERSION_CONFLICT`. No-op trả nguyên dữ liệu/version/timestamp; thay đổi ít nhất một ngôn ngữ tăng version một lần bởi trigger PostgreSQL. Ở trần int64, từ chối thay đổi bằng 409, không wrap hoặc trả số mất chính xác.
- Actor chỉ từ session, không nhận account ID từ body. Route `/users/{id}/settings` không có. Session/account được kiểm tra lại sau khi lấy lock, nên phiên bị thu hồi trong lúc chờ không được ghi thay đổi.

Validation sai/field ngoài DTO trả 400; GET/PATCH/PUT trả 200, POST onboarding 201, envelope thống nhất với 05. Tên bắt buộc không chỉ chứa whitespace; whitespace hợp lệ ở đầu/cuối vẫn được lưu và tính trong giới hạn. Bio cho phép xuống dòng/CRLF. Đếm Unicode scalar/code point, không đếm UTF-16 code units hoặc grapheme cluster: emoji đơn có thể gồm hai code units nhưng tính một scalar, dấu kết hợp/ZWJ tính từng scalar. Từ chối NUL và surrogate lẻ vì không thể lưu nguyên văn trong PostgreSQL UTF8; không normalize, trim, đổi case hoặc cắt nội dung hợp lệ.

Chỉ username mới qua onboarding áp policy ASCII đã duyệt; uppercase/space/Unicode trong input username bị từ chối, không tự sửa input. Dữ liệu cũ không được migrate hoặc viết lại. Constraint chuẩn hóa Unicode/casefold có sẵn vẫn phát hiện collision với tên cũ có case/space khác. Chưa cho đổi username qua API; bước 08 khi triển khai lookup phải dùng dạng chuẩn hóa PostgreSQL, không chỉ lowercase ở client. Giới hạn hồ sơ áp cho trường mới ghi qua API; không tự quét/sửa dữ liệu lịch sử.

## Giao dịch và mốc ngôn ngữ

Settings mutation khóa account `FOR SHARE`, kiểm tra lại session rồi khóa dòng `user_settings FOR UPDATE`, kiểm tra session thêm lần nữa sau khi chờ settings; so version và update trong cùng transaction. Không giữ khóa session trong khi chờ account, tránh đảo thứ tự với refresh 05. Gửi tin hiện có trigger `accept_message_snapshot()` khóa cùng dòng settings `FOR SHARE` trước khi lấy receive_language/version rồi cập nhật sequence conversation. Snapshot và content tin đã nhận bị trigger bất biến bảo vệ.

Nếu send giữ SHARE trước, PUT settings chờ send commit; tin đó giữ ngôn ngữ/version cũ. Sau PUT commit, tin tiếp theo dùng mới. Nếu settings update giữ row lock trước, send chờ và dùng giá trị mới khi được chấp nhận. Các thứ tự được kiểm tra trên PostgreSQL thật; không suy ra từ Promise hoặc thời gian response. [PostgreSQL row locks](https://www.postgresql.org/docs/18/explicit-locking.html).

Tính duy nhất username vẫn do unique constraint trên generated `username_normalized` ở PostgreSQL (NFC/casefold/btrim) bảo đảm. Raw username/profile không tự chuẩn hóa/đổi chữ khi đọc. Chưa sửa schema hoặc chính sách cũ chỉ để chọn policy sản phẩm mới. [PostgreSQL string functions](https://www.postgresql.org/docs/18/functions-string.html).

Account service chỉ phụ thuộc database; không gọi Google/OTP/Translation/Storage, không tạo translation job hoặc outbox khi đọc/đổi settings/profile. Bản dịch và targetLanguage/settingsVersion của tin cũ giữ nguyên. Durable settings event/sync feed thuộc 10, chưa tự phát Socket.IO business event ở 07.

## Kiểm chứng

`npm run db:test` dùng PostgreSQL 18.6/UTF8/UTC và database test ngẫu nhiên. Test account/profile HTTP gồm onboarding atomically, username race hai account/cùng account, rollback do storage failure, unique collision với normalized legacy username, boundary 3/30 username và 80/500 Unicode, validation/privacy/ID injection, patch partial song song, session guard, nullable state, Unicode/NFD/emoji nguyên văn, int64 version, stale/no-op/concurrent updates, thu hồi phiên trong lúc chờ row lock, send giữ lock trước settings update và tin sau commit. Hồi quy schema có chiều settings update trước send. Dữ liệu cũ và tổng số job/outbox không đổi do API profile/settings. Thu console ở test profile và xác nhận không chứa hồ sơ/token/key.

Không migrate/seed DB phát triển, không thêm dependency hoặc gọi provider thật. Schema hiện có đủ dùng, không thêm migration 07. Tìm kiếm/public profile/follow/block API thuộc 08; avatar upload và secure download chưa thuộc 07; Flutter integration ở bước sau. Cờ avatarAvailable chỉ phản ánh metadata hiện có, không cấp URL/quyền tải ảnh. Google/SMS/callback thật còn giữ các giới hạn ở 05–06.
