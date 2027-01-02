# Sổ quyết định Translated App

Cập nhật: 02/01/2027 (Asia/Saigon). Nhiệm vụ ghi nhận hiện tại: 09; giữ nhật ký các nhiệm vụ trước bên dưới.

Tài liệu liên quan: [tiến độ](IMPLEMENTATION_STATUS.md), [môi trường](ENVIRONMENT.md).

Nguồn: `../KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md` phiên bản 1.0, quy tắc chung trong `../BO_PROMPT_CODEX_TRANSLATED_APP.md` và xác nhận người dùng ghi theo từng mốc. Phạm vi hiện tại là hoàn chỉnh 09 và đẩy kết quả 08–09 lên Git theo yêu cầu mới; không tự bắt đầu 10. Các quyền đồng bộ chỉ áp dụng lượt được giao.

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
| C20 | DA_CHOT | Hai thành viên giữ quyền đọc tin đã lưu sau block/decline/unfollow. Khi đang block, hồ sơ peer trong list/detail null; không xóa hoặc dịch lại lịch sử. Quyền tải ảnh chờ phần tương ứng. | Người dùng duyệt câu hỏi Prompt 09 |
| C21 | DA_CHOT | Tối đa 2.000 Unicode scalar/tin chữ, 30 tin mới trong cửa sổ trượt 60 giây/account; replay đúng không tính thêm. Đồng thời áp quota pending 1 tin/chiều của P01. | Người dùng duyệt câu hỏi Prompt 09 |

## Theo dõi đề xuất và các mục được xác nhận sau đó

| ID | Trạng thái | Đề xuất trong kế hoạch | Điểm còn phải chốt | Phụ thuộc |
|---|---|---|---|---|
| P01 | DA_CHOT | Follow hai chiều chat trực tiếp; một chiều/người lạ vào tin chờ; accept cấp quyền hai chiều và giữ sau unfollow. Mỗi bên khởi tạo tối đa 1 tin chữ trước accept, không ảnh; decline không cho gửi lại đến khi recipient chủ động mở lại hoặc mutual follow. | Người dùng xác nhận cả ba câu hỏi khi giao 08 ngày 01/01/2027. Block ẩn hai chiều, xóa follow hai chiều và hủy accepted grant; unblock không khôi phục. Không xóa lịch sử; quyền đọc đã chốt C20 ở 09, quyền tải ảnh chờ phần tương ứng. | 08 và policy dùng chung cho 09/10/17 |
| P02 | DE_XUAT | Google **hoặc** số điện thoại, có thể liên kết vào cùng tài khoản. | Xác nhận mỗi phương thức có thể đăng ký độc lập và có hỗ trợ liên kết trong bản đầu. Không suy ra bắt buộc có cả hai. | 03, 05–06, 13 |
| P03 | DA_CHOT | Username 3–30 ký tự ASCII `a-z`, số, dấu chấm/gạch dưới; không phân biệt hoa thường khi tra cứu; bản đầu chưa cho đổi. | Người dùng đồng ý cả ba quy tắc khi tiếp tục 07 ngày 01/01/2027. Raw hợp lệ lưu nguyên văn; uniqueness chuẩn hóa do PostgreSQL. | 07 và các bước dùng username |
| P04 | DA_CHOT | Hai lựa chọn ngôn ngữ giao diện và nhận tin độc lập, chỉ vi/en/ja; onboarding gửi rõ cả hai. | Người dùng đồng ý ngày 01/01/2027; thay đề xuất mặc định giống nhau. Mốc backend của tin vẫn theo C10. | 07, 13–14 |
| P05 | DA_CHOT | Tên hiển thị bắt buộc 1–80 Unicode scalar; tiểu sử tùy chọn tối đa 500; lưu nguyên văn hợp lệ, không lộ phone/identity. | Người dùng đồng ý ngày 01/01/2027 cho tên/tiểu sử. Phần avatar vẫn chưa duyệt upload/giới hạn ở 07, chờ phần ảnh riêng tư. | 07, 14; avatar còn phụ thuộc phần ảnh |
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

## Ghi nhận kỹ thuật nhiệm vụ 05

