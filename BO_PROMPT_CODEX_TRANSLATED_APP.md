# Bộ prompt triển khai Translated App bằng Codex

Ngày lập: 31/12/2026. Bám theo `KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md` phiên bản 1.0 trong cùng thư mục. Đây là hướng dẫn triển khai; chưa có nhiệm vụ lập trình nào trong bộ này được thực hiện.

## Cách sử dụng

1. Mở Codex tại `D:\Users\ADMIN\Documents\Project\Translated_App`.
2. Gửi prompt 00 trước. Đọc kết quả và trả lời những quyết định sản phẩm thực sự còn thiếu nếu có.
3. Sau đó gửi từng prompt theo thứ tự 01 đến 23. Có thể dùng cùng cuộc chat hoặc mở cuộc chat mới tại cùng thư mục.
4. Mỗi khối `text` bên dưới là một prompt hoàn chỉnh để sao chép. Chúng yêu cầu Codex đọc quy tắc chung trong chính file này, nên không cần dán lại toàn bộ bối cảnh mỗi lần.
5. Chỉ chuyển bước khi kiểm tra của bước hiện tại đã đạt hoặc phần còn chờ đã được ghi rõ và không chặn bước tiếp theo. Không chạy đồng thời các prompt sửa cùng backend/database/client.
6. Prompt 24 dùng khi đã có nơi triển khai và ngân sách. Prompt 25 dùng khi chuẩn bị phát hành công khai; không phải lệnh tự xuất bản lên các kho ứng dụng.
7. Sau mỗi nhiệm vụ, Codex cập nhật `docs/IMPLEMENTATION_STATUS.md`. File này được tạo ở nhiệm vụ 00 để lưu tiến độ xuyên cuộc chat.

Không gửi cả 26 prompt cùng một lúc. Mục đích của cách chia này là có kết quả chạy được và kiểm tra được sau từng bước.

## 1. Quy tắc chung áp dụng cho mọi prompt

### Nguồn yêu cầu và giới hạn phạm vi

- Đọc hướng dẫn `AGENTS.md` áp dụng cho thư mục hiện tại nếu có; kiểm tra mã nguồn và tiến độ trước khi sửa.
- Nguồn yêu cầu chính là `KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md`. Quyết định người dùng xác nhận sau đó được ghi vào `docs/DECISIONS.md`, có nội dung và trạng thái rõ ràng.
- Các mục trong phần “Đề xuất và quyết định còn mở” của kế hoạch không tự biến thành yêu cầu đã được duyệt. Có thể thực hiện nền tảng độc lập trong khi chờ quyết định; chỉ hỏi phần thông tin thực sự thiếu cho nhiệm vụ hiện tại.
- Không đổi stack chính: Flutter/Dart, NestJS/TypeScript, PostgreSQL, Socket.IO, Google Cloud Translation NMT, Google Cloud Storage. Thư viện bổ trợ chọn bản ổn định tương thích, ghi lý do và khóa phiên bản trong lockfile.
- Chỉ dịch chữ trong chat, giữa Việt/Anh/Nhật. Giữ nguyên trang cá nhân và ảnh. Không OCR, chỉnh ảnh, nén/chuyển mã ảnh hay thêm bot AI.
- Ngôn ngữ đích của mỗi tin được chốt khi backend chấp nhận tin; thay đổi sau đó không dịch lại lịch sử.
- Không tự thêm chat nhóm, gọi thoại/video, story, bảng tin, microservice hoặc hệ thống thanh toán.
- Chỉ làm nhiệm vụ được giao và sửa lỗi trực tiếp cản trở nhiệm vụ đó; không chuyển sang nhiệm vụ tiếp theo trong cùng lượt.

### Cách làm việc

- Đây là yêu cầu thực hiện công việc: tạo/sửa mã hoặc tài liệu đúng phạm vi, chạy kiểm tra, không chỉ trả lại một kế hoạch khác.
- Giữ các thay đổi và dữ liệu sẵn có. Không reset repository, xóa database/volume, ghi đè file người dùng hoặc sửa cấu hình hệ thống toàn máy nếu chưa có chỉ dẫn phù hợp.
- Kiểm tra môi trường trước khi cài thêm công cụ. Khi cần công cụ/quyền chưa có, ghi rõ điều gì bị chặn và tiếp tục các phần độc lập có thể làm.
- Không tự tạo tài khoản dịch vụ, bật billing, dùng thông tin thanh toán, gửi SMS thật, gọi API tính phí hoặc công khai ứng dụng khi chưa có cấu hình và phạm vi sử dụng được xác nhận. Không hỏi lại nếu người dùng đã cung cấp đủ điều kiện đó trong phiên.
- Dùng adapter giả chỉ trong development/test, có nhãn rõ ràng. Build production phải từ chối khởi động khi thiếu cấu hình thật bắt buộc; không âm thầm chuyển sang đăng nhập giả, dịch giả hay ảnh công khai.
- Giữ API key, token, OTP và thông tin database ngoài mã nguồn; cung cấp `.env.example` bằng giá trị mẫu. Không in khóa thật hoặc nội dung chat vào log/báo cáo.
- Kiểm tra tài liệu chính thức khi API/thư viện chưa rõ; không đoán hỗ trợ nền tảng. Chưa có macOS/Xcode thì ghi iOS/macOS chưa được build/kiểm thử, không báo đã hỗ trợ hoàn chỉnh.

### Kiểm tra và bàn giao

- Chạy kiểm tra có ý nghĩa cho thay đổi; ưu tiên phân quyền, dữ liệu thật trên PostgreSQL test, giao dịch đồng thời, idempotency, lỗi mạng và các quy tắc dịch. Không dùng SQLite thay cho PostgreSQL trong bài kiểm tra hành vi đặc thù PostgreSQL.
- Kiểm tra tự động không dùng nhà cung cấp thật theo mặc định. Những bài smoke test có tính phí phải tách riêng và chỉ chạy khi có cấu hình cho phép.
- Khi kiểm tra lỗi, sửa trong phạm vi hiện tại rồi chạy lại phần liên quan. Không báo đạt khi chưa chạy được.
- Cập nhật `docs/IMPLEMENTATION_STATUS.md`: ID nhiệm vụ, trạng thái, file chính, lệnh đã chạy, kết quả, phần chưa kiểm chứng và bước tiếp theo. Ghi phụ thuộc còn chặn nhiệm vụ sau.
- Trạng thái dùng: `TODO`, `IN_PROGRESS`, `DONE_LOCAL`, `DONE_VERIFIED`, `BLOCKED_EXTERNAL`, `NEEDS_DECISION`. Kết quả local với provider giả không được đánh dấu đã tích hợp dịch vụ thật.
- Cuối lượt báo ngắn gọn: đã làm gì, file chính, kiểm tra và kết quả, phần bị chặn/thông tin cần bổ sung nếu có. Dừng sau nhiệm vụ hiện tại.

