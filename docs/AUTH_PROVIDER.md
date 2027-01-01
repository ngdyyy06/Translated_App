# Provider và phiên backend — Prompt 05

Cập nhật 01/01/2027. **Phần session: đã kiểm chứng local. Provider tổng thể: NEEDS_DECISION (O01/P02). Đăng nhập thật: BLOCKED_EXTERNAL.** Người dùng đã giao tiếp 06 và chốt chỉ local/test, chưa chọn provider thật; xem [OTP_AND_IDENTITIES.md](OTP_AND_IDENTITIES.md). PostgreSQL tiếp tục là database ứng dụng; không thay database bằng Firebase/Auth0.

## Đánh giá provider

Đây là đánh giá tài liệu, không phải xác nhận build/auth thật trên từng nền tảng. Firebase có hướng dẫn Google/phone Flutter; hướng dẫn phone phân biệt native Android/iOS và web. Cần xét điều kiện dịch vụ/vùng SMS trước khi sử dụng. [Firebase Flutter](https://firebase.google.com/docs/flutter/setup), [Phone auth](https://firebase.google.com/docs/auth/flutter/phone-auth).

Auth0 có SMS passwordless qua Twilio/custom phone provider. Quickstart Flutter Windows đang ghi **beta**, nên không chọn SDK beta làm cơ sở phát hành. Luồng qua trình duyệt theo giao thức là một lựa chọn để kiểm chứng riêng. [SMS](https://auth0.com/docs/authenticate/passwordless/authentication-methods/sms-otp), [Windows](https://auth0.com/docs/quickstart/native/flutter-windows), [các luồng OAuth/OIDC](https://auth0.com/docs/get-started/authentication-and-authorization-flow).

| Nền tảng | Firebase Authentication | Auth0 | Kiểm chứng của dự án ở 05 |
|---|---|---|---|
| Android | Có hướng dẫn Flutter/mobile Google và phone; cần project, fingerprint và thiết bị | Có luồng mobile; Google connection + SMS theo cấu hình tenant | Chưa build/auth thật |
| iPhone/iPad | Có hướng dẫn iOS; phone có yêu cầu APNs/fallback; cần Mac/Xcode | Có luồng mobile/callback; cần cấu hình bundle/tenant | Chưa có Mac/Xcode; chưa kiểm chứng |
| Web | Có Google popup/redirect và phone/reCAPTCHA; domain allowlist | Có hướng dẫn Flutter web/Universal Login | UI demo 04 đã chạy Chrome; auth thật chưa kiểm chứng |
| Windows | Không suy ra production từ việc plugin cài được; cần kiểm chứng browser flow riêng | SDK quickstart hiện beta; chỉ cân nhắc luồng giao thức ổn định qua browser sau spike | Chưa build/callback thật |
| macOS | Cần kiểm tra từng phương thức, keychain/callback; không suy ra phone từ Google | Cần kiểm chứng luồng browser/native cho macOS | Chưa có Mac; chưa kiểm chứng |
| Linux | Chưa có bằng chứng Flutter SDK native chính thức đáp ứng Google + phone; cần browser flow | Chưa xác minh SDK Flutter Linux ổn định; cân nhắc luồng browser theo giao thức | Chưa build/callback thật |

**DE_XUAT:** ưu tiên đánh giá Firebase cho Google + OTP trên mobile/web vì cùng hệ sinh thái Google và tài liệu Flutter/phone trực tiếp. Desktop cần spike luồng trình duyệt hệ thống trước khi chốt phát hành; chưa có căn cứ gọi cả sáu nền tảng đã hỗ trợ. Nếu yêu cầu một SDK native ổn định bao phủ toàn bộ ngay, chưa ứng viên nào được chứng minh đạt trong dự án này. Không tự hạ mục tiêu nền tảng hay dùng SDK beta.

Một phương án desktop cần đánh giá là mở trang auth web do dự án kiểm soát, rồi nhận mã dùng một lần ràng buộc giao dịch/callback; tuyệt đối không chuyển access/refresh token qua URL. Đây là **đề xuất chưa triển khai**, không phải chức năng sẵn có của plugin. Google cũng có hướng dẫn installed app/system browser/PKCE; điều đó không tự bổ sung OTP hoặc chứng minh client Flutter đã chạy. [Google installed applications](https://developers.google.com/identity/protocols/oauth2/native-app).

## Adapter hiện có và ranh giới

- `AUTH_MODE=google`: nhận **Google ID token trực tiếp**, dùng `google-auth-library.verifyIdToken`; chỉ allowlist client IDs đã cấu hình. SDK kiểm tra chữ ký/issuer/audience/lifetime; adapter kiểm tra thêm thời điểm hết hạn thực tế. Subject từ kết quả SDK là khóa `google + sub`. Không dùng email, display name, phone hay userId client làm khóa; không tự sao chép hồ sơ.
- `AUTH_MODE=fake`: chỉ dev/test; JWT thử ký bằng secret riêng với issuer `translated-app-development`, audience `google-development`. Identity ở namespace `development:google`, không trùng identity thật. Không chấp nhận chuỗi userId làm proof.
- `AUTH_MODE=disabled` mặc định: health vẫn dùng được; exchange/refresh không hoạt động; endpoint cần phiên trả 401. Không có fallback sang fake.
- Production bắt buộc mode thật, session secret 32 byte dạng hex và Google client IDs hợp lệ; fake/disabled/thiếu cấu hình đều bị từ chối trước khi phục vụ request. Không tự tạo credentials hoặc project.

Adapter Google trực tiếp là phần độc lập để kiểm chứng xác minh identity trong 05, **không phải quyết định chọn nhà cung cấp OTP**. Google ID token khác Firebase ID token. Nếu chọn Firebase, phải bổ sung adapter Firebase Admin `verifyIdToken` đúng project/issuer/audience và kiểm tra sign-in provider; không đưa token Firebase vào adapter Google hiện tại. Không tự chuyển namespace identity hoặc gộp theo email. [Google backend verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token), [Firebase ID token verification](https://firebase.google.com/docs/auth/admin/verify-id-tokens).

P02 còn chờ xác nhận: Google và phone có được đăng ký độc lập và liên kết sau không. `AUTH_ALLOW_REGISTRATION=false` mặc định; identity chưa có trả 401. Test bật true riêng trong DB test; đó không phải phê duyệt policy production. Tài khoản được tạo thử có ID cố định, chưa có username/settings, `onboardingRequired=true`; không tự chốt P03/P04/P05 hoặc triển khai 07/13.

## Phiên và hợp đồng runtime

- Access JWT dùng `jose` HS256 với issuer `translated-app`, audience `translated-app-api`, sub=account UUID, sid=session UUID, iat/exp. Không tự viết thuật toán mật mã. Khóa chỉ ở backend; tất cả tiến trình của cùng môi trường dùng cùng khóa quản lý qua secret store. Thay khóa hiện tại làm access token cũ mất hiệu lực; chưa có cơ chế nhiều signing key để xoay không gián đoạn. [Thư viện jose](https://github.com/panva/jose).
- Refresh token là 32 byte ngẫu nhiên từ Node crypto, base64url 43 ký tự; PostgreSQL chỉ lưu SHA-256. Mỗi refresh khóa dòng session, lưu hash đã dùng vào `session_refresh_history`, thay hash hiện hành trong cùng transaction. Replay thu hồi session rồi **commit trước khi trả 401**, kể cả refresh đồng thời. Client phải single-flight refresh; sau mất response không retry credential cũ, cần đăng nhập lại. Không trượt thời hạn family khi refresh.
- Thời hạn kỹ thuật mặc định access 900 giây, refresh 30 ngày; biến môi trường giới hạn tương ứng 1–3600 giây và 60–7776000 giây. Đây là giá trị triển khai cấu hình được, chưa phải chính sách retention/phát hành. Không tự xóa history theo lịch khi O04 chưa chốt.
- Transport hiện tại: JSON request/response, access qua `Authorization: Bearer`; không cookie ambient, không localStorage/query token. Native cần secure storage khi làm 13/16; web giai đoạn này chỉ giữ token trong RAM và đăng nhập lại khi tải lại. Chưa có persisted web login/cookie flow; nếu đổi sang HttpOnly cookie phải thêm CSRF và xét CORS.
- Sáu route runtime: exchange Google, refresh, logout, list sessions phân trang, revoke session của mình. Thành công dùng envelope `success/data/requestId/timestamp`; POST 201, GET/DELETE 200. Lỗi không lộ proof/subject/hash/chi tiết provider. `deviceId` là nhãn client tự đặt, không phải bằng chứng sở hữu thiết bị.
- HTTP guard kiểm tra chữ ký + DB session/account mỗi request. Session hết hạn/thu hồi hoặc account không active bị chặn. Revoke của người khác trả 404; revoke lại phiên khác của mình idempotent. Logout bằng access token đã bị thu hồi trả 401.
- Socket `/chat`: token duy nhất ở `handshake.auth.accessToken`, origin web theo allowlist; không cấp quyền chọn room. Guard kiểm tra DB mỗi packet và `session.check`; socket trong cùng process ngắt khi revoke commit. Kiểm tra định kỳ 1 giây phát hiện access hết hạn, account disabled và revoke ngoài process (cộng thời gian query); DB lỗi thì ngắt. Không có business events/chat broadcast trong 05. 10 phải kiểm tra phiên/quyền ngay trước phát nội dung; polling không thay kiểm tra quyền trước phát.
- `session.check` chỉ phản hồi `{userId,sessionId}` của chính kết nối, không có nội dung chat. Reconnect phải dùng access còn hiệu lực; refresh thực hiện qua HTTP. Không token qua query/room client.

## Cấu hình và chạy an toàn

1. Cài từ lockfile bằng `npm ci --ignore-scripts`. Bổ sung `google-auth-library` 11.4.1 (SDK Google), `jose` 6.3.1 (JWT chuẩn), NestJS websocket/platform-socket.io 12.8.0 khớp NestJS hiện có; socket.io-client 4.8.4 chỉ phục vụ test. Không thêm ORM/provider database.
2. Cấu hình qua môi trường riêng: `AUTH_MODE=google`, `GOOGLE_CLIENT_IDS` là danh sách OAuth client IDs phân cách dấu phẩy; `AUTH_SESSION_SECRET` sinh ngẫu nhiên 32 byte hex ngoài Git. Không dùng giá trị mẫu làm secret. Không truyền client secret/service-account key vào app Flutter.
3. Project OAuth, consent screen, allowlisted origins/callback và client IDs phải được chủ dự án tạo/cấp theo phạm vi duyệt. Client 13 phải dùng SDK/luồng chính thức, kiểm tra state/nonce/PKCE đúng nền tảng; endpoint exchange hiện tại không phải callback nhận authorization code hay Google form POST.
4. Người vận hành duyệt/chạy migration theo quy trình riêng. 05 không tự migrate DB phát triển/production. Migration mới thêm history, không sửa/xóa session hiện có. Rollback xóa history nên không dùng rollback tùy tiện trên hệ thống đang có refresh traffic.
5. `npm test`, `npm run test:auth`, `npm run test:contracts`, `npm run db:test`, `npm run verify:local`. DB test dùng cluster đã xác minh trong `.local`, tạo tên DB ngẫu nhiên, chỉ migrate/seed DB đó rồi dọn. `POSTGRES_BIN` có thể trỏ binary PostgreSQL theo hướng dẫn local, không cần đổi PATH toàn máy.
6. Google smoke thật **tắt mặc định**. Chỉ khi có quyền/cấu hình, truyền `RUN_GOOGLE_AUTH_SMOKE=1`, `GOOGLE_SMOKE_ID_TOKEN` và cấu hình Google qua môi trường riêng rồi chạy `npm run test:auth`. Không paste proof/key vào chat hoặc dòng lệnh được ghi lịch sử. Smoke chỉ xác minh Google, không cấp phiên trên DB phát triển; không gọi SMS/dịch/ảnh tính phí.

## Điều kiện còn thiếu để nghiệm thu toàn bộ 05

- Xác nhận P02 và O01; ngân sách/vùng SMS, account linking/không tự gộp và điều kiện phát hành desktop liên quan. Các đề xuất khác giữ trạng thái.
- OAuth client/project cấu hình thật; chạy Google smoke và kiểm chứng login/callback trên nền tảng có điều kiện. Hiện chỉ test SDK bằng certificate local và session qua fake proof, không có Google login thật.
- Nếu chốt Firebase/Auth0, triển khai và kiểm thử adapter của provider đó trước khi dùng; adapter Google trực tiếp không giả làm tích hợp Firebase/Auth0.

06 đã triển khai OTP/identity local opt-in với adapter development, không SMS thật. Cờ quản lý identity local tắt mặc định và bị từ chối nếu bật production; không tự phê duyệt P02/O01/O03 cho sản phẩm thật. Chưa thực hiện 07, business realtime 10 hoặc Flutter login 13; không tạo OAuth project, bật billing, gửi SMS hoặc triển khai dịch vụ.