- Người dùng giao “làm hoàn chỉnh prompt 05”; chỉ triển khai Google verifier/session/guard, không bắt đầu 06 hoặc Flutter login 13. Quyền commit/push của lượt đồng bộ cũ không áp dụng lượt này.
- **P02/O01 giữ nguyên trạng thái:** đã hỏi việc đăng ký Google/phone độc lập và ưu tiên provider; chưa có xác nhận trong lượt hiện tại. `AUTH_ALLOW_REGISTRATION=false` mặc định, không tự tạo account mới khi chưa được duyệt. Test được bật provisioning riêng trên database giả lập riêng; không coi đó là policy production.
- **DE_XUAT:** ưu tiên đánh giá Firebase Google/OTP mobile/web, nhưng desktop phải spike browser/callback và điều kiện phát hành; chưa chọn Firebase/Auth0 cho production. Ma trận và nguồn chính thức ở [AUTH_PROVIDER.md](AUTH_PROVIDER.md). Không dùng SDK Windows beta làm nền phát hành.
- Lựa chọn kỹ thuật độc lập: `google-auth-library` xác minh Google ID token trực tiếp; `jose` quản lý access JWT; refresh opaque từ Node crypto, chỉ lưu SHA-256, history và rotation/replay trong transaction PostgreSQL. Các dependency exact và lockfile thật đã được cài. Google adapter không nhận token Firebase/Auth0, không quyết định provider OTP; cần adapter đúng provider nếu chốt phương án đó.
- HTTP JSON/Bearer, web chỉ RAM ở phạm vi backend hiện tại; chưa persisted web login hoặc secure storage client. Access 900 giây/refresh 30 ngày là mặc định kỹ thuật cấu hình được, không tự chốt retention/O04. Refresh đồng thời/replay thu hồi session; client phải single-flight và đăng nhập lại nếu mất response rotation.
- Fake dev/test có secret riêng và namespace identity riêng; production thiếu mode thật/key/client IDs hoặc dùng fake/disabled bị từ chối. Không OAuth project/billing/SMS/cloud thật; credentials/proof thật còn thiếu, không yêu cầu gửi vào prompt.
- Migration mới chỉ được chạy trên DB test do lệnh tạo; DB phát triển không áp migration/seed. Các đề xuất P01–P11 và quyết định O01–O08 không bị tự chuyển sang DA_CHOT.

## Phạm vi nhiệm vụ 06 được xác nhận

- **DA_CHOT — 01/01/2027:** người dùng giao tiếp Prompt 06 và chọn **“Chỉ hoàn thiện local/test ở bước này; chưa chọn provider thật”**. Đây là phạm vi nghiệm thu 06; không coi thiếu SMS/provider thật là lỗi của mốc local đã được chốt và không tự chọn provider/billing/vùng SMS thật.
- Có thể triển khai và kiểm thử local login phone, link Google/phone sau proof mới và bảo vệ phương thức cuối theo Prompt 06. Không tự coi phạm vi local này là xác nhận policy đăng ký/liên kết production của P02; `AUTH_ALLOW_REGISTRATION=false`, OTP disabled và quản lý identity tắt mặc định. P02/O01/O03 giữ trạng thái, không hỏi lại quyết định chỉ local/test đã được xác nhận.
- Cờ `AUTH_IDENTITY_MANAGEMENT_ENABLED=true` và OTP fake chỉ cho development/test ở giai đoạn này; production từ chối cả hai để không tự bật chức năng ngoài phạm vi. Không tích hợp Firebase/Auth0/SMS thật ở 06.
- Lựa chọn kỹ thuật: `libphonenumber-js@1.13.19` exact/lockfile để chuẩn hóa số quốc tế; provider development không SMS, mã fixture theo số chỉ ở môi trường test private. Challenge/attempt/cooldown/usage/proof use trong PostgreSQL; hạn mức/vùng trong test chỉ là fixture, không quota sản phẩm đã duyệt. Không tự xóa dữ liệu theo retention chưa chốt.
- Identity lock thống nhất giữa login/link/unlink; unique provider+subject, không merge account, unlink giữ ít nhất một phương thức trong transaction. Session service 05 được tách hàm cấp phiên trong transaction để dùng chung OTP, giữ cơ chế rotation/revoke hiện có. Không thay đổi username/follow/history hoặc bắt đầu Prompt 07.

## Quy tắc hồ sơ/ngôn ngữ được xác nhận cho 07