## 2. Danh sách nhiệm vụ và phụ thuộc

Thứ tự dưới đây được sắp để có thể gửi tuần tự. Cột phụ thuộc liệt kê phần cốt lõi; vẫn cần đọc tiến độ thực tế.

| ID | Nhiệm vụ | Phụ thuộc chính | Kết quả mong đợi |
|---|---|---|---|
| 00 | Kiểm tra dự án và lập sổ quyết định | Không | Biết môi trường, tiến độ và điểm còn mở |
| 01 | Khung backend và môi trường local | 00 | NestJS chạy, PostgreSQL local kết nối được |
| 02 | Database và migration | 01 | Schema, ràng buộc, dữ liệu test |
| 03 | Hợp đồng API và sự kiện | 02 | Client/backend có cấu trúc dữ liệu thống nhất |
| 04 | Khung Flutter và bộ ngôn ngữ giao diện | 00, 03 | App chạy, bố cục thích ứng |
| 05 | Xác thực Google và phiên backend | 02, 03 | Google được xác minh, phiên có thể thu hồi |
| 06 | OTP số điện thoại và liên kết tài khoản | 05 | Đăng nhập số điện thoại, không tự gộp sai tài khoản |
| 07 | Hồ sơ, username và ngôn ngữ backend | 05 | Tài khoản hoàn tất hồ sơ và chọn ngôn ngữ |
| 08 | Follow, chặn và tin nhắn chờ backend | 07 | Quy tắc liên hệ được thực thi |
| 09 | Chat chữ qua API và lịch sử | 08 | Lưu tin bền vững, chống gửi trùng |
| 10 | Chat thời gian thực, outbox và receipt | 09 | Nhiều thiết bị nhận cập nhật đúng quyền |
| 11 | Worker dịch và hạn mức, dùng provider giả | 09, 10 | Luồng dịch bền vững được kiểm thử |
| 12 | Google Translation NMT thật | 11 | Adapter thật, không gọi lại khi đọc lịch sử |
| 13 | Flutter: đăng nhập và tạo tài khoản | 04–07 | Client đăng nhập backend và onboarding |
| 14 | Flutter: hồ sơ, tìm kiếm và follow | 08, 13 | Tìm và kết nối được với người khác |
| 15 | Flutter: màn hình chat chữ và bản dịch | 10–14 | Hai client chat có dịch và xem bản gốc |
| 16 | Offline, lưu cục bộ và đồng bộ lại | 15 | Mất mạng không làm trùng/mất tin |
| 17 | Backend lưu và gửi ảnh riêng tư | 09 | Upload nguyên ảnh có phân quyền |
| 18 | Flutter gửi và xem ảnh | 15, 17 | Gửi/nhận ảnh không xử lý nội dung |
| 19 | Trả lời, xóa phía mình và thu hồi | 10, 15–18 | Đồng bộ thao tác và xử lý tác vụ dịch đến muộn |
| 20 | Thông báo nền | 13, 15, 18 | Báo có tin khi app không mở |
| 21 | Báo cáo, xóa tài khoản và vận hành nội bộ | 08, 17, 19 | Có luồng hỗ trợ người dùng thật |
| 22 | Kiểm thử tích hợp và khả năng phục hồi | 05–21 | Báo cáo lỗi, kiểm tra quyền và độ tin cậy |
| 23 | Build và kiểm thử đa nền tảng | 22 | Ma trận nền tảng và các bản build khả dụng |
| 24 | Triển khai staging/beta theo lời mời | 22, 23 + hạ tầng | Có môi trường thử nghiệm thật và rollback |
| 25 | Chuẩn bị bản phát hành công khai | 24 | Bộ hồ sơ, build và quyết định sẵn sàng phát hành |

## 3. Các prompt để sao chép

### Prompt 00 — Kiểm tra dự án và ghi nhận quyết định

```text
Làm nhiệm vụ 00 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md và mục 1 của BO_PROMPT_CODEX_TRANSLATED_APP.md. Tuân thủ quy tắc chung và chỉ thực hiện nhiệm vụ 00.

Kiểm tra file hiện có, AGENTS.md, trạng thái Git nếu là repository, Flutter/Dart, Node/npm, PostgreSQL, Docker nếu có, Android SDK và công cụ build Windows. Không tự thay đổi thiết lập hệ thống toàn máy.

Tạo docs/IMPLEMENTATION_STATUS.md với đầy đủ nhiệm vụ 00–25 và trạng thái ban đầu; docs/DECISIONS.md phân biệt đã chốt, đề xuất và chưa có quyết định; docs/ENVIRONMENT.md ghi phiên bản, công cụ thiếu và lệnh kiểm tra. Không đánh dấu nhiệm vụ khác đã hoàn thành.

Đưa vào sổ quyết định các điểm còn mở: quyền chat/tin nhắn chờ, đăng nhập Google hoặc số điện thoại và liên kết, quy tắc username, thời hạn thu hồi, hạn mức ảnh, thứ tự phát hành, provider xác thực, ngân sách và chính sách xóa dữ liệu. Chỉ hỏi gộp những mục đang thực sự chặn bước tiếp theo; tiếp tục ghi nhận môi trường độc lập trong lúc chờ.

Chưa tạo ứng dụng hoặc cấu hình cloud thật. Bàn giao kết quả kiểm tra và chỉ rõ nhiệm vụ 01 có thể bắt đầu đến đâu.
```

### Prompt 01 — Khởi tạo backend và môi trường local

