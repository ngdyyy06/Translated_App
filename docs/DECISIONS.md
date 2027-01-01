# Sổ quyết định Translated App

Cập nhật: 31/12/2026 (Asia/Saigon). Nhiệm vụ ghi nhận: 00.

Tài liệu liên quan: [tiến độ](IMPLEMENTATION_STATUS.md), [môi trường](ENVIRONMENT.md).

Nguồn: `../KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md` phiên bản 1.0 và quy tắc chung trong `../BO_PROMPT_CODEX_TRANSLATED_APP.md`. Phạm vi lập trình hiện tại vẫn chỉ nhiệm vụ 00; người dùng bổ sung chỉ dẫn Git và README ngày 31/12/2026 như mục quy trình bên dưới.

## Cách đọc trạng thái

- `DA_CHOT`: yêu cầu đã nêu rõ trong kế hoạch hoặc quy tắc chung; ghi kèm nguồn.
- `DE_XUAT`: phương án để xem xét, chưa được người dùng duyệt thành yêu cầu.
- `CHUA_QUYET_DINH`: còn thiếu lựa chọn hoặc thông số; không tự điền giá trị.

Trạng thái quyết định khác với trạng thái nhiệm vụ trong `IMPLEMENTATION_STATUS.md`. Chỉ cập nhật sang `DA_CHOT` khi có nguồn xác nhận rõ; giữ lại nội dung cũ và ngày xác nhận khi thay đổi.

## Đã chốt

| ID | Trạng thái | Nội dung | Nguồn |
|---|---|---|---|
| C01 | DA_CHOT | Bản đầu chat riêng hai người, gửi chữ và ảnh; hướng tới người dùng thật. | Kế hoạch §1–2, §4 |
| C02 | DA_CHOT | Chỉ dịch chữ trong chat giữa tiếng Việt/Anh/Nhật (`vi/en/ja`); người gửi thấy nguyên văn, người nhận có lựa chọn xem bản gốc. | Kế hoạch §2, §5.1 |
| C03 | DA_CHOT | Tên, username, tiểu sử và nội dung trang cá nhân giữ nguyên; không đưa hồ sơ hoặc số điện thoại vào dịch vụ dịch. | Kế hoạch §2, §5.1, §10 |
| C04 | DA_CHOT | Giữ nguyên dữ liệu ảnh; không OCR, dịch ảnh, AI, resize, nén hoặc chuyển mã. | Kế hoạch §2, §6.3; quy tắc chung và prompt 17–18 |
| C05 | DA_CHOT | Flutter/Dart cho client; NestJS/TypeScript/Node.js cho backend. | Kế hoạch §2 |
| C06 | DA_CHOT | PostgreSQL UTF-8 là database chính; SQLite cục bộ mobile/desktop; kho cục bộ web phù hợp trình duyệt sẽ được kiểm chứng. | Kế hoạch §2, §7–8 |
| C07 | DA_CHOT | Socket.IO cho realtime; lịch sử bền vững và đồng bộ do backend/database đảm nhiệm. | Kế hoạch §2, §6.2 |
| C08 | DA_CHOT | Google Cloud Translation NMT, không tự đổi sang Translation LLM; Google Cloud Storage với ảnh riêng tư. | Kế hoạch §2; quy tắc chung |
| C09 | DA_CHOT | Lưu bản gốc và bản dịch; đọc lại lịch sử không tạo lần dịch mới. | Kế hoạch §2, §5 |
| C10 | DA_CHOT | Chốt targetLanguage và phiên bản thiết lập lúc backend chấp nhận/lưu tin. Đổi ngôn ngữ chỉ áp dụng tin mới; thay đổi offline có hiệu lực sau xác nhận backend. | Kế hoạch §5.2 |
| C11 | DA_CHOT | Có Google và số điện thoại; username do người dùng chọn và duy nhất; ID tài khoản cố định độc lập phương thức đăng nhập. Cách dùng hai phương thức và liên kết còn ở P02. | Kế hoạch §2, §4.1 |
| C12 | DA_CHOT | Nếu liên kết phương thức thì phải xác minh sở hữu; không tự gộp tài khoản theo thông tin giống nhau. | Kế hoạch §4.1 |
| C13 | DA_CHOT | Menu/nút/thông báo hệ thống dùng tài nguyên bản địa hóa Việt/Anh/Nhật chuẩn bị trước. | Kế hoạch §2 |
| C14 | DA_CHOT | Tin có mã chống trùng và thứ tự phía server; chỉ xác nhận đã gửi sau lưu bền vững; outbox/job lưu cùng giao dịch và có phục hồi. | Kế hoạch §4.3, §6–7 |
| C15 | DA_CHOT | Trạng thái dịch riêng: pending, processing, translated, not_needed, failed, quota_exceeded. Giữ bản gốc khi lỗi; kết quả đến muộn không phục hồi tin đã thu hồi. | Kế hoạch §5.3 |
| C16 | DA_CHOT | Backend chia module; chưa thêm microservice/Redis/hàng đợi riêng khi chưa có đo đạc chứng minh cần thiết. | Kế hoạch §6.1; quy tắc chung |
| C17 | DA_CHOT | Mục tiêu cuối cùng Android, iPhone/iPad, Windows, macOS, Linux và web; mỗi nền tảng phải được build/kiểm thử thực tế. | Kế hoạch §1, §9 |
| C18 | DA_CHOT | Chưa làm chat nhóm, gọi thoại/video, voice message, story, bảng tin, bot AI, sửa nội dung tin đã gửi, thanh toán hay quảng cáo. | Kế hoạch §4.4; quy tắc chung |
| C19 | DA_CHOT | Secrets ở backend/secret store; không ghi chat/OTP/token vào log. Thiết kế dịch phía server không quảng bá E2EE. Không tự bật dịch vụ tính phí hoặc công khai sản phẩm. | Kế hoạch §10–11; quy tắc chung |