- **DA_CHOT — 01/01/2027:** người dùng trả lời **“Đồng ý cả ba, tiếp tục làm hoàn chỉnh prompt 07.”** Xác nhận P03: username 3–30 ASCII `a-z`, số, `.`/`_`, tra cứu không phân biệt hoa thường theo normalized column PostgreSQL và chưa cho đổi trong bản đầu. Xác nhận P04: ngôn ngữ giao diện và nhận tin độc lập, chỉ vi/en/ja; không tự mặc định theo nhau. Xác nhận phần tên/tiểu sử P05: tên bắt buộc 1–80 Unicode scalar, bio tùy chọn tối đa 500, giữ nguyên nội dung hợp lệ; avatar chờ phần ảnh riêng tư.
- Giữ đề xuất cũ ở kế hoạch nguồn dưới dạng lịch sử; bảng P03/P04/P05 ở sổ này phản ánh quyết định mới. Không chuyển P01/P02/P06–P11 hoặc các O sang DA_CHOT.
- Lựa chọn triển khai: validation API cho policy mới, không viết lại dữ liệu cũ hoặc thay normalization/unique constraint PostgreSQL đã kiểm chứng. Từ chối NUL/surrogate lẻ, không cắt/normalize/trim nội dung hợp lệ; đếm code points thay vì UTF-16 units, phù hợp PostgreSQL UTF8. Chưa thêm constraint giới hạn tên/bio vào SQL để tránh tự áp lại lên dữ liệu lịch sử.
- Onboarding/profile khóa account và kiểm tra phiên; settings khóa account SHARE rồi settings UPDATE, kiểm tra phiên lại sau mỗi điểm chờ. Cùng row settings SHARE của trigger send tạo mốc snapshot, không sửa tin cũ, không tạo job dịch/outbox. Durable sync event/settings realtime vẫn thuộc 10.

## Cho phép đồng bộ kết quả 05–07 lên GitHub

**DA_CHOT — 01/01/2027:** người dùng yêu cầu “đẩy lên git” sau nghiệm thu 07. Cho phép stage/commit/push các thay đổi hiện tại của 05–07 (mã, migration, lockfile, contracts, hướng dẫn, quyết định, tiến độ và báo cáo) lên repository đã cấu hình `ngdyyy06/Translated_App`, nhánh main. Secrets, database, SDK/cache/build local vẫn bị bỏ qua. Chỉ áp dụng lượt đồng bộ này; không tự cấp quyền push các nhiệm vụ tương lai, không force-push hoặc ghi đè lịch sử remote.

## Quy tắc P01 được xác nhận cho 08

- **DA_CHOT — 01/01/2027:** người dùng duyệt cả ba câu hỏi P01 trong lượt 08: mutual follow direct; một chiều/người lạ pending; recipient accept cho cả hai và giữ sau unfollow. Pending mỗi chiều tối đa 1 tin chữ, không ảnh; declined chỉ recipient mở lại hoặc khi mutual follow. Block ẩn discovery/ngăn follow/send/event cả hai, xóa follow hai chiều và hủy accepted grant; unblock không khôi phục. Không xóa history; quyền đọc/tải history chờ phần tương ứng.
- Khởi tạo request là API riêng của 08, chỉ metadata và conversation skeleton; không tự thực hiện send/history API 09. Hai chiều có thể có request riêng, không tự accept chéo chỉ vì client mở. Quota/version giữ qua replay/open/unblock; recipient accept hoặc mutual transition mới là consent để reset pending slot. `CONTACT_PENDING_TEXT_LIMIT=1` được kiểm tra config và DB, không tự nâng quota bằng env.
- Lựa chọn kỹ thuật: pair advisory lock PostgreSQL và users SHARE, recheck session sau wait; request state authority ở bảng mới contact_requests, không tin field member legacy. Thêm expectedRequestVersion để ngăn stale accept phục hồi quyền sau block; grant snapshot requestId/version phải được lưu ở 09–10 khi tạo authority message/event. Policy guard event pending từ chối epoch cũ; không tự thay version mới vào sự kiện cũ.
- Không thêm provider/dependency/Redis/queue. Các quyền cụ thể history/download, event visibility/revoke, chính sách retention và O/P khác ngoài P01 giữ nguyên; không auto commit/push 08 theo quyền Git riêng lượt trước.

## Quyết định và quyền Git cho Prompt 09

- **DA_CHOT:** người dùng duyệt giữ quyền đọc tin đã lưu sau block/decline/unfollow; peer profile null khi block, không xóa/dịch lại. C20 không tự cấp quyền tải ảnh.
- **DA_CHOT:** 2.000 Unicode scalar/tin chữ và 30 tin mới/60 giây/account; replay chính xác không tính thêm, pending 1 tin/chiều vẫn áp dụng (C21). Không chốt quota chi phí dịch/SMS/ảnh hoặc retention.
- **DA_CHOT — 02/01/2027:** người dùng yêu cầu “tiep tuc phan dang gio cua promt nay va day len git”. Cho phép hoàn chỉnh 09 và stage/commit/push thay đổi 08–09 đang có lên main/origin của dự án. Không force-push, không gửi secrets/.env/database/build và không cấp quyền tự push nhiệm vụ sau.
- Kỹ thuật: sender advisory lock và persisted message accepted_at cho rolling limit, PostgreSQL clock_timestamp sau chờ; immutable request epoch trong message/outbox. Không dependency/provider/queue mới, không tự thực hiện 10.