```text
Làm nhiệm vụ 01 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, mục 1 của BO_PROMPT_CODEX_TRANSLATED_APP.md và docs/IMPLEMENTATION_STATUS.md; chỉ làm nhiệm vụ 01.

Tạo cấu trúc apps/api cho NestJS/TypeScript, docs và cấu hình local phù hợp repository hiện có. Dùng phiên bản Node/Nest ổn định tương thích và lockfile. Backend có cấu hình môi trường được kiểm tra, health/liveness, readiness kiểm tra database, xử lý lỗi thống nhất và CORS theo cấu hình.

Kết nối PostgreSQL local. Nếu Docker dùng được, tạo compose local với volume riêng và port tránh xung đột; không xóa volume hoặc ảnh hưởng database đang có. Nếu Docker chưa dùng được, hỗ trợ DATABASE_URL tới PostgreSQL sẵn có và ghi rõ cách khởi động.

Chọn một công cụ truy cập database và migration tương thích Nest/PostgreSQL, ghi lý do ngắn rồi dùng nhất quán. Tạo .env.example, .gitignore và README với lệnh cài, chạy, build, kiểm tra. Chưa làm auth/chat hoặc thêm microservice.

Chạy build, kiểm tra health và kết nối database nếu môi trường cho phép. Ghi trạng thái thật và phần thiếu vào tiến độ; dừng ở nhiệm vụ 01.
```

### Prompt 02 — Database và migration

```text
Làm nhiệm vụ 02 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung của BO_PROMPT_CODEX_TRANSLATED_APP.md, sổ quyết định và tiến độ. Chỉ làm database/migration.

Thiết kế schema PostgreSQL từ mục 7 của kế hoạch, phù hợp công cụ migration đã chọn. Bảo đảm ID tài khoản cố định; username chuẩn hóa duy nhất; follow/block không lặp; chat riêng có cặp người dùng chuẩn hóa; mã gửi duy nhất theo người gửi; thứ tự tin duy nhất theo cuộc trò chuyện; bản dịch giữ cố định targetLanguage/settingsVersion.

Bổ sung cấu trúc job dịch, outbox, receipt/cursor, ảnh và usage đủ cho các bước sau. Không tạo nhiều bảng dư nếu có mô hình đơn giản tương đương; ghi rõ lựa chọn. Dùng UTF-8, thời gian UTC và chỉ mục cho lịch sử phân trang theo mốc.

Tạo migration có thể dựng database trống, seed tài khoản/hội thoại giả chỉ cho dev/test và sơ đồ dữ liệu trong docs/DATA_MODEL.md. Không chạy seed hoặc migration phá hủy trên dữ liệu thật.

Kiểm tra trên PostgreSQL test: migration chạy được, tranh chấp username và gửi trùng bị ràng buộc đúng, khóa ngoại hợp lệ. Kiểm tra dọn dữ liệu chỉ trong database test có định danh rõ. Cập nhật tiến độ.
```

### Prompt 03 — Hợp đồng API và sự kiện

```text
Làm nhiệm vụ 03 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md và tiến độ; chỉ làm hợp đồng API/sự kiện.

Viết docs/API_CONTRACT.md và docs/REALTIME_CONTRACT.md khớp schema và quyết định đã có. Định nghĩa endpoint/DTO cho đăng nhập, hồ sơ, ngôn ngữ, follow/block, tin chờ, hội thoại, lịch sử, gửi chữ, job dịch, ảnh, receipt và các thao tác tin dự kiến. Phần sản phẩm chưa chốt phải ghi proposal, không biến thành yêu cầu đã duyệt.

Định nghĩa ID, clientMessageId, sequence/cursor, timestamp, targetLanguage snapshot, messageVersion, trạng thái gửi và trạng thái dịch riêng. Chuẩn hóa lỗi auth/quyền/quota/xung đột; ví dụ request/response dùng dữ liệu giả.

Định nghĩa sự kiện message.created, translation.updated, receipt.updated và các sự kiện thu hồi/xóa/settings cần thiết; nêu quy tắc trùng, đến sai thứ tự và reconnect. Client không được tin vào room ID do chính nó khai báo để có quyền đọc.

Tạo schema/DTO có thể kiểm tra bằng máy cho phần đã chắc chắn nếu phù hợp, chưa viết business logic các bước sau. Kiểm tra ví dụ không mâu thuẫn schema; cập nhật tiến độ.
```

### Prompt 04 — Khung Flutter và ngôn ngữ giao diện

```text
Làm nhiệm vụ 04 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, mục quy tắc chung của BO_PROMPT_CODEX_TRANSLATED_APP.md, hợp đồng API và tiến độ. Chỉ tạo nền tảng Flutter.

Tạo apps/client bằng Flutter/Dart với cấu trúc theo tính năng, router, quản lý state và lớp gọi API có thể thay thế khi test. Chọn một bộ thư viện ổn định, ghi ngắn lý do và phiên bản. Không thêm nhiều thư viện có cùng chức năng.

Tạo theme sáng/tối, bố cục điện thoại/tablet/desktop, các màn hình khung: đăng nhập, onboarding, danh sách chat, chat, tìm kiếm, hồ sơ và cài đặt. Dùng dữ liệu demo được đánh dấu, không mô tả như đã tích hợp backend.

Chuẩn bị bộ chuỗi giao diện Việt/Anh/Nhật và cấu hình API theo môi trường. Chỉ dịch chuỗi giao diện bằng tài nguyên bản địa hóa; không gọi API dịch cho hồ sơ hay menu. Widget nội dung người dùng phải hiển thị nguyên văn.

Chạy formatter, flutter analyze, widget test cần thiết và thử chạy nền tảng có công cụ. Ghi nền tảng thực sự đã chạy; không báo iOS/macOS thành công nếu chưa build trên macOS. Cập nhật tiến độ.
```

### Prompt 05 — Xác thực Google và phiên backend

