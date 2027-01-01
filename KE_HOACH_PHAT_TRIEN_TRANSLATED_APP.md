# Kế hoạch phát triển Translated App

- Phiên bản: 1.0
- Ngày lập: 31/12/2026, múi giờ Việt Nam.
- Chủ dự án: Nguyễn Quang Duy.
- Thư mục dự án: `D:\Users\ADMIN\Documents\Project\Translated_App`.
- Trạng thái: kế hoạch trước triển khai; chưa tạo ứng dụng, chưa đăng ký dịch vụ trả phí.
- Tên Translated App là tên làm việc; tên thương mại có thể thay đổi.

## 1. Mục tiêu sản phẩm

Xây dựng ứng dụng chat dành cho người dùng thật. Hai người có thể nhắn bằng những ngôn ngữ khác nhau; mỗi người nhìn thấy tin nhận bằng ngôn ngữ mình chọn, trong cùng một cuộc trò chuyện.

Ví dụ: A chọn tiếng Việt, B chọn tiếng Nhật. A gửi tiếng Việt và nhìn thấy nguyên văn tin của mình; B nhận bản dịch tiếng Nhật. Khi B trả lời bằng tiếng Nhật, A nhận bản dịch tiếng Việt. Người nhận có thể mở bản gốc.

Ứng dụng hướng tới Android, iPhone/iPad, Windows, macOS, Linux và web. Mỗi nền tảng có bản đóng gói và kiểm thử riêng trong phạm vi phiên bản hệ điều hành được hỗ trợ. Việc dùng chung mã nguồn không thay thế kiểm thử trên thiết bị thật.

## 2. Những quyết định đã chốt

| Nội dung | Quyết định |
|---|---|
| Loại hội thoại | Chat riêng giữa hai người trước |
| Nội dung gửi | Tin chữ và hình ảnh |
| Phạm vi dịch | Chỉ dịch nội dung chữ trong chat |
| Ngôn ngữ dịch ban đầu | Tiếng Việt, tiếng Anh, tiếng Nhật |
| Trang cá nhân | Giữ nguyên tên, username, tiểu sử và nội dung do người dùng nhập; không tự dịch |
| Hình ảnh | Gửi, nhận, xem nguyên ảnh; không OCR, dịch chữ trong ảnh hay đưa ảnh vào dịch vụ AI |
| Đăng ký/đăng nhập | Hỗ trợ tài khoản Google và số điện thoại |
| Username | Người dùng chọn username duy nhất để người khác tìm kiếm và follow |
| Dịch vụ dịch | Google Cloud Translation, mô hình NMT |
| Lưu bản dịch | Giữ bản gốc và bản dịch; mở lại lịch sử không gọi dịch lại |
| Đổi ngôn ngữ | Chỉ áp dụng cho tin mới; tin cũ giữ bản dịch và ngôn ngữ đã ghi nhận |
| Ứng dụng | Flutter, ngôn ngữ Dart |
| Backend | TypeScript, NestJS, Node.js |
| Database chính | PostgreSQL, cấu hình UTF-8 |
| Truyền tin thời gian thực | Socket.IO |
| Lưu cục bộ | SQLite trên mobile/desktop; web có cơ chế lưu cục bộ phù hợp trình duyệt |
| Kho ảnh | Google Cloud Storage, tệp riêng tư |
| Mục đích phát hành | Người dùng thật, không chỉ bài tập |
| Ngân sách | Chưa xác định; chưa có cam kết chi cho hạ tầng, SMS và phát hành |

Nội dung giao diện như menu, nút và thông báo hệ thống dùng bộ bản địa hóa Việt/Anh/Nhật được chuẩn bị trước. Những chuỗi này không gọi API dịch mỗi lần hiển thị.

## 3. Đề xuất và quyết định còn mở

Các mục sau là mặc định để thiết kế và ước lượng, chưa coi là yêu cầu người dùng đã duyệt riêng từng mục. Cần xác nhận trước khi triển khai phần phụ thuộc; việc lập kế hoạch vẫn tiếp tục được.