## Đề xuất cần xác nhận khi đến phần phụ thuộc

| ID | Trạng thái | Đề xuất trong kế hoạch | Điểm còn phải chốt | Phụ thuộc |
|---|---|---|---|---|
| P01 | DE_XUAT | Follow một chiều; follow nhau chat trực tiếp; người lạ vào tin nhắn chờ. | Điều kiện gửi/chấp nhận/từ chối; giới hạn tin chờ; tác động unfollow/block lên quyền liên hệ. | Trước hợp đồng quyền ở 03 và triển khai 08–10/17 |
| P02 | DE_XUAT | Google **hoặc** số điện thoại, có thể liên kết vào cùng tài khoản. | Xác nhận mỗi phương thức có thể đăng ký độc lập và có hỗ trợ liên kết trong bản đầu. Không suy ra bắt buộc có cả hai. | 03, 05–06, 13 |
| P03 | DE_XUAT | Username 3–30 ký tự ASCII, chữ thường/số/dấu chấm/gạch dưới; không phân biệt hoa thường; bản đầu chưa cho đổi. | Chốt tập ký tự, độ dài, chuẩn hóa và quyền đổi; yêu cầu duy nhất đã chốt ở C11. | Trước ràng buộc chi tiết 02–03 và chức năng 07 |
| P04 | DE_XUAT | Mặc định ngôn ngữ giao diện giống ngôn ngữ nhận tin, cho phép thiết kế hai giá trị độc lập. | Quan hệ mặc định và lựa chọn trong UI. Mốc chốt ngôn ngữ mỗi tin đã cố định ở C10. | 03–04, 07, 14 |
| P05 | DE_XUAT | Hồ sơ có avatar/tên hiển thị/username/tiểu sử; số điện thoại không công khai. | Xác nhận trường và giới hạn nhập; tuyệt đối không tự dịch hồ sơ. | 02–03, 07, 14 |
| P06 | DE_XUAT | Hiển thị đang gửi/đã gửi/đã nhận/đã xem; trạng thái dịch riêng. | Xác nhận trải nghiệm hiển thị; ý nghĩa lưu bền vững/receipt vẫn theo kế hoạch. | 03, 09–10, 15 |
| P07 | DE_XUAT | Trả lời, sao chép, xem bản gốc, xóa phía mình và thu hồi. | Trả lời/xóa/thu hồi cần xác nhận phạm vi; xem bản gốc đã được chốt; không thêm sửa tin. | 03, 15, 19 |
| P08 | DE_XUAT | Thông báo chỉ hiện người gửi và loại tin, không hiện nội dung. | Chốt preview, lựa chọn riêng tư và nền tảng ưu tiên. | 20 |
| P09 | DE_XUAT | Tối đa 10 MB/ảnh; chỉ một số định dạng. | Kích thước chính thức, cách tính MB, danh sách MIME/định dạng và hạn mức tài khoản. Giữ nguyên bytes đã chốt. | 03, 17–18 |
| P10 | DE_XUAT | Android + web trước, sau đó Windows, iPhone/iPad, macOS, Linux. | Thứ tự và nền tảng bắt buộc ở từng lần phát hành; không thu hẹp mục tiêu cuối cùng. | Lập lịch; 04, 20, 23–25 |
| P11 | DE_XUAT | Beta 20–50 người được mời; kiểm chứng tải 50 kết nối đồng thời. | Quy mô beta, môi trường và mục tiêu đo; không coi số này là cam kết tải production. | 22, 24 |