```text
Làm nhiệm vụ 05 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, quyết định và tiến độ. Chỉ làm lựa chọn provider/xác thực Google và phiên backend.

Kiểm tra tài liệu chính thức để chọn nhà cung cấp xác thực có Google và OTP, với phương án mobile/web/desktop thực sự được hỗ trợ. Ghi ma trận vào docs/AUTH_PROVIDER.md; giữ PostgreSQL là database ứng dụng. Nếu thiếu một quyết định ảnh hưởng chi phí/khả năng phát hành, hỏi đúng điểm đó và tiếp tục phần session độc lập.

Triển khai adapter xác minh thông tin Google, ánh xạ provider subject tới ID người dùng và quản lý phiên bằng thư viện chuẩn. Xác minh issuer/audience/thời hạn theo SDK/provider; không tin email hay user ID client tự khai báo. Tạo/cấp lại/thu hồi phiên, đăng xuất và guard cho HTTP/socket theo thiết kế. Không tự viết thuật toán mật mã.

Đặt chế độ giả chỉ cho test/dev, production từ chối cấu hình giả. Không tự tạo OAuth project/billing; thiếu credentials thì hoàn thiện adapter và hướng dẫn cấu hình, ghi BLOCKED_EXTERNAL cho kiểm chứng thật.

Kiểm thử token không hợp lệ/hết hạn, dùng lại cùng identity, phiên thu hồi và truy cập endpoint được bảo vệ. Cập nhật hợp đồng nếu cần và tiến độ.
```

### Prompt 06 — OTP số điện thoại và liên kết tài khoản

```text
Làm nhiệm vụ 06 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, AUTH_PROVIDER và tiến độ. Chỉ làm đăng nhập số điện thoại và liên kết identity.

Tích hợp gửi/xác minh OTP theo provider đã chọn. Chuẩn hóa số theo chuẩn quốc tế, xác minh ownership qua provider, cấu hình thời hạn, giới hạn thử sai, gửi lại, vùng SMS và usage budget. Không tự gửi SMS thật khi chưa có cấu hình/ngân sách được xác nhận.

Cho phép tài khoản đang đăng nhập liên kết Google hoặc số điện thoại còn lại sau xác minh mới. Identity đã thuộc tài khoản khác phải trả lỗi xác định; không tự gộp theo email/số giống nhau, không làm mất username, follow hoặc lịch sử. Không cho gỡ phương thức cuối cùng khiến tài khoản mất cách đăng nhập.

Môi trường test dùng provider giả hoặc số test chính thức, tách khỏi production. Kiểm tra OTP sai/hết hạn, giới hạn gửi, liên kết trùng và tranh chấp hai yêu cầu cùng identity; xác nhận log không chứa OTP/token.

Cập nhật endpoint, tài liệu cấu hình và tiến độ; ghi riêng phần đã kiểm thử local và phần chưa gửi SMS thật.
```

### Prompt 07 — Hồ sơ, username và ngôn ngữ backend

```text
Làm nhiệm vụ 07 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung của BO_PROMPT_CODEX_TRANSLATED_APP.md, DECISIONS và tiến độ. Chỉ làm tài khoản/hồ sơ/cài đặt backend.

Tạo API onboarding chọn username, tên hiển thị và ngôn ngữ; đọc/sửa hồ sơ và cài đặt. Dùng quy tắc username đã xác nhận; nếu chưa có, ghi rõ đề xuất và hỏi trước khi đóng cứng lựa chọn sản phẩm. Tách trường ngôn ngữ giao diện và ngôn ngữ nhận tin trong dữ liệu.

Username phải được chuẩn hóa và kiểm soát duy nhất ở PostgreSQL. Hồ sơ, tên, username, tiểu sử được lưu và trả về nguyên văn theo validation; tuyệt đối không gọi dịch. Số điện thoại/identity không lộ trong public profile.

Cập nhật ngôn ngữ ở cấp tài khoản, tăng settingsVersion và xác định transaction/lock dùng chung với bước gửi tin sau này để có mốc thay đổi rõ ràng. Không sửa ngôn ngữ hoặc bản dịch của tin cũ.

Kiểm tra username đồng thời, người A không sửa được B, chỉ cho chọn vi/en/ja, bảo toàn Unicode hồ sơ và thay đổi ngôn ngữ không tạo translation job. Cập nhật tài liệu và tiến độ.
```

### Prompt 08 — Follow, chặn và tin nhắn chờ backend

```text
Làm nhiệm vụ 08 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, DECISIONS và tiến độ. Chỉ làm tìm người/kết nối/quyền mở chat.

Thực thi quy tắc đã được duyệt về follow, chat trực tiếp và tin nhắn chờ. Nếu quy tắc này chưa được người dùng xác nhận, hỏi một lần gộp đúng phần thiếu; hoàn thiện tìm kiếm/follow/block độc lập trước.

Tạo API tìm username có phân trang và giới hạn, public profile, follower/following, follow/unfollow, block/unblock và chấp nhận/từ chối tin chờ. Chặn bản thân, bản ghi trùng và dò thông tin riêng tư.

Tập trung hàm kiểm tra quyền liên hệ để cả HTTP, socket, gửi ảnh và nhận sự kiện sử dụng cùng một chính sách. Khi chặn, hành vi gửi mới phải thay đổi ngay trên backend; không tự xóa toàn bộ lịch sử cũ nếu chưa có chính sách.

Kiểm thử hai chiều block, follow đồng thời, người lạ, người đã follow nhau và sau unfollow. Tin chờ phải có giới hạn chống gửi dồn theo cấu hình, không mở chat hoàn toàn chỉ vì client yêu cầu. Cập nhật hợp đồng và tiến độ.
```

### Prompt 09 — Gửi chữ qua API và đọc lịch sử

```text
Làm nhiệm vụ 09 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, hợp đồng API và tiến độ. Chỉ làm lưu chat chữ/lịch sử qua API.

Tạo/lấy chat riêng theo cặp người dùng, danh sách chat và lịch sử phân trang bằng cursor. Endpoint gửi chữ kiểm tra phiên, thành viên, block/tin chờ, độ dài Unicode và tốc độ gửi.

Trong một giao dịch PostgreSQL: cấp thứ tự tin theo cuộc trò chuyện, lưu tin gốc và clientMessageId, chụp ngôn ngữ/settingsVersion người nhận theo cơ chế đồng bộ ở bước 07, tạo bản ghi translation pending và outbox/job liên quan. Chỉ ack đã gửi sau commit. Chưa gọi Google thật.

Gửi lại cùng clientMessageId và cùng payload trả về tin cũ; cùng mã nhưng payload khác phải báo xung đột. Không cấp sequence bằng MAX+1 không có cơ chế đồng thời phù hợp.

Kiểm thử gửi đồng thời, retry, transaction rollback, phân trang khi có tin mới, người ngoài truy cập và đổi ngôn ngữ cùng lúc gửi. Seed chỉ dùng tài khoản test. Cập nhật tài liệu và tiến độ.
```

