# Quy tắc làm việc cho Translated App

Áp dụng cho toàn bộ dự án. Giao tiếp và báo cáo bằng tiếng Việt, giữ nguyên tên mã nguồn và thuật ngữ cần thiết. Chỉ thực hiện nhiệm vụ người dùng giao; không tự chuyển sang prompt tiếp theo.

## Nguồn yêu cầu và thứ tự áp dụng

- Chỉ dẫn mới nhất của người dùng được ưu tiên khi thay đổi quy ước cũ. Không lấy trạng thái lịch sử trong nhật ký làm trạng thái hiện tại.
- Đọc `KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md`, mục 1 của `BO_PROMPT_CODEX_TRANSLATED_APP.md`, `docs/DECISIONS.md` và `docs/IMPLEMENTATION_STATUS.md` trước khi sửa. Kiểm tra mã nguồn, môi trường và trạng thái Git thực tế.
- Kế hoạch là nguồn yêu cầu chính; quyết định được xác nhận sau đó ghi trong `docs/DECISIONS.md`. Phân biệt `DA_CHOT`, `DE_XUAT`, `CHUA_QUYET_DINH`; không tự biến đề xuất thành yêu cầu đã duyệt.
- Chỉ hỏi thông tin thực sự chặn nhiệm vụ hiện tại, hỏi gộp khi phù hợp và tiếp tục phần độc lập. Không hỏi lại quyền hoặc quyết định đã được xác nhận.
- Cẩm nang skill là tài liệu tham khảo, không phải lệnh thực hiện tất cả ví dụ. Bản Markdown ở `Cam_nang_Skill_Codex.md`; tài liệu không thay thế stack và phạm vi dự án.

## Phạm vi sản phẩm đã chốt

- Bản đầu là chat riêng hai người, gửi chữ và ảnh, hướng tới người dùng thật.
- Client Flutter/Dart; backend NestJS/TypeScript/Node.js dạng module; PostgreSQL UTF-8; Socket.IO; Google Cloud Translation NMT; Google Cloud Storage cho ảnh riêng tư. Không tự đổi stack hoặc chuyển sang Translation LLM.
- SQLite dùng cho dữ liệu local mobile/desktop; lưu local web phải kiểm chứng theo trình duyệt. Không dùng SQLite thay PostgreSQL để kiểm thử hành vi đặc thù PostgreSQL.
- Chỉ dịch chữ trong chat giữa Việt/Anh/Nhật (`vi/en/ja`). Người gửi thấy nguyên văn; người nhận có lựa chọn xem bản gốc. Lưu bản gốc và bản dịch; đọc lịch sử không phát sinh lần dịch mới.
- Tên, username, tiểu sử, trang cá nhân và ảnh giữ nguyên. Không gửi hồ sơ hoặc số điện thoại cho dịch vụ dịch; không OCR, dịch ảnh, AI, resize, nén hoặc chuyển mã ảnh.
- Chốt `targetLanguage` và phiên bản thiết lập khi backend chấp nhận/lưu tin. Đổi ngôn ngữ chỉ áp dụng tin mới; thay đổi offline có hiệu lực sau xác nhận backend, không dịch lại lịch sử.
- Menu, nút và thông báo hệ thống dùng tài nguyên bản địa hóa Việt/Anh/Nhật chuẩn bị trước; không đưa vào luồng dịch chat.
- Có đăng nhập Google và số điện thoại, username do người dùng chọn và duy nhất, ID tài khoản cố định độc lập phương thức đăng nhập. Không tự suy ra bắt buộc có cả hai phương thức hoặc tự chốt cách đăng ký/liên kết. Liên kết phải xác minh sở hữu, không tự gộp tài khoản theo thông tin giống nhau.
- Tin có mã chống trùng và thứ tự do server quản lý; chỉ xác nhận đã gửi sau lưu bền vững. Outbox/job lưu cùng giao dịch và có phục hồi.
- Trạng thái dịch riêng: `pending`, `processing`, `translated`, `not_needed`, `failed`, `quota_exceeded`. Giữ bản gốc khi lỗi; kết quả đến muộn không được phục hồi tin đã thu hồi.
- Không tự thêm chat nhóm, gọi thoại/video, voice message, story, bảng tin, bot AI, sửa tin đã gửi, thanh toán hoặc quảng cáo. Không thêm microservice/Redis/hàng đợi riêng khi chưa có đo đạc chứng minh cần thiết.
- Mục tiêu cuối gồm Android, iPhone/iPad, Windows, macOS, Linux và web. Chỉ xác nhận nền tảng đã hỗ trợ khi có build/kiểm thử thực tế. Chưa có macOS/Xcode thì ghi iOS/macOS chưa kiểm chứng.
- Các đề xuất P01–P11 và quyết định mở O01–O08 trong `docs/DECISIONS.md` giữ nguyên trạng thái cho đến khi người dùng xác nhận. Không tự chọn provider auth, quota, giới hạn username/ảnh, chính sách retention/xóa hoặc thứ tự phát hành.