| Mục | Đề xuất trong kế hoạch | Thời điểm cần quyết định |
|---|---|---|
| Quyền nhắn tin | Follow một chiều; follow nhau thì chat trực tiếp; người lạ vào tin nhắn chờ | Trước khi làm luồng kết nối/chat |
| Đăng nhập | Google hoặc số điện thoại; có thể liên kết vào cùng tài khoản | Trước khi làm xác thực |
| Nhà cung cấp xác thực | Đánh giá dịch vụ hỗ trợ Google và OTP SMS; chưa chốt nhà cung cấp | Trong bước kiểm chứng kỹ thuật |
| Ngôn ngữ | Mặc định giao diện và ngôn ngữ nhận tin giống nhau; thiết kế dữ liệu cho phép tách hai lựa chọn | Trước khi hoàn thiện cài đặt |
| Hồ sơ | Avatar, tên hiển thị, username, tiểu sử; số điện thoại không công khai | Trước khi làm hồ sơ |
| Username | Đề xuất 3–30 ký tự ASCII gồm chữ thường, số, dấu chấm, gạch dưới; không phân biệt hoa/thường; tạm chưa cho đổi ở bản đầu | Trước khi làm đăng ký username |
| Trạng thái chat | Đang gửi, đã gửi, đã nhận, đã xem; trạng thái dịch hiển thị riêng | Trước khi hoàn thiện chat |
| Thao tác tin | Đề xuất trả lời, sao chép, xem bản gốc, xóa phía mình và thu hồi; chưa triển khai sửa tin ở bản đầu | Trước khi chốt màn hình chat |
| Thu hồi | Cần quyết định thời hạn và cách hiển thị dấu vết thu hồi | Trước khi làm thu hồi |
| Thông báo | Mặc định chỉ hiện người gửi và loại tin, không hiện nội dung | Trước khi làm thông báo |
| Ảnh | Đề xuất tối đa 10 MB/ảnh, chỉ một số định dạng được hỗ trợ; không nén hay chuyển mã ảnh | Trước khi làm gửi ảnh |
| Phát hành | Đề xuất Android + web trước, sau đó Windows, iPhone/iPad, macOS và Linux | Trước khi lập lịch phát hành |
| Thử nghiệm | Đề xuất 20–50 người được mời | Trước khi mở beta |
| Giới hạn chi | Cần mức chi tối đa, hạn mức dịch/SMS/ảnh và cách xử lý khi hết hạn mức | Trước khi kết nối dịch vụ tính phí |

Những mục nên có trước khi mở cho công chúng: chặn, báo cáo, xóa tài khoản, quy trình xử lý báo cáo và thông tin rõ ràng về việc gửi chữ sang Google để dịch. Chi tiết chính sách lưu/xóa và thời gian giữ bản sao lưu còn cần quyết định.

## 4. Phạm vi bản đầu

### 4.1. Tài khoản và hồ sơ

- Đăng nhập bằng Google hoặc OTP số điện thoại theo phương án xác thực được chọn.
- Sau lần đăng nhập đầu, chọn ngôn ngữ và đăng ký username.
- Một tài khoản có ID cố định, độc lập với username và phương thức đăng nhập.
- Liên kết phương thức đăng nhập phải xác minh quyền sở hữu từng phương thức; không tự gộp tài khoản chỉ vì thông tin trông giống nhau.
- Hiển thị và sửa hồ sơ; hồ sơ luôn giữ nguyên nội dung nhập.
- Đăng xuất, quản lý phiên và đề xuất khả năng đăng xuất thiết bị khác.

### 4.2. Kết nối người dùng

- Tìm theo username, xem hồ sơ, follow/unfollow.
- Luồng nhắn tin chờ dựa trên quy tắc tại mục 3.
- Chặn có hiệu lực ở backend: ngăn gửi tin mới và truy cập trái phép, không chỉ ẩn nút trên giao diện.
- Tìm kiếm số điện thoại hoặc đồng bộ danh bạ chưa thuộc phạm vi bản đầu.

### 4.3. Trò chuyện

- Danh sách cuộc trò chuyện, lịch sử phân trang, số tin chưa đọc.
- Gửi/nhận chữ và ảnh, tự dịch chữ, xem bản gốc.
- Đồng bộ nhiều thiết bị và tiếp tục tải phần còn thiếu sau khi kết nối lại.
- Tin được hiển thị theo thứ tự do máy chủ ghi nhận trong cuộc trò chuyện.
- Mỗi lần gửi có mã yêu cầu cố định để gửi lại sau lỗi mạng không tạo tin trùng.
- Các thao tác trả lời/xóa/thu hồi thuộc nhóm đề xuất tại mục 3.

### 4.4. Chưa thuộc bản đầu