### Prompt 10 — Realtime, outbox và đã nhận/đã xem

```text
Làm nhiệm vụ 10 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, REALTIME_CONTRACT và tiến độ. Chỉ làm realtime/outbox/receipt.

Tích hợp Socket.IO xác thực trước khi xử lý sự kiện, kiểm tra phiên còn hiệu lực và quyền thành viên. Backend quyết định room; client không thể tự join room người khác. Xử lý đăng xuất/thu hồi phiên khi socket đang kết nối.

Xử lý outbox đã commit bằng worker bền vững, có claim/lease và retry giới hạn, khởi động lại tiếp tục được. Sự kiện có ID/version để client chống trùng và bỏ cập nhật cũ. Không tuyên bố socket bảo đảm exactly-once; lịch sử và đồng bộ mới là nguồn phục hồi.

Triển khai sync cursor và receipt: đã nhận sau client xác nhận nhận/lưu; đã xem sau thao tác thực sự mở xem. Cập nhật mốc theo chiều tăng, tổng hợp đúng nhiều thiết bị. Không coi emit thành công là người nhận đã nhận.

Kiểm thử hai user/nhiều thiết bị, reconnect, sự kiện trùng, worker dừng/chạy lại, session thu hồi, room trái phép và receipt giả mạo. Cập nhật hợp đồng và tiến độ.
```

### Prompt 11 — Worker dịch và hạn mức với provider giả

```text
Làm nhiệm vụ 11 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, schema và tiến độ. Chỉ làm engine điều phối dịch/quota; dùng provider giả có thể điều khiển trong test.

Tạo TranslationProvider và worker PostgreSQL với claim/lease, timeout, retry có backoff/giới hạn và trạng thái pending/processing/translated/not_needed/failed/quota_exceeded. Đọc targetLanguage đã chụp trong tin, không đọc lại ngôn ngữ tài khoản lúc worker chạy.

Giữ chỗ hạn mức ký tự trước khi gọi provider bằng transaction nguyên tử, có hạn mức app/tài khoản và số lần gọi tối đa. Đếm Unicode theo đơn vị provider tính phí. Trường hợp timeout không rõ provider đã tính phí hay chưa phải xử lý bảo thủ và ghi nhận; không hứa đúng một lần gọi provider sau crash. Ghi rõ ranh giới này trong docs/TRANSLATION.md.

Kết quả dịch gắn vào tin hiện có, không tạo tin mới; tác vụ hoàn tất trễ không khôi phục tin đã thu hồi. Hồ sơ, ảnh và đọc lịch sử không tạo job.

Kiểm thử fake timeout, chạy lại worker, tranh chấp quota, đổi ngôn ngữ, job trùng và thu hồi trước khi trả kết quả. Chưa gọi Google hoặc phát sinh phí. Cập nhật tiến độ.
```

### Prompt 12 — Tích hợp Google Cloud Translation NMT

```text
Làm nhiệm vụ 12 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, TRANSLATION.md và tiến độ. Chỉ thay provider giả bằng adapter Google NMT có kiểm thử.

Tra tài liệu chính thức, dùng SDK/API ổn định; khóa rõ mô hình NMT, không chuyển sang Translation LLM. Dịch plain text giữa vi/en/ja, cho phép nhận diện nguồn trong yêu cầu dịch, không gửi hồ sơ/số điện thoại/ảnh hoặc toàn bộ lịch sử.

Credentials chỉ ở backend qua cơ chế credential được hỗ trợ; không nhúng private key trong client hay repository. Chuẩn hóa lỗi quota, rate limit, timeout và lỗi cấu hình vào state machine bước 11. Giữ bản gốc khi dịch lỗi; mở lịch sử chỉ đọc bản dịch đã lưu.

Thêm contract test giả lập response SDK và smoke test sáu hướng dịch có cờ opt-in, giới hạn lượng chữ và không chạy trong test mặc định. Chỉ gọi thật nếu đã có project/credentials/ngân sách được xác nhận; nếu thiếu, hoàn thiện code và docs/GOOGLE_TRANSLATION_SETUP.md, ghi kiểm chứng thật BLOCKED_EXTERNAL.

Ghi số lần gọi/ký tự/trạng thái không kèm nội dung tin; cập nhật tiến độ và bằng chứng test thực tế.
```

### Prompt 13 — Flutter đăng nhập và onboarding

```text
Làm nhiệm vụ 13 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, hợp đồng auth và tiến độ. Chỉ làm Flutter đăng nhập/onboarding/phiên.

Nối màn hình Google, số điện thoại, OTP và hoàn tất tài khoản với backend đã có. Luồng desktop dùng phương án được kiểm chứng trong AUTH_PROVIDER.md. Dùng trình duyệt hệ thống/SDK chính thức theo nền tảng, xử lý callback, hủy đăng nhập và lỗi.

Onboarding chọn username, tên và vi/en/ja; xử lý username vừa bị chiếm bằng lỗi backend. Lưu token bằng cơ chế phù hợp nền tảng, không plain text trong log/cache chat; làm refresh/đăng xuất theo hợp đồng, không tự hạ cấp sang auth giả khi lỗi.

Thêm UI liên kết phương thức đăng nhập và trạng thái chờ gửi OTP; OTP giả chỉ hiện trong chế độ dev rõ ràng. Không mô tả Google/OTP đã chạy thật khi mới test adapter giả.

Chạy analyze, test lỗi/hủy/phiên hết hạn và smoke luồng thực tế trên nền tảng có cấu hình. Ghi riêng nền tảng đã xác minh và phần cần credentials. Cập nhật tiến độ.
```

### Prompt 14 — Flutter hồ sơ, tìm kiếm và follow