## Chưa có quyết định

| ID | Trạng thái | Thông tin còn thiếu | Phụ thuộc và cách tiếp tục |
|---|---|---|---|
| O01 | CHUA_QUYET_DINH | Provider xác thực Google/OTP SMS; khả năng callback/deep link mobile/web/desktop và vùng SMS. | Đánh giá bằng tài liệu chính thức và kiểm chứng ở 05–06; không tự coi Firebase đã được chọn. Không chặn khung local 01. |
| O02 | CHUA_QUYET_DINH | Thời hạn thu hồi, ai được thu hồi, dấu vết hiển thị và quyền truy cập ảnh sau thu hồi. | Chốt trước 19; hợp đồng/schema trước đó ghi rõ phần dự kiến, không tự chọn số phút. |
| O03 | CHUA_QUYET_DINH | Ngân sách tháng, trần chi và hạn mức dịch/SMS/upload/tải ảnh, hành vi khi hết hạn mức. | Cần cho quota 11, gọi thật 06/12/17/20 và staging 24. Chỉ làm local/mock theo từng nhiệm vụ được giao khi chưa đủ điều kiện. |
| O04 | CHUA_QUYET_DINH | Chính sách xóa phía mình/thu hồi/xóa tài khoản đối với chat, bản dịch, ảnh, reports và backup; thời gian lưu, khôi phục và xóa hoàn toàn. | Phần cache 16, thao tác tin 19, xóa tài khoản 21 và trước beta dữ liệu thật 24; không tự thực hiện xóa dữ liệu. |
| O05 | CHUA_QUYET_DINH | Nhà cung cấp hạ tầng, endpoint/domain, project cloud/bucket, credentials và quyền triển khai. | Tích hợp thật theo từng nhiệm vụ và 24; không chặn code backend local 01. Không thu thập khóa vào tài liệu. |
| O06 | CHUA_QUYET_DINH | Máy/dịch vụ macOS, Xcode, tài khoản ký và phát hành; thiết bị thật cho các nền tảng. | Kiểm chứng auth/push tương ứng và build 23–25; không đánh dấu iOS/macOS đã xác minh. |
| O07 | CHUA_QUYET_DINH | Chính sách cache khi logout/đổi tài khoản, xử lý pending sends và phạm vi lưu offline. | Trước 16; dữ liệu người dùng phải cách ly giữa tài khoản. |
| O08 | CHUA_QUYET_DINH | Người/quy trình xử lý báo cáo, trách nhiệm vận hành và thông tin pháp lý/chủ thể xuất bản. | 21, trước beta/công khai 24–25. |

## Các lựa chọn kỹ thuật để lại đúng nhiệm vụ

Tại nhiệm vụ 00 chưa chọn thư viện/phiên bản NestJS, ORM/migration, state/router Flutter, thư viện SQLite/web hay provider push. Đây là lựa chọn triển khai trong stack đã chốt; không cần hỏi lại người dùng nếu không phát sinh quyết định sản phẩm/chi phí.

Trong nhiệm vụ 01 chọn NestJS 12.8.0 ESM với Node 26.14.0, TypeORM 1.1.4 và pg 8.23.1 cho một DataSource, SQL/transaction và migration. Tắt synchronize/dropSchema/migrationsRun; không thêm ORM thứ hai. Các phiên bản trực tiếp ghi exact; việc cài dependency, kiểm tra tương thích thực tế và sinh lockfile còn bị chặn bởi npm registry lỗi DNS. Không gọi đây là bộ dependency đã kiểm chứng. Chi tiết nguồn chính thức và cách chạy ở LOCAL_DEVELOPMENT.md. Chưa chọn công cụ Flutter/push.

Docker chưa dùng được nên chọn cluster PostgreSQL native mới trong .local/postgres, loopback 15432, mật khẩu ngẫu nhiên và dữ liệu tách khỏi cluster toàn máy. Không thay dịch vụ hay database sẵn có. Dữ liệu/credentials local không đưa lên Git.

## Điểm thực sự chặn nhiệm vụ kế tiếp

Không có quyết định sản phẩm nào ở trên chặn việc bắt đầu phần backend local của 01. Vì vậy nhiệm vụ 00 không đặt câu hỏi duyệt toàn bộ đề xuất.