- Chat nhóm, gọi thoại/video, tin nhắn thoại.
- Dịch ảnh, tệp tài liệu, OCR hoặc nhận diện nội dung ảnh.
- Bảng tin, bài đăng, story, livestream.
- Bot hội thoại, tạo nội dung AI, tự huấn luyện mô hình dịch.
- Chỉnh sửa nội dung tin đã gửi; gói trả phí và quảng cáo.

## 5. Quy tắc dịch và thay đổi ngôn ngữ

### 5.1. Chỉ dịch phần chat

- Tin do mình gửi hiển thị bản gốc; tin nhận hiển thị bản dịch thành công cùng lựa chọn xem bản gốc.
- Ngôn ngữ tài khoản là ngôn ngữ đích khi nhận, không bắt buộc là ngôn ngữ của mọi câu người đó gửi.
- Cho phép dịch vụ nhận diện ngôn ngữ từng tin. Khi tin và ngôn ngữ đích giống nhau, giữ nguyên kết quả, tránh gọi dịch khi đã xác định được chắc chắn.
- Câu ngắn, trộn ngôn ngữ và emoji cần thử nghiệm; không hứa nhận diện luôn chính xác.
- Username, hồ sơ và nội dung ảnh không đưa vào API dịch. Nếu bổ sung chú thích ảnh, phần chú thích là văn bản chat riêng và cần xác nhận quy tắc trước khi làm.

### 5.2. Mốc thay đổi ngôn ngữ

Chọn mốc kỹ thuật: tại lúc backend chấp nhận và lưu tin mới, lấy phiên bản ngôn ngữ hiện hành của người nhận. Ghi cố định ngôn ngữ đích đó vào tin trước khi bắt đầu dịch. Cập nhật ngôn ngữ và tiếp nhận tin phải được xử lý có thứ tự rõ ràng khi xảy ra đồng thời.

Ví dụ: tin T1 được chấp nhận khi người nhận dùng tiếng Việt. Sau đó người nhận đổi sang tiếng Nhật. T1 vẫn dịch sang Việt dù tác vụ dịch hoàn thành muộn hoặc người nhận đang offline. Tin T2 được chấp nhận sau thay đổi sẽ dịch sang Nhật.

Ngôn ngữ nhận tin là thiết lập cấp tài khoản, đồng bộ cho mọi thiết bị. Nếu đổi lúc offline, giao diện cho biết thay đổi đang chờ đồng bộ; chỉ có hiệu lực sau khi backend xác nhận.

### 5.3. Trạng thái dịch và lỗi

- Trạng thái riêng: `pending`, `processing`, `translated`, `not_needed`, `failed` hoặc `quota_exceeded`.
- Tác vụ dịch có số lần thử lại và thời gian chờ giới hạn.
- Nếu dịch lỗi, tin gốc vẫn tồn tại; người nhận thấy bản gốc với nhãn chưa dịch và có thể thử lại khi được phép.
- Lỗi dịch không tạo một tin mới; bản dịch được gắn vào đúng ID tin gốc.
- Không thay bản dịch cũ bằng bản dịch mới chỉ vì đổi ngôn ngữ tài khoản.
- Sau thu hồi, không hiển thị lại bản dịch từ tác vụ đến muộn. Kiểm tra trạng thái tin trước khi ghi kết quả dịch.

## 6. Kiến trúc ứng dụng

### 6.1. Các thành phần

| Thành phần | Trách nhiệm |
|---|---|
| Flutter client | Giao diện thích ứng, bản địa hóa, lưu cục bộ, gửi yêu cầu và nhận cập nhật |
| NestJS API | Xác thực, phân quyền, tài khoản, follow, lịch sử, upload và điều phối dịch |
| Socket.IO gateway | Gửi sự kiện thời gian thực cho các phiên được phép |
| PostgreSQL | Nguồn dữ liệu chính của ứng dụng |
| Worker dịch | Đọc tác vụ bền vững, gọi Google Translation, ghi kết quả |
| Google Cloud Storage | Tệp ảnh riêng tư, truy cập qua cơ chế có kiểm tra quyền |
| Dịch vụ xác thực | Google và OTP; có bộ tích hợp riêng để có thể thay nhà cung cấp |
| Dịch vụ thông báo | Đánh thức/thông báo khi app không hoạt động; tích hợp phù hợp từng nền tảng |

Backend ban đầu là một ứng dụng chia module, worker có thể chạy thành tiến trình riêng. Tác vụ dịch và sự kiện cần gửi được ghi bền vững trong PostgreSQL cùng giao dịch lưu tin; tiến trình dừng rồi chạy lại vẫn tiếp tục được. Chưa cần tách nhiều microservice. Redis hoặc hệ thống hàng đợi riêng chỉ bổ sung khi đo đạc cho thấy cần thiết.