```text
Làm nhiệm vụ 14 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, API và tiến độ. Chỉ làm hồ sơ/kết nối/cài đặt Flutter.

Nối public profile, sửa hồ sơ, tìm username, follow/unfollow, follower/following, block/unblock và tin nhắn chờ với backend. Tìm kiếm có debounce, phân trang và loại bỏ kết quả request cũ đến muộn.

Trang cá nhân hiển thị nguyên văn tên, username, tiểu sử ở mọi ngôn ngữ giao diện; không tạo yêu cầu dịch. Menu dùng bộ chuỗi local. Không hiển thị số điện thoại của người khác.

Cài đặt ngôn ngữ nhận tin hiển thị rõ chỉ áp dụng cho tin mới. Đồng bộ thay đổi giữa thiết bị, hiển thị đang chờ nếu offline; không đổi bản dịch cũ tại client. Tách giá trị UI locale và ngôn ngữ nhận trong state.

Thể hiện trạng thái loading/error/empty và rollback thao tác optimistic nếu backend từ chối. Test đổi ngôn ngữ vẫn giữ hồ sơ nguyên văn, follow/block lỗi, tìm kiếm trả sai thứ tự và tin chờ. Cập nhật tiến độ.
```

### Prompt 15 — Flutter chat chữ, realtime và xem bản gốc

```text
Làm nhiệm vụ 15 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, hợp đồng API/realtime và tiến độ. Chỉ làm UI chat chữ có bản dịch.

Nối danh sách chat, lịch sử cursor, gửi chữ và socket. Bố cục thích ứng điện thoại/tablet/desktop, dùng widget danh sách tải từng phần; giữ vị trí cuộn khi tải tin cũ.

Tin mình gửi hiển thị nguyên văn; tin nhận hiển thị bản dịch đã lưu. Có nút xem bản gốc, pending/failed/quota hiển thị rõ và không làm mất tin gốc. Trạng thái đang gửi/đã gửi/đã nhận/đã xem độc lập với trạng thái dịch.

Sinh clientMessageId một lần cho một lần gửi; retry dùng lại mã. Ghép optimistic tin với tin backend để tránh nhân đôi; áp dụng sequence/version để xử lý sự kiện trùng/đến muộn. Chỉ gửi receipt đã xem khi tin thật sự được xem, không đánh dấu tất cả lịch sử khi mở chat.

Thử hai tài khoản với ngôn ngữ khác nhau, xem bản gốc, đổi ngôn ngữ trong lúc dịch và mất socket rồi sync. Mở lại không gọi dịch. Kiểm tra analyze/widget/integration phù hợp và cập nhật tiến độ.
```

### Prompt 16 — Offline, SQLite và đồng bộ nhiều thiết bị

```text
Làm nhiệm vụ 16 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md và tiến độ. Chỉ làm lưu cục bộ/offline/reconnect.

Chọn thư viện SQLite ổn định cho mobile/desktop và adapter kho web phù hợp; kiểm tra hỗ trợ thực tế. Tạo local schema/migration cho tài khoản hiện tại, chat đã tải, bản dịch, cursors và pending sends; không tải toàn bộ dữ liệu hệ thống.

Lưu mã gửi và payload trước khi gửi; sau app restart dùng lại mã để retry. Khi có mạng, refresh phiên rồi đồng bộ theo cursor, hợp nhất sự kiện/tin/bản dịch/thu hồi bằng ID/version. Cursor chỉ tiến sau khi cập nhật local được commit thành công.

Phân vùng cache theo tài khoản; đăng xuất/đổi tài khoản không lộ chat người trước. Chính sách dọn cache và giữ pending sends phải rõ, không báo đã gửi khi mới lưu local. Thay đổi ngôn ngữ offline chỉ có hiệu lực sau backend xác nhận.

Kiểm thử mất mạng trước/sau server commit, tắt app giữa gửi, sự kiện đến muộn, logout-login tài khoản khác và hai thiết bị reconnect. Không sửa server idempotency để che lỗi client. Cập nhật tiến độ.
```

### Prompt 17 — Backend gửi và lưu ảnh riêng tư

```text
Làm nhiệm vụ 17 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, quyết định giới hạn ảnh và tiến độ. Chỉ làm backend/storage ảnh.

Tạo StorageProvider, adapter Google Cloud Storage và adapter local riêng cho dev/test. Luồng cấp quyền upload có thời hạn, kiểm tra thành viên/block/tin chờ/quota, finalize sau xác minh object đúng chủ sở hữu/kích thước/loại tệp; cùng mã finalize không tạo nhiều tin.

Lưu bytes gốc không đổi; không OCR, AI, nén, resize hoặc chuyển mã. Metadata và tham chiếu nằm trong PostgreSQL, object riêng tư. Quyền xem/tải được kiểm tra trước khi cấp URL ngắn hạn; không cho client tùy chọn object path để đọc tệp người khác.

Xử lý upload dang dở, finalize thất bại và cleanup có giới hạn trong namespace ứng dụng. Nếu giới hạn/định dạng chưa chốt, yêu cầu quyết định cần thiết và dùng cấu hình dev được ghi là tạm.

Test bytes gốc không đổi, vượt hạn mức, người ngoài, metadata giả, finalize trùng và URL hết hạn. Thiếu bucket/credentials thì không tạo cloud tự động; hoàn thiện local và ghi phần thật bị chặn. Cập nhật tiến độ.
```

### Prompt 18 — Flutter gửi, nhận và xem ảnh

```text
Làm nhiệm vụ 18 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, API ảnh và tiến độ. Chỉ làm UI ảnh trong chat.

Chọn ảnh bằng API/thư viện phù hợp từng nền tảng, kiểm tra giới hạn, hiển thị tiến độ upload, hủy/thử lại và gửi tin sau finalize. Không tự nén, resize hoặc đổi định dạng; kiểm tra thư viện picker không biến đổi tệp ngoài ý muốn.

Hiển thị ảnh chat và xem toàn màn hình; không gửi ảnh qua API dịch. Giữ original bytes, thu hồi preview/cache theo sự kiện đã có. Đọc ảnh riêng tư bằng quyền do backend cấp; URL hết hạn thì xin lại, không lưu URL có chữ ký như địa chỉ vĩnh viễn.

Không bổ sung caption ảnh khi chưa có quy tắc được xác nhận. Pending upload không được hiển thị đã gửi; mất mạng cho phép thử lại với ID ổn định và không tạo tin trùng.

Kiểm tra gửi ảnh giữa hai tài khoản, upload lỗi/hủy, quyền bị từ chối, người ngoài không xem được và không có request OCR/dịch ảnh. Chạy analyze/test phù hợp và cập nhật tiến độ.
```

### Prompt 19 — Trả lời, xóa phía mình và thu hồi