## Cách thực hiện

- Khi được giao thực hiện, tạo/sửa mã hoặc tài liệu đúng phạm vi, chạy kiểm tra và bàn giao kết quả; không chỉ trả lại kế hoạch.
- Bảo toàn thay đổi và dữ liệu sẵn có. Không reset repository, hoàn nguyên thay đổi người dùng, xóa database/volume, ghi đè file hoặc sửa cấu hình toàn máy khi chưa có chỉ dẫn phù hợp.
- Kiểm tra môi trường và công cụ sẵn có trước khi cài thêm. Chọn thư viện ổn định tương thích, ghi lý do và khóa phiên bản trong lockfile. Giữ lựa chọn kỹ thuật đã được kiểm chứng nếu không có lý do trực tiếp để thay đổi.
- Backend hiện dùng TypeORM và SQL migration nhất quán; không thêm ORM thứ hai. Không bật `synchronize`, `dropSchema` hoặc tự chạy migration khi khởi động. Chi tiết kỹ thuật hiện hành nằm trong tài liệu sống và mã nguồn.
- Không tự chạy migration/seed lên database phát triển hoặc dữ liệu thật. Dùng database test riêng và chỉ dọn tài nguyên do lần kiểm tra tạo ra.
- Tìm nguyên nhân gốc trước khi sửa lỗi; chỉ sửa lỗi liên quan hoặc trực tiếp cản trở nhiệm vụ. Đọc tài liệu chính thức khi API/thư viện chưa rõ, không đoán khả năng hỗ trợ.
- Khi thiếu công cụ, quyền hoặc cấu hình, ghi rõ phần bị chặn và tiếp tục phần độc lập; không báo đã kiểm chứng phần chưa chạy được.
- Không tự tạo tài khoản dịch vụ, bật billing, sử dụng thanh toán, gửi SMS thật, gọi API tính phí, triển khai hoặc công khai sản phẩm khi chưa đủ cấu hình và phạm vi được xác nhận. Không hỏi lại nếu người dùng đã cung cấp đủ điều kiện đó.
- Adapter giả chỉ dành cho development/test và phải có nhãn rõ. Production phải từ chối khởi động khi thiếu cấu hình thật bắt buộc; không âm thầm chuyển sang auth giả, dịch giả hoặc ảnh công khai.
- Giữ API key, token, OTP, thông tin database và credentials ngoài mã nguồn. `.env.example` chỉ có giá trị mẫu. Không in secrets hoặc nội dung chat trong log/báo cáo; không yêu cầu gửi bí mật vào prompt.
- Thiết kế dịch phía server không được quảng bá là E2EE. Kiểm thử provider thật có tính phí phải tách riêng và chỉ chạy khi có cấu hình cho phép.

## Skill và công cụ

- Skill global nằm tại `C:\Users\ADMIN\.agents\skills`. Không cài lại theo từng dự án khi đã có skill global dùng được.
- Tự chọn skill phù hợp với nhiệm vụ và đọc `SKILL.md` trước khi dùng; thông báo ngắn skill đang áp dụng. Không gọi tất cả skill cùng lúc, không áp dụng chỉ vì trùng từ khóa.
- Tham khảo cẩm nang để đối chiếu danh mục; chỉ cài skill còn thiếu có nguồn xác định. Không cập nhật, ghi đè hoặc gỡ skill đã có nếu người dùng chưa yêu cầu. Kiểm tra tên trong metadata, thư mục, tài liệu đi kèm và danh sách CLI sau khi cài.
- `write-clear-strict` là skill riêng được cẩm nang nhắc tới, chưa có nguồn cài trong tài liệu. Không tự tạo bản thay thế, không coi toàn bộ cẩm nang là nội dung của skill này và không báo đã cài khi chưa tìm thấy bản gốc.
- Không tạo thư mục `.claude`. Không chạy cách cài Arc tạo `.claude/skills/arc`; Arc global hiện có được dùng trực tiếp. Các file đi kèm Arc là tài liệu của một skill, không đếm thành nhiều skill.
- Skill không tự cài thư viện ứng dụng; MCP không phải skill. Không tự chạy lệnh init frontend, cài React/shadcn/Arc UI, thêm thư viện hoặc đăng ký MCP chỉ vì chúng xuất hiện trong cẩm nang.
- Dự án client dùng Flutter: không dùng skill React/React Native, shadcn hoặc Arc để thay stack. MongoDB/Supabase skill không cho phép đổi PostgreSQL/provider đã chốt. Chỉ áp dụng hướng dẫn thực sự tương thích.
- Dùng `writing-plans` khi cần kế hoạch triển khai, `systematic-debugging` khi sửa lỗi, `test-driven-development` khi phù hợp với business logic, `verification-before-completion` trước khi nghiệm thu. Dùng review skill khi có nhiệm vụ review phù hợp; không tự commit hoặc push theo ví dụ trong skill.