### 6.2. Luồng gửi chữ

1. Client tạo mã gửi duy nhất, lưu trạng thái đang gửi ở thiết bị.
2. Backend xác thực người gửi, kiểm tra thành viên cuộc trò chuyện, chặn/tin nhắn chờ và giới hạn sử dụng.
3. Trong một giao dịch: lưu tin gốc, thứ tự tin, ngôn ngữ đích và tác vụ dịch/sự kiện cần phát.
4. Xác nhận đã gửi sau khi dữ liệu được lưu bền vững.
5. Chuyển tin với trạng thái dịch đang chờ tới thiết bị người nhận đang online.
6. Worker dịch, lưu kết quả, phát cập nhật cho các thiết bị liên quan.
7. Người nhận xác nhận đã nhận; khi thực sự mở xem thì cập nhật đã xem.
8. Khi thiết bị mất kết nối, lần đồng bộ sau lấy dữ liệu còn thiếu bằng mốc đồng bộ.

Socket.IO chuyển sự kiện, không thay thế database và không tự đảm bảo lịch sử bền vững. Thông báo đẩy chỉ hỗ trợ báo có tin; client đồng bộ lại từ backend.

### 6.3. Luồng gửi ảnh

1. Client yêu cầu quyền upload, backend kiểm tra người dùng, cuộc trò chuyện, loại tệp và giới hạn.
2. Cấp quyền upload có thời hạn, gắn với đối tượng lưu trữ xác định.
3. Sau upload, xác minh tệp thực sự tồn tại và thông tin tệp phù hợp rồi mới xác nhận tin ảnh.
4. Lưu mã tệp và metadata trong database; dữ liệu ảnh nằm trong kho tệp.
5. Tải/xem ảnh phải kiểm tra quyền thành viên; không dùng đường dẫn công khai vĩnh viễn.
6. Dọn các tệp upload dang dở hoặc không được gắn với tin sau thời hạn cấu hình.

Kiểm tra kích thước/loại tệp phục vụ vận hành và quyền truy cập; không phân tích, dịch, nén, chuyển mã hoặc chỉnh sửa nội dung ảnh.

## 7. Thiết kế dữ liệu sơ bộ

Tên bảng chỉ là thiết kế ban đầu; sẽ có sơ đồ và migration chi tiết khi triển khai.

| Bảng | Dữ liệu chính |
|---|---|
| `users` | ID tài khoản, tên hiển thị, username chuẩn hóa, tiểu sử, avatar, trạng thái |
| `user_settings` | Ngôn ngữ nhận tin, ngôn ngữ giao diện, phiên bản thiết lập |
| `auth_identities` | Nhà cung cấp và ID bên nhà cung cấp liên kết với tài khoản |
| `user_sessions` | Phiên, thiết bị, thời gian hết hạn/thu hồi |
| `follows` | Người follow và người được follow, thời gian |
| `blocks` | Người chặn và người bị chặn |
| `conversations` | ID chat riêng, trạng thái hoạt động |
| `conversation_members` | Hai thành viên, trạng thái tin nhắn chờ, mốc đọc/xóa phía mình |
| `messages` | ID, cuộc trò chuyện, người gửi, loại tin, nguyên văn, thứ tự, thời gian, mã chống gửi trùng, trạng thái thu hồi |
| `message_translations` | ID tin, người nhận, ngôn ngữ đích đã chốt, ngôn ngữ nguồn, bản dịch, nhà cung cấp, trạng thái |
| `attachments` | Mã đối tượng kho ảnh, MIME type, kích thước, người tải, trạng thái |
| `message_receipts` | Mốc nhận/xem theo thành viên hoặc thiết bị khi cần |
| `device_tokens` | Thông tin đích nhận thông báo, gắn với phiên/tài khoản |
| `translation_jobs` | Tác vụ dịch, số lần thử, thời điểm thử tiếp, khóa xử lý và lỗi đã lọc |
| `outbox_events` | Sự kiện chờ phát sau khi giao dịch được lưu |
| `usage_counters` | Ký tự dịch, SMS, ảnh và hạn mức theo chu kỳ |
| `reports` | Báo cáo, người báo cáo, đối tượng liên quan, trạng thái xử lý |

Ràng buộc và chỉ mục cần có:

- Username duy nhất theo dạng chuẩn hóa; một cặp follow/block không lặp.
- Một cặp người dùng có một cuộc trò chuyện riêng theo quy tắc thống nhất.
- Mã gửi của client duy nhất trong phạm vi người gửi; gửi lại trả về tin đã tồn tại.
- Chỉ mục lịch sử theo cuộc trò chuyện và thứ tự tin; dùng phân trang theo mốc, không tải toàn bộ lịch sử.
- Quan hệ người gửi/thành viên/ảnh phải được kiểm tra ở backend.
- Trường thời gian lưu thống nhất UTC; giao diện hiển thị theo múi giờ người dùng.
- Dùng UTF-8; giới hạn chữ phải xác định rõ cách tính Unicode, tránh cắt hỏng ký tự/emoji.

## 8. Giao diện và trải nghiệm

Các màn hình dự kiến:

1. Chào mừng và đăng nhập Google/số điện thoại; nhập OTP nếu chọn số điện thoại.
2. Khởi tạo tài khoản: chọn ngôn ngữ, username, tên hiển thị.
3. Danh sách chat và số tin chưa đọc.
4. Tìm người dùng và trang cá nhân giữ nguyên nội dung.
5. Danh sách follow/follower và tin nhắn chờ theo quy tắc được duyệt.
6. Chat: chữ/ảnh, trạng thái gửi, trạng thái dịch, xem bản gốc.
7. Xem ảnh toàn màn hình.
8. Cài đặt hồ sơ, ngôn ngữ, tài khoản liên kết, phiên đăng nhập và thông báo.
9. Chặn, báo cáo và yêu cầu xóa tài khoản.
10. Màn hình/công cụ nội bộ tối thiểu để theo dõi sử dụng và xử lý báo cáo trước phát hành công khai.

Điện thoại ưu tiên một màn hình mỗi bước; tablet/desktop có thể dùng danh sách chat và nội dung cạnh nhau. Kiểm thử bàn phím, cuộn lịch sử, bộ gõ tiếng Việt/IME tiếng Nhật, kích thước chữ và bàn phím ảo.

SQLite giữ dữ liệu cần thiết cho tài khoản trên thiết bị, không tải dữ liệu mọi người dùng. Web dùng kho cục bộ phù hợp như IndexedDB sau khi kiểm chứng thư viện. Xóa dữ liệu cục bộ khi đăng xuất theo chính sách được chọn; không coi bộ nhớ cục bộ là bản sao lưu duy nhất.

## 9. Xác thực và hỗ trợ nền tảng

Trong giai đoạn kiểm chứng kỹ thuật phải thử đăng nhập Google, OTP và callback/deep link trên các nhóm nền tảng mục tiêu. Không suy ra một plugin hoạt động production trên mọi hệ điều hành chỉ vì Flutter hỗ trợ hệ điều hành đó.

- Mobile và web: thử luồng Google/OTP do nhà cung cấp hỗ trợ chính thức.
- Desktop: đánh giá đăng nhập qua trình duyệt hệ thống và callback an toàn hoặc luồng chính thức của nhà cung cấp. Nếu SDK không hỗ trợ, không dùng SDK thử nghiệm làm nền tảng phát hành.
- Phiên chỉ được tạo sau khi xác minh thông tin xác thực với nhà cung cấp; backend áp quyền truy cập tài khoản và chat.
- Mã OTP có hạn dùng, giới hạn gửi lại/thử sai và giới hạn vùng/quy mô theo nhà cung cấp.
- Chưa chọn nhà cung cấp SMS, chưa bảo đảm đăng nhập số điện thoại miễn phí.
- iPhone/iPad cần môi trường macOS và Xcode để build/ký; phải chuẩn bị máy Mac hoặc dịch vụ build có macOS.
- Kiểm tra điều kiện đăng nhập và phát hành của từng kho ứng dụng; bổ sung phương thức đăng nhập khác nếu điều kiện áp dụng yêu cầu.
- Thông báo nền và đóng ứng dụng phải được thử riêng trên từng nền tảng; kết nối Socket.IO khi app mở không thay thế thông báo nền.

## 10. Quyền riêng tư và bảo vệ dữ liệu