```text
Làm nhiệm vụ 19 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, DECISIONS và tiến độ. Chỉ làm thao tác tin đã được duyệt, không thêm sửa tin.

Nếu quyền thu hồi/thời hạn/chính sách ảnh chưa chốt, hỏi đúng phần còn thiếu và tiếp tục thao tác độc lập. Triển khai trả lời một tin, sao chép, xóa phía mình và thu hồi cho mọi người theo quyết định.

Reply phải tham chiếu tin cùng cuộc trò chuyện và hiển thị snapshot/bản dịch theo quyền người xem. Xóa phía mình không xóa lịch sử người còn lại; phải đồng bộ trạng thái xóa cho các thiết bị cùng tài khoản.

Thu hồi chỉ cho người có quyền, có version/tombstone và sự kiện đồng bộ; hủy/loại bỏ kết quả job dịch đến muộn. Nội dung/preview/ảnh phải tuân thủ chính sách đã chọn. Không hứa có thể xóa ảnh đã được người nhận tải ra ngoài ứng dụng.

Test thu hồi đồng thời với worker, client offline rồi trở lại, quyền người khác, hết thời hạn và reply tới tin thu hồi. Cập nhật local cache, hợp đồng và tiến độ.
```

### Prompt 20 — Thông báo nền

```text
Làm nhiệm vụ 20 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md và tiến độ. Chỉ làm thông báo cho nền tảng đã có hỗ trợ thực tế.

Lập ma trận provider/cơ chế Android, iOS, web, Windows, macOS, Linux dựa trên tài liệu chính thức. Tách push nền khỏi socket khi app mở. Không suy ra một plugin push hỗ trợ production mọi nền tảng.

Triển khai đăng ký/cập nhật/thu hồi device token gắn với phiên, worker thông báo từ sự kiện sau commit, deep link mở đúng chat có kiểm tra quyền. Không gửi thông báo cho account/thiết bị đã đăng xuất hoặc người không có quyền nhận.

Mặc định nội dung chỉ có người gửi và loại tin theo quyết định, không lộ nguyên văn/bản dịch trong payload hay log. Xử lý xin quyền, từ chối, token hỏng, trùng thông báo, mute nếu đã được duyệt và chạm thông báo khi app đóng.

Test bằng provider giả trước; smoke thật chỉ khi có credentials/thiết bị phù hợp. Thiếu APNs/macOS hoặc nền tảng khác thì ghi rõ chưa xác minh. Cập nhật docs/NOTIFICATIONS.md và tiến độ.
```

### Prompt 21 — Báo cáo, xóa tài khoản và công cụ nội bộ

```text
Làm nhiệm vụ 21 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, DECISIONS và tiến độ. Chỉ làm các luồng hỗ trợ người dùng thật và vận hành tối thiểu.

Triển khai báo cáo tài khoản/tin nhắn có giới hạn và trạng thái xử lý; công cụ nội bộ được bảo vệ quyền quản trị riêng, ghi audit phù hợp. Không cho người dùng thường tự gán role hoặc xem báo cáo của người khác. Không mở trang quản trị công khai không xác thực.

Thiết kế và ghi rõ chính sách xóa tài khoản/chat/ảnh, bản dịch, báo cáo và backup. Chỉ thực thi phần đã được người dùng quyết định; chưa chốt thì tạo bản dự thảo, không tự xóa dữ liệu thật. Xóa tài khoản phải xác minh phiên, thu hồi phiên/token và có job bền vững cho các tài nguyên liên quan.

Thêm nội dung giải thích chỉ chữ chat được gửi sang Google dịch; không quảng bá E2EE với thiết kế backend hiện tại. Chuỗi giao diện dùng bộ bản địa hóa, hồ sơ vẫn nguyên văn.

Kiểm tra phân quyền quản trị, lặp lại yêu cầu xóa, job lỗi rồi retry, account đã xóa không đăng nhập lại bằng phiên cũ và không xóa dữ liệu vượt chính sách. Cập nhật tiến độ.
```

### Prompt 22 — Kiểm thử tích hợp, phân quyền và phục hồi

```text
Làm nhiệm vụ 22 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md và toàn bộ tiến độ. Chỉ kiểm tra tích hợp/sửa lỗi thuộc phạm vi sản phẩm đã có.

Lập ma trận nghiệm thu bám mục 13 kế hoạch; phân biệt local/mock và dịch vụ thật. Chạy kiểm thử trên PostgreSQL test cho tranh chấp username, idempotency, thứ tự tin, language snapshot, outbox, quota đồng thời, worker restart, thu hồi lúc dịch và quyền HTTP/socket/ảnh.

Chạy luồng hai tài khoản trên hai client: đăng nhập, tìm/follow, chat vi/en/ja, xem bản gốc, ảnh nguyên bytes, đổi ngôn ngữ không đổi tin cũ, mất mạng/reconnect, block, logout và thao tác tin được duyệt. Dùng fake có điều khiển cho lỗi provider; không chạy SMS/API tính phí mặc định.

Thử tải local/staging được phép bằng tài khoản giả, đề xuất mốc 50 kết nối, đo riêng ack gửi, fanout và thời gian dịch; ghi cấu hình máy và số liệu, không suy diễn sức tải production. Thử backup/restore vào database test mới, không ghi đè dữ liệu thật.

Sửa lỗi phát hiện, chạy lại phần liên quan và tạo docs/ACCEPTANCE_REPORT.md: pass/fail/not-run, bằng chứng, lỗi còn lại và blocker trước beta. Cập nhật tiến độ trung thực.
```

### Prompt 23 — Build và kiểm tra đa nền tảng

```text
Làm nhiệm vụ 23 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, ACCEPTANCE_REPORT và tiến độ. Chỉ chuẩn bị/build/kiểm tra nền tảng, chưa xuất bản.

Tạo docs/PLATFORM_MATRIX.md cho Android, iPhone/iPad, web, Windows, macOS, Linux: toolchain, đăng nhập Google/OTP, socket, storage local, picker ảnh, thông báo, build và kiểm tra thiết bị thật. Mỗi ô ghi verified/unverified/blocked cùng bằng chứng.

Chạy build release/test cần thiết trên môi trường thực sự có; kiểm tra endpoint môi trường, không có fake auth hoặc khóa dịch vụ trong gói. Thử bố cục, bàn phím Việt/Nhật, đăng nhập callback, mở chat và ảnh trên nền tảng khả dụng.

Chuẩn bị cấu hình CI theo hạ tầng Git thực tế nếu có, không tự tạo repository/remote hoặc đẩy code khi chưa được yêu cầu. Chưa có macOS/Xcode thì ghi iOS/macOS chưa build; cung cấp hướng dẫn hoặc job cấu hình để chạy sau, không tạo kết quả thành công giả.

Lưu artifact vào thư mục dự án phù hợp, ghi tên/phiên bản/môi trường trong báo cáo. APK debug chỉ là bản thử, không gọi là bản phát hành ký production. Cập nhật tiến độ và blocker còn lại.
```