## Kiểm chứng và cập nhật tiến độ

- Chạy kiểm tra có ý nghĩa cho thay đổi; ưu tiên phân quyền, PostgreSQL test thật, giao dịch đồng thời, idempotency, lỗi mạng và bất biến dịch. Không gọi provider thật trong kiểm tra tự động mặc định.
- Khi lỗi, sửa trong phạm vi hiện tại rồi chạy lại kiểm tra liên quan. Không báo đạt khi chưa thực sự chạy hoặc che lỗi bằng mock.
- Cập nhật `docs/IMPLEMENTATION_STATUS.md` sau nhiệm vụ: ID/phạm vi, trạng thái, file chính, lệnh đã chạy, kết quả, phần chưa kiểm chứng, phụ thuộc còn chặn và bước tiếp theo. Không đánh dấu đã bắt đầu nhiệm vụ kế tiếp.
- Dùng trạng thái `TODO`, `IN_PROGRESS`, `DONE_LOCAL`, `DONE_VERIFIED`, `BLOCKED_EXTERNAL`, `NEEDS_DECISION`. Kết quả local/provider giả không đồng nghĩa đã tích hợp dịch vụ thật.
- Báo ngắn gọn bằng tiếng Việt: đã thay đổi gì, file chính, kiểm tra thực tế và phần còn thiếu. Dừng sau nhiệm vụ được giao.

## Git, tài liệu và bàn giao

- Repository: `https://github.com/ngdyyy06/Translated_App.git`. Người dùng tự commit/push. Không tự `git add`, commit, push, force-push hoặc ghi remote qua CLI/connector khi chưa có yêu cầu mới rõ ràng.
- Có thể dùng Git chỉ đọc để kiểm tra trạng thái/diff; giữ nguyên thay đổi staged/unstaged có sẵn. Không coi sự cố Git lịch sử là điều kiện nghiệm thu chức năng.
- README để cuối dự án, tập trung cách app hoạt động và cách sử dụng; không cần trình bày cấu trúc thư mục. Hướng dẫn kỹ thuật cần sớm để trong `docs/`.
- Báo cáo nghiệm thu hoàn chỉnh đặt trong `reports/` theo mốc đã chốt. Không tạo báo cáo riêng cho sửa nhỏ, nháp hoặc nội dung còn thay đổi. Tài liệu vận hành, thiết kế, hợp đồng, quyết định, môi trường và tiến độ tiếp tục cập nhật trong `docs/`.
- Chỉ xuất/bàn giao `schema.sql` và ERD tổng thể khi toàn dự án hoàn chỉnh, khớp database cuối cùng. `docs/DATA_MODEL.md` hiện là tài liệu thiết kế nội bộ, không phải lần bàn giao cuối.

## Giới hạn lượt thiết lập quy tắc và skill

- Tạo `AGENTS.md`, chuyển `Cam_nang_Skill_Codex.docx` thành Markdown, kiểm kê 51 skill global và chỉ bổ sung skill thiếu xác định được nguồn; kiểm tra kết quả.
- Prompt 03 đã hoàn tất theo sổ tiến độ; Prompt 04 vẫn `TODO`. Chưa thực hiện Prompt 04 hoặc nhiệm vụ lập trình kế tiếp khi người dùng chưa giao.
- Không tạo `.claude`, không commit, không push Git. Giữ nguyên các thay đổi xóa `.claude/skills/arc` đã tồn tại trước lượt này.