- HTTPS/WSS cho truyền dữ liệu; mã hóa ổ đĩa/database và kho ảnh khi lưu theo cấu hình hạ tầng.
- API key, thông tin database và khóa dịch vụ ở backend/secret store; không đưa vào app hay Git.
- Kiểm tra quyền đối với lịch sử, sự kiện socket, ảnh, tìm kiếm và thao tác tài khoản.
- Nhật ký vận hành mặc định không ghi nội dung chat, OTP, token hoặc URL ảnh có chữ ký.
- Chỉ gửi văn bản cần dịch và ngôn ngữ đích sang Google; không gửi hồ sơ, số điện thoại hoặc ảnh.
- Công bố rõ cơ chế dịch và cách xử lý/lưu nội dung; chốt chính sách lưu/xóa và bản sao lưu trước công khai.
- Thiết kế hiện tại cần backend và dịch vụ dịch xử lý nội dung chữ, vì vậy không quảng bá là mã hóa đầu cuối chỉ hai người đọc được.
- Xóa phía mình khác thu hồi cho mọi người. Cần quy tắc cho lịch sử, bản dịch, ảnh và bản sao lưu khi thu hồi/xóa tài khoản.
- Sao lưu PostgreSQL định kỳ và thực hiện bài thử khôi phục trước beta có dữ liệu thật; thời hạn giữ và mục tiêu khôi phục phụ thuộc ngân sách.

## 11. Chi phí và kiểm soát sử dụng

### 11.1. Dịch thuật

Theo bảng giá Google được kiểm tra ngày 31/12/2026, NMT có 500.000 ký tự đầu/tháng miễn phí thông qua tín dụng 10 USD; mức tiêu chuẩn tiếp theo là 20 USD/triệu ký tự. Tín dụng dùng chung cho Basic/Advanced, không cộng dồn; cách áp dụng phụ thuộc tài khoản thanh toán và điều kiện dịch vụ. Bảng này không áp dụng cho Translation LLM.

Ước tính mỗi tin dài 50 ký tự, dịch một lần sang một ngôn ngữ:

| Tin cần dịch/tháng | Ký tự | Phí dịch ước tính |
|---:|---:|---:|
| 10.000 | 500.000 | 0 USD |
| 20.000 | 1.000.000 | 10 USD |
| 100.000 | 5.000.000 | 90 USD |

Các số trên chỉ là phí dịch minh họa theo giá tiêu chuẩn, chưa gồm thuế, chuyển đổi tiền tệ và dịch vụ khác. Tính cả khoảng trắng/dấu câu theo cách đếm ký tự của Google. Tự nhận diện nguồn trong yêu cầu dịch không cần một yêu cầu nhận diện riêng.

### 11.2. Những khoản khác

- Máy chủ API/worker, PostgreSQL, sao lưu và giám sát.
- Dung lượng ảnh, số thao tác và lưu lượng tải ảnh.
- SMS OTP và chi phí nhà cung cấp xác thực nếu có.
- Tên miền, tài khoản phát hành ứng dụng, thiết bị hoặc dịch vụ build macOS.

Chưa có tổng ngân sách tháng; không coi hạn mức miễn phí là cam kết vận hành miễn phí toàn bộ sản phẩm.

### 11.3. Cơ chế cần triển khai

- Đếm và giữ chỗ hạn mức trước khi gửi yêu cầu dịch/SMS có tính phí; xử lý đồng thời để tránh cùng vượt hạn mức.
- Đặt hạn mức toàn app và theo tài khoản, giới hạn độ dài tin và tốc độ gửi.
- Lưu bản dịch theo ID tin/người nhận/ngôn ngữ đích; mở lại lịch sử không dịch lại.
- Giới hạn upload, quản lý tệp bỏ dở và dọn dữ liệu theo chính sách.
- Hiện rõ khi hết hạn mức; giữ tin gốc, không tự chuyển sang dịch vụ trả phí khác.
- Cảnh báo ngân sách của nhà cung cấp phục vụ theo dõi; giới hạn trong ứng dụng và quota dịch vụ phải được cấu hình riêng, không coi cảnh báo là cơ chế ngắt chi tuyệt đối.

## 12. Các giai đoạn triển khai