### Prompt 24 — Triển khai staging và beta theo lời mời

```text
Làm nhiệm vụ 24 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, báo cáo nghiệm thu/nền tảng và tiến độ. Mục tiêu là staging/beta riêng tư, không công khai lên kho ứng dụng.

Kiểm tra đã có nhà cung cấp hạ tầng, quyền truy cập, domain/endpoint, project dịch/storage/auth và mức chi được xác nhận. Nếu thiếu, vẫn hoàn thiện Dockerfile/cấu hình deploy, migration, secrets mẫu, health, tài liệu rollback và checklist; chỉ hỏi các thông tin cần để deploy thật.

Chuẩn bị môi trường staging tách dữ liệu production, HTTPS/WSS, database riêng và backup, bucket riêng tư, allowlist CORS, hạn mức dịch/SMS/upload, provider thật fail-closed khi cấu hình thiếu. Không coi budget alert là cơ chế ngắt chi tuyệt đối.

Chỉ thực hiện deploy khi các điều kiện cần và phạm vi triển khai đã được người dùng cung cấp. Chạy migration không phá hủy dữ liệu, smoke test giới hạn và test khôi phục/rollback phù hợp. Beta chỉ người được mời theo quy mô đã chốt; có cách dừng job tính phí.

Ghi docs/STAGING_RUNBOOK.md: môi trường, phiên bản, cách vận hành/rollback, backup, hạn mức, kết quả smoke và phần chưa xác minh. Không ghi secrets. Cập nhật tiến độ.
```

### Prompt 25 — Chuẩn bị phát hành công khai

```text
Làm nhiệm vụ 25 tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, báo cáo beta và tiến độ. Chỉ hoàn thiện bộ phát hành cụ thể, chưa tự nhấn Publish/Submit hoặc mở công khai.

Đối chiếu dữ liệu beta và tài liệu chính thức hiện hành về phát hành Android/iOS/web/desktop được chọn. Kiểm tra provider đăng nhập, quyền riêng tư, xóa tài khoản, reporting, quyền hệ thống, ký ứng dụng, giới hạn chi, cấu hình production, backup và rollback. Các điểm chưa kiểm chứng phải được ghi blocker.

Chuẩn bị build phù hợp nền tảng, phiên bản/release notes, nội dung giới thiệu đúng chức năng, hướng dẫn tài khoản thử cho reviewer nếu cần và tài liệu khai báo dữ liệu bám đúng cách ứng dụng thực sự xử lý dữ liệu. Không tự điền thông tin pháp lý, chủ thể xuất bản hoặc khóa ký chưa được cung cấp.

Tạo docs/RELEASE_READINESS.md với artifact, kiểm tra đã chạy, chi phí/giới hạn đã chốt, lỗi còn lại và quyết định ready/not-ready theo từng nền tảng. Chỉ sau khi bộ này cụ thể và review được mới trình bước phát hành công khai cần người dùng quyết định; nếu đã có chỉ dẫn xuất bản rõ trong phiên thì làm theo phạm vi đó.

Cập nhật tiến độ, bàn giao các build và kết luận có bằng chứng. Không gọi sản phẩm hoàn chỉnh nếu auth/dịch/push thật hoặc nền tảng mục tiêu vẫn chưa kiểm chứng.
```

## 4. Prompt tiếp tục khi Codex bị ngắt hoặc đổi cuộc chat

```text
Tiếp tục Translated App tại D:\Users\ADMIN\Documents\Project\Translated_App.
Đọc AGENTS.md nếu có, KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md, mục quy tắc chung của BO_PROMPT_CODEX_TRANSLATED_APP.md, docs/DECISIONS.md và docs/IMPLEMENTATION_STATUS.md.

Xác định nhiệm vụ đang IN_PROGRESS hoặc nhiệm vụ tôi đang giao; kiểm tra mã và kết quả hiện tại trước khi sửa. Tiếp tục phần còn thiếu của nhiệm vụ đó, không khởi tạo lại dự án, không làm lại phần đã được xác minh và không tự chuyển sang bước tiếp theo. Nếu chưa xác định được nhiệm vụ đang giao, cho biết trạng thái gần nhất và hỏi ID nhiệm vụ cần tiếp tục.

Chạy kiểm tra liên quan, cập nhật tiến độ và báo rõ DONE_LOCAL/DONE_VERIFIED/BLOCKED_EXTERNAL. Không biến mock thành tích hợp thật hoặc tự bật dịch vụ trả phí.
```

## 5. Prompt sửa một bước chưa đạt

```text
Tại D:\Users\ADMIN\Documents\Project\Translated_App, tiếp tục sửa nhiệm vụ hiện tại chưa đạt.
Đọc kế hoạch, quy tắc chung trong BO_PROMPT_CODEX_TRANSLATED_APP.md, docs/IMPLEMENTATION_STATUS.md và đầu ra lỗi gần nhất. Nếu chưa có ID nhiệm vụ hiện tại trong tiến độ, hỏi đúng ID trước khi sửa.

Tìm nguyên nhân, sửa trong phạm vi nhiệm vụ và chạy lại kiểm tra liên quan. Không xóa database/volume, không khởi tạo lại repository, không đổi stack hoặc tắt validation/test để che lỗi. Giữ nguyên dữ liệu và thay đổi của người dùng.

Nếu lỗi do credentials, thiết bị hoặc quyền bên ngoài, ghi rõ bằng chứng và phần đã thử; hoàn thiện các phần độc lập còn làm được. Cập nhật tiến độ và chỉ ra tiêu chí nào đã đạt/chưa đạt. Dừng sau khi sửa bước này.
```