Phần **kiểm chứng kết nối PostgreSQL** của 01 còn phụ thuộc endpoint có phản hồi, database/tài khoản phát triển và cấu hình kết nối phù hợp. Hiện `127.0.0.1:5432` không phản hồi, Docker chưa tìm thấy; xem `ENVIRONMENT.md`. Đây là thiếu điều kiện môi trường, không phải lý do tự chọn provider cloud hay đổi database. Chưa yêu cầu người dùng gửi thông tin bí mật trong chat.

## Quy trình được người dùng xác nhận ngày 31/12/2026

| ID | Trạng thái | Chỉ dẫn | Nguồn |
|---|---|---|---|
| W01 | DA_CHOT | Repository của dự án: [ngdyyy06/Translated_App](https://github.com/ngdyyy06/Translated_App), clone URL `https://github.com/ngdyyy06/Translated_App.git`. | Người dùng cung cấp URL trong phiên. |
| W02 | DA_CHOT | Hoàn thành từng phần, kiểm tra, cập nhật tiến độ và báo kết quả để người dùng tự push lên repository. Không tự push qua CLI hoặc connector. Nếu phiên không được quyền ghi metadata Git để commit local, báo người dùng các thay đổi chưa commit. Không tự chuyển nhiệm vụ hoặc force-push. | Chỉ dẫn mới nhất ngày 31/12/2026; thay thế quy tắc tự push trước đó. |
| W03 | DA_CHOT | Có thể để README.md đến cuối. Nội dung tập trung mô tả cách hoạt động của app và cách sử dụng; không cần trình bày cấu trúc thư mục. Hướng dẫn kỹ thuật cần ở bước trước có thể để trong docs tương ứng. | Chỉ dẫn người dùng ngày 31/12/2026; ưu tiên hơn yêu cầu tạo README sớm trong prompt 01. |

Lịch sử: connector từng trả 403, Git CLI từng bị hạn chế DNS và ghi metadata. Repository local đã có lịch sử do người dùng đồng bộ. Từ nay không thử ghi remote thay người dùng; lỗi push lịch sử không phải điều kiện nghiệm thu chức năng.

## Nhật ký

| Ngày | Nhiệm vụ | Ghi nhận |
|---|---|---|
| 31/12/2026 | 00 | Lập sổ từ tài liệu nguồn, tách các mục đã chốt/đề xuất/chưa quyết định; chưa thay đổi quyết định sản phẩm nào. |
| 31/12/2026 | Git/README | Ghi W01–W03 từ chỉ dẫn mới; được phép đưa kết quả 00 lên GitHub, chưa bắt đầu 01. |

## Ghi nhận nhiệm vụ 02

- W04 — DA_CHOT: Chỉ bàn giao file schema.sql và ERD tổng thể khớp database cuối khi dự án hoàn chỉnh; không gửi mỗi lần cập nhật. DATA_MODEL.md phục vụ thiết kế nội bộ theo yêu cầu Prompt 02. Nguồn: chỉ dẫn người dùng trong phiên.
- Lựa chọn kỹ thuật: PostgreSQL 18 trở lên, SQL migration qua TypeORM; NFC + Unicode casefold cho username chuẩn hóa và giới hạn kỹ thuật 512 byte, không áp chính sách ASCII/3–30 ký tự/cấm đổi khi P03 chưa chốt. Sequence và snapshot gán trong transaction bằng trigger; receipt cấp tài khoản. Các đề xuất P01–P11 và O01–O08 vẫn chưa được xác nhận.
- Migration/seed chỉ kiểm chứng database test riêng, không tự chạy lên database phát triển. Không đổi stack hoặc chọn nhà cung cấp ngoài.

## Quy ước báo cáo — W05 (DA_CHOT)

Theo yêu cầu mới của người dùng: gom báo cáo nghiệm thu hoàn chỉnh vào reports/ theo mốc đã hoàn tất. Chỉ lập báo cáo khi có kết quả chốt và kiểm tra có ý nghĩa; không tạo báo cáo riêng cho các bản sửa nhỏ, nháp hoặc nội dung còn thay đổi. Các tài liệu vận hành, thiết kế dữ liệu/hợp đồng, quyết định, môi trường và tiến độ tiếp tục cập nhật trong docs/. File schema.sql và ERD chỉ xuất khi dự án hoàn chỉnh theo W04. Không thay đổi quy trình người dùng tự push.

## Ghi nhận kỹ thuật nhiệm vụ 03

## Bổ sung yêu cầu trang chủ từ người dùng

- **DA_CHOT — phím soạn tin:** Enter kích hoạt gửi, Shift+Enter xuống dòng. Áp dụng cho ô chat; không biến thao tác demo thành xác nhận đã gửi/lưu ở backend.

- **DA_CHOT — sau duyệt ảnh:** người dùng chốt bản đen chủ đạo `exec-13db5eed-c392-4d75-ae84-7ee25f4b8056.png` và yêu cầu làm phần tiếp theo. Thực hiện Prompt 04 theo bố cục/màu này; ảnh tham chiếu được sao chép vào `docs/design/home-approved-dark.png`. Theme sáng bổ sung theo Prompt 04; dark là mặc định. Chỉ khung UI/demo, chưa xác nhận auth/chat/provider thật.
- **DA_CHOT — công cụ local:** người dùng cho phép tải Flutter và môi trường phục vụ còn thiếu vào ổ D. SDK/cache mới đặt trong `.local/` trên D, không đổi PATH hoặc cấu hình toàn máy, không di chuyển Android SDK hiện có trên C.

- **DA_CHOT** — Hướng thử màu mới nhất: đen chủ đạo, trắng và đỏ làm điểm nhấn, giữ nguyên bố cục đã chốt. Đây là yêu cầu tạo ảnh xem trước; bản ảnh/mã màu cụ thể chưa được nghiệm thu, chưa yêu cầu triển khai Flutter. Các mẫu màu trước giữ dưới dạng phương án tham khảo.

- **DA_CHOT** — Hướng giao diện kết hợp Gmail và Instagram: tổ chức hộp hội thoại/tìm kiếm/điều hướng và nét trình bày avatar/icon/khoảng trắng. Người dùng đã chốt bố cục desktop/mobile của ảnh `exec-0bca233c-3147-4aa0-b2c6-85e5738fc7da.png`; giữ nguyên vị trí/cấu trúc các khối khi tạo bản mới. Phạm vi vẫn chỉ nhắn tin và cập nhật trang cá nhân; chưa yêu cầu triển khai Flutter.
- **DA_CHOT** — Cần làm lại màu và icon của bố cục đã duyệt, theo phản hồi chúng còn mang cảm giác AI. **DE_XUAT** — Bản mới dùng trắng ngà/chữ than/xanh lam trầm và icon viền đồng nhất; màu/icon cụ thể chưa được người dùng duyệt.

- **DA_CHOT** — Ứng dụng chuyên nhắn tin; chỉ cập nhật trang cá nhân, không có đăng bài/bảng tin mạng xã hội. Tham chiếu cơ chế sử dụng Discord, không mở rộng phạm vi sang server, chat nhóm hoặc gọi thoại/video.
- **DA_CHOT** — Trang chủ có thao tác đổi ngôn ngữ, vào chat, đăng xuất, đổi tài khoản, tìm người để follow và xem người theo dõi mình. Có lối vào cập nhật trang cá nhân. Yêu cầu giao diện khác biệt và phù hợp thanh niên lẫn người trung niên.
- **DE_XUAT** — Bản ảnh mới dùng navy/cobalt/cam đào và bố cục trang chủ riêng; chưa được duyệt thiết kế hoặc yêu cầu triển khai Flutter. Không xác nhận thêm chính sách quyền chat/follow tại P01, provider auth hoặc các điểm mở còn lại.

### Chi tiết kỹ thuật đã ghi ở nhiệm vụ 03

- Hợp đồng HTTP v1, DTO TypeScript chia sẻ, UUID canonical, decimal string cho bigint, UTC ISO string, version/message identity tách snapshot; HTTP send là nguồn ack, Socket.IO delivery tùy quyền, sync trên durable feed với cursor opaque riêng account. Các lựa chọn này là thiết kế kỹ thuật, không xác nhận quyết định sản phẩm đang mở.
- P01–P11/O01–O08 giữ trạng thái; login provider/transport, username/trường hồ sơ, quyền tin chờ, trạng thái UI, thu hồi, ảnh/giới hạn/quota và retention đều cần xác nhận trước phần phụ thuộc.
- GAP được ghi trong API_CONTRACT.md/REALTIME_CONTRACT.md: schema version và feed/outbox ở 09–10, auth flow 05–06, hide per-message/xóa 19–21. Không triển khai runtime hoặc migration ở 03.

## Cho phép đồng bộ GitHub trong lượt này

**DA_CHOT — 01/01/2027:** người dùng yêu cầu đẩy hết dự án lên `https://github.com/ngdyyy06/Translated_App`. Cho phép stage/commit/push các thay đổi hiện tại, kể cả tài liệu nguồn/tiến độ trước đây giữ local; secrets, database, SDK/cache và artifacts local vẫn không đưa lên Git. Chỉ dẫn này áp dụng cho yêu cầu đồng bộ hiện tại, không tự chuyển thành quyền push các nhiệm vụ tương lai. Không force-push hoặc ghi đè lịch sử remote.