| Giai đoạn | Công việc | Kết quả bàn giao / điều kiện hoàn thành |
|---|---|---|
| 0. Chốt và kiểm chứng | Duyệt mục còn mở; thử Flutter, Google/OTP, dịch sáu hướng, upload ảnh và socket; kiểm tra máy build | Danh sách nền tảng khả thi, nhà cung cấp auth, nhu cầu ngân sách và các giới hạn đã xác định |
| 1. Thiết kế | Luồng màn hình, wireframe, schema, hợp đồng API/sự kiện, trạng thái gửi/dịch | Tài liệu thiết kế đủ để triển khai và tiêu chí thử rõ ràng |
| 2. Nền tảng dự án | Khởi tạo Flutter/NestJS, PostgreSQL, migration, cấu hình môi trường và kiểm tra tự động | Chạy được local; không chứa khóa thật trong mã nguồn |
| 3. Tài khoản/kết nối | Google/OTP, username, hồ sơ, ngôn ngữ, follow, chặn/tin chờ | Hai tài khoản có thể đăng nhập và kết nối theo đúng quyền |
| 4. Chat và dịch | Lưu tin, phân trang, chống trùng, worker/outbox, NMT, trạng thái, offline/reconnect | Hai người chat Việt/Anh/Nhật; không dịch hồ sơ/ảnh; không đổi bản dịch cũ |
| 5. Ảnh/thông báo | Upload riêng tư, xem ảnh, giới hạn tệp, thông báo theo nền tảng | Ảnh chỉ người được phép truy cập; nhận thông báo khi phù hợp |
| 6. Hoàn thiện và beta | Thao tác tin được duyệt, báo cáo/xóa tài khoản, phục hồi backup, thử tải và thiết bị thật | Bản beta theo lời mời, theo dõi lỗi và chi phí thực tế |
| 7. Phát hành từng nền tảng | Ký/đóng gói, đáp ứng yêu cầu kho, giám sát production, mở rộng số người dùng | Chỉ phát hành nền tảng đã vượt kiểm thử, có cách quay lại phiên bản trước |

Các giai đoạn không phải cam kết thời gian. Sau giai đoạn 0–1 mới ước lượng theo khối lượng thực tế, số người thực hiện, ngân sách, thiết bị và số nền tảng cần ra mắt đồng thời. Phát hành Android/web trước là đề xuất, chưa thu hẹp mục tiêu đa nền tảng cuối cùng.

## 13. Kiểm thử và tiêu chí nghiệm thu

| Nhóm | Kịch bản / kết quả cần đạt |
|---|---|
| Đăng nhập | Google và số điện thoại hoạt động theo provider đã chọn; OTP sai/hết hạn bị từ chối; liên kết không tạo trùng tài khoản |
| Username | Hai yêu cầu đồng thời chọn cùng username: chỉ một thành công; tìm đúng tài khoản |
| Phân quyền | Người ngoài không đọc lịch sử, tải ảnh hoặc nhận sự kiện socket của chat khác |
| Kết nối | Follow/unfollow, tin chờ và chặn chạy đúng quy tắc đã duyệt |
| Dịch | Kiểm tra Việt→Anh, Anh→Việt, Việt→Nhật, Nhật→Việt, Anh→Nhật, Nhật→Anh |
| Chất lượng | Có bộ câu ngắn, lịch sự/thân mật, tiếng lóng, tên riêng, số, URL, emoji; nhờ người biết ngôn ngữ đánh giá, đặc biệt tiếng Nhật |
| Đúng phạm vi | Hồ sơ/username/tiểu sử và ảnh giữ nguyên; không có yêu cầu dịch phát sinh khi mở hồ sơ |
| Ngôn ngữ mới | Đổi ngôn ngữ khi có tin đồng thời, dịch chậm hoặc người nhận offline vẫn tuân thủ mốc backend chấp nhận tin |
| Lịch sử | Đọc lại trên thiết bị khác thấy đúng bản dịch đã lưu; mở lại không gọi API dịch |
| Độ tin cậy | Gửi lại sau mất mạng không nhân đôi; khởi động lại worker vẫn xử lý tin đang chờ |
| Trạng thái | Đã gửi chỉ sau lưu bền vững; đã nhận/đã xem không suy ra từ việc chỉ phát sự kiện socket |
| Lỗi dịch | Timeout, quota hoặc nhà cung cấp lỗi: giữ bản gốc, trạng thái rõ ràng, thử lại có giới hạn |
| Thu hồi | Sau thu hồi, bản dịch đến muộn không làm hiện lại nội dung; ảnh tuân thủ quy tắc quyền đã chọn |
| Ảnh | Giữ nguyên dữ liệu ảnh; chặn tệp vượt giới hạn; URL hết hạn/người ngoài không truy cập được |
| Đa thiết bị | Đăng nhập điện thoại và laptop; thiết bị offline trở lại đồng bộ đủ phần thiếu |
| Giao diện | Thử tiếng Việt/Anh/Nhật, IME Nhật, màn hình nhỏ/lớn, cỡ chữ và thao tác bàn phím |
| Chi phí | Nhiều yêu cầu đồng thời không vượt giới hạn ứng dụng đã đặt; hết hạn mức có thông báo và hành vi xác định |
| Vận hành | Khôi phục được bản sao lưu; không có khóa thật/nội dung chat trong log; có giám sát và phương án rollback |

Mốc thử tải đề xuất cho beta: 50 tài khoản kết nối đồng thời, kịch bản gửi chữ/ảnh và reconnect có ghi số liệu. Đây là tải kiểm chứng ban đầu, không phải cam kết năng lực production. Sau khi biết cấu hình máy chủ mới đặt mục tiêu độ trễ và tải lớn hơn; tách thời gian lưu/giao tin khỏi thời gian dịch để đánh giá đúng.

## 14. Rủi ro ảnh hưởng kế hoạch

| Vấn đề | Hướng xử lý |
|---|---|
| Chưa có ngân sách | Phát triển local, beta nhỏ; chốt mức chi trước khi bật dịch/SMS thật và mở công khai |
| Plugin không hỗ trợ đủ desktop | Kiểm chứng sớm; chọn luồng xác thực qua trình duyệt/hợp đồng API được hỗ trợ |
| Chưa có môi trường macOS | Chuẩn bị máy/dịch vụ build; đánh giá việc ra mắt iOS trong lịch phát hành |
| Dịch sai câu ngắn/tiếng lóng | Hiện bản gốc, có phản hồi lỗi dịch và bộ kiểm thử ngôn ngữ |
| Quota/SMS bị dùng quá mức | Giới hạn theo tài khoản và toàn hệ thống; kiểm tra trước khi gọi nhà cung cấp |
| Mất tin/trùng tin khi lỗi mạng | ID chống trùng, lưu bền vững, outbox, tác vụ có retry và đồng bộ theo mốc |
| Ảnh chiếm nhiều dung lượng | Hạn mức tệp/tài khoản, kho riêng tư, dọn tệp dang dở và theo dõi tải xuống |
| Chi phí hỗ trợ người dùng thật | Có luồng báo cáo/xóa tài khoản và người chịu trách nhiệm xử lý trước công khai |

## 15. Việc thực hiện ngay sau kế hoạch

1. Xác nhận các mặc định có ảnh hưởng sản phẩm ở mục 3; đặc biệt quyền nhắn tin và thứ tự phát hành.
2. Kiểm tra công cụ trên máy: Flutter/Dart, Node.js bản ổn định phù hợp NestJS, PostgreSQL, Android SDK và công cụ build Windows.
3. Chốt nhà cung cấp xác thực qua thử nghiệm Google/OTP và desktop; xác định ngân sách dịch vụ thật.
4. Vẽ các màn hình chính và mô hình dữ liệu chi tiết.
5. Khởi tạo cấu trúc dự án theo module, cấu hình môi trường mẫu và migration.

Không triển khai dịch vụ trả phí, phát hành kho ứng dụng hoặc công khai dữ liệu chỉ bằng việc tạo bản kế hoạch này.

## 16. Nguồn kỹ thuật tham khảo

Các nguồn dưới đây hỗ trợ lựa chọn công nghệ; cần đối chiếu lại phiên bản và điều kiện dịch vụ tại thời điểm triển khai. Các quyết định sản phẩm xuất phát từ trao đổi với chủ dự án, không phải từ tài liệu nhà cung cấp.

- [Flutter: các nền tảng triển khai được hỗ trợ](https://docs.flutter.dev/reference/supported-platforms).
- [Flutter: FAQ về phát triển đa nền tảng](https://docs.flutter.dev/resources/faq).
- [NestJS: WebSocket gateways](https://docs.nestjs.com/websockets/gateways).
- [PostgreSQL: ràng buộc dữ liệu](https://www.postgresql.org/docs/current/ddl-constraints.html).
- [PostgreSQL: hỗ trợ bộ ký tự](https://www.postgresql.org/docs/current/multibyte.html).
- [Google Cloud Translation: giá dịch vụ](https://cloud.google.com/products/translate/pricing).
- [Google Cloud Translation: dịch văn bản](https://docs.cloud.google.com/translate/docs/translate-text).
- [Flutter: thiết lập phát triển iOS với Xcode](https://docs.flutter.dev/platform-integration/ios/setup).
- [Firebase cho Flutter: phạm vi hỗ trợ plugin và lưu ý nền tảng](https://firebase.google.com/docs/flutter/setup). Tài liệu để đánh giá nhà cung cấp xác thực, chưa chốt Firebase làm backend/database chính.

