# Tiến độ triển khai Translated App

Cập nhật: 02/01/2027 (Asia/Saigon). Nguồn: kế hoạch phiên bản 1.0 và bộ prompt cùng thư mục gốc.

Tài liệu liên quan: [môi trường](ENVIRONMENT.md), [sổ quyết định](DECISIONS.md), [kế hoạch](../KE_HOACH_PHAT_TRIEN_TRANSLATED_APP.md), [bộ prompt](../BO_PROMPT_CODEX_TRANSLATED_APP.md).

Nhiệm vụ được giao gần nhất: **09 — DONE_VERIFIED (backend local, PostgreSQL thật, auth fixture)**. Sáu route chat chữ/lịch sử, dedupe/rate/pending quota, snapshot và atomic job/outbox đã kiểm chứng: 20 nhóm PostgreSQL, 35 unit, 11 contract, auth 4 PASS + 1 Google thật SKIP, 2 HTTP e2e đạt. Kết quả 08–09 đã commit/push theo yêu cầu người dùng; bằng chứng remote ghi cuối tài liệu. 05 còn NEEDS_DECISION/BLOCKED_EXTERNAL cho provider/Google thật. Flutter demo chưa nối backend chat; 10 và các bước sau chưa bắt đầu.

## Yêu cầu riêng — Ảnh đề xuất trang chủ

- Trạng thái: **DONE_LOCAL** (ảnh xem trước). Người dùng chọn ảnh thiết kế để duyệt, chưa yêu cầu code Flutter.
- Dùng hướng dẫn `ui-ux-pro-max` và `imagegen`; tạo ảnh bằng công cụ image_gen tích hợp, gồm trang chủ danh sách chat trên desktop/mobile và khung chat minh họa trên desktop. Phong cách nền sáng, xanh teal, nội dung giả, có thao tác xem bản gốc.
- Ảnh xem trước được hiển thị trong hội thoại; file gốc: `C:/Users/ADMIN/.codex/generated_images/01a2cb65-c3a4-7e62-aa89-6d71f8e08191/exec-9e65dc20-5f82-489b-abdb-ddc5b6f006ae.png`. Chưa phải asset được ứng dụng sử dụng hoặc thiết kế đã duyệt.
- Kiểm tra: các lệnh Python tìm hướng thiết kế và UX đều exit 0; quan sát ảnh đầu ra có đủ hai kích thước, danh sách chat, điều hướng, bản dịch và nút xem bản gốc. Chưa kiểm chứng tương tác, accessibility, responsive hoặc build vì chỉ là ảnh. Không chạy test ứng dụng do không đổi mã nguồn.
- Không có phụ thuộc ngoài chặn việc bàn giao ảnh; chờ phản hồi thiết kế. Prompt 04 vẫn **TODO**; không thay đổi backend/database, không commit/push.

## Quy ước

### Cập nhật ảnh trang chủ theo phản hồi người dùng

- **DONE_LOCAL — thử màu theo ảnh người dùng, hướng mới nhất đen chủ đạo:** đã tạo các bản xem trước riêng (trắng gạo/mận/matcha; be/nâu/cobalt; đỏ rượu/kem; sage/kem), sau đó tạo bản đen chủ đạo, trắng/đỏ làm điểm nhấn theo điều chỉnh mới nhất. Tất cả giữ bố cục desktop/mobile đã duyệt, dùng image_gen chỉnh từ ảnh tham chiếu, không đổi mã ứng dụng. Lệnh tạo bản đen/trắng/đỏ đầu tiên bị người dùng ngắt, không coi là kết quả bàn giao; bản đen chủ đạo tạo lại thành công.
- Ảnh mới nhất: `C:/Users/ADMIN/.codex/generated_images/01a2cb65-c3a4-7e62-aa89-6d71f8e08191/exec-13db5eed-c392-4d75-ae84-7ee25f4b8056.png`. Các bản màu tham khảo trong cùng thư mục: `exec-bea9ffeb-0e5b-4d31-9ee4-ee49648553b5.png`, `exec-7b463119-0810-4a57-9d98-b06da57d215b.png`, `exec-6ce761a7-749e-4eb0-9505-c2970a27cf82.png`, `exec-df801001-1945-4b19-8229-71c479cd7df7.png`.
- Kiểm chứng: đã xem ảnh đầu ra, bản mới có nền đen trên desktop/mobile, chữ/icon trắng và các nút/badge nhấn đỏ, các khối chính và thao tác được giữ. Chỉ là ảnh đề xuất; chưa kiểm thử tương tác, contrast bằng mã, responsive hay build. Không chạy test ứng dụng vì không đổi code/database. Chờ phản hồi màu; Prompt 04 vẫn TODO, không commit/push.

- Cập nhật mới nhất: người dùng **đã chốt bố cục** bản Gmail × Instagram, chỉ yêu cầu đổi màu/icon. **DONE_LOCAL** ảnh chỉnh từ ảnh tham chiếu bằng image_gen: `C:/Users/ADMIN/.codex/generated_images/01a2cb65-c3a4-7e62-aa89-6d71f8e08191/exec-339dfe2b-ddb4-43bf-ab56-295c3ecff046.png`. Áp dụng `design-system`, `ui-ux-pro-max`, `imagegen`; tra icon hai lần exit 0 nhưng không có kết quả khớp, dùng nguyên tắc icon viền nhất quán thay vì coi là mẫu đã tìm thấy. Quan sát ảnh giữ bố cục chính desktop/mobile và các thao tác; bỏ điểm nhấn hồng/tím, đề xuất trắng ngà/chữ than/xanh lam trầm. Màu/icon chưa duyệt, độ chính xác vector/kích thước nét và accessibility chưa kiểm chứng qua ảnh. Không thay code/database, không chạy test ứng dụng. Prompt 04 vẫn TODO; chờ phản hồi bản màu/icon.

- Phản hồi mới nhất: kết hợp Gmail (tìm kiếm, sidebar, danh sách hội thoại) và Instagram (avatar, icon nét mảnh, khoảng trắng). **DONE_LOCAL** ảnh đề xuất mới bằng image_gen: `C:/Users/ADMIN/.codex/generated_images/01a2cb65-c3a4-7e62-aa89-6d71f8e08191/exec-0bca233c-3147-4aa0-b2c6-85e5738fc7da.png`. Đã xem ảnh desktop/mobile, các thao tác chính còn hiển thị; không có đăng bài/feed/story. Nền sáng và điểm nhấn hồng/tím là đề xuất hình ảnh, chưa duyệt triển khai. Không chạy test ứng dụng vì không đổi code; tương tác/accessibility chưa kiểm chứng. Prompt 04 vẫn TODO.

- **DONE_LOCAL** (ảnh đề xuất mới): trang chủ riêng cho ứng dụng nhắn tin, khác màn hình danh sách chat trước đó. Có đổi ngôn ngữ, vào trò chuyện, tìm người để follow, đang theo dõi/người theo dõi, cập nhật trang cá nhân, đổi tài khoản và đăng xuất. Người dùng yêu cầu hướng sử dụng tương tự Discord; không suy rộng sang server/chat nhóm hoặc bảng tin mạng xã hội.
- Tạo bằng image_gen tích hợp; ảnh mới: `C:/Users/ADMIN/.codex/generated_images/01a2cb65-c3a4-7e62-aa89-6d71f8e08191/exec-181bfe71-5ac8-413c-91c2-68a2955e40f1.png`. Nội dung giả; navy/cobalt/cam đào là đề xuất chưa được duyệt.
- Đã quan sát ảnh: desktop/mobile đều có các nút chính được yêu cầu; chữ rõ, không có luồng đăng bài. Chưa kiểm thử tương tác/accessibility/build vì chỉ là ảnh. Không chạy test ứng dụng, không thay mã hoặc database. Prompt 04 giữ **TODO**; bước tiếp theo là nhận phản hồi ảnh, chưa bắt đầu lập trình.

| Trạng thái | Ý nghĩa |
|---|---|
| TODO | Chưa thực hiện; có thể có phụ thuộc chưa đáp ứng. |
| IN_PROGRESS | Đang thực hiện đúng nhiệm vụ được giao. |
| DONE_LOCAL | Hoàn tất phần local đã nêu và kiểm tra liên quan; không đồng nghĩa đã tích hợp dịch vụ thật. |
| DONE_VERIFIED | Hoàn tất và có bằng chứng xác minh đúng phạm vi yêu cầu; phải ghi môi trường/provider/nền tảng. |
| BLOCKED_EXTERNAL | Phần cần thiết đang bị chặn bởi quyền, công cụ, credentials, thiết bị hoặc dịch vụ ngoài. |
| NEEDS_DECISION | Thiếu quyết định thực sự chặn phần đang làm. |

Trạng thái ban đầu của cả 26 nhiệm vụ là `TODO`. Ở lượt 00 chỉ nhiệm vụ 00 được cập nhật; lượt hiện tại bắt đầu 01 theo yêu cầu mới. Các blocker dự kiến được ghi riêng, không giả định nhiệm vụ tương lai đã bắt đầu. `DONE_LOCAL` của 00 chỉ nói về kiểm kê và tài liệu; không xác nhận backend/client/database/cloud hoạt động.

## Danh sách đầy đủ

| ID | Nhiệm vụ | Phụ thuộc chính | Trạng thái |
|---|---|---|---|
| 00 | Kiểm tra dự án và lập sổ quyết định | Không | DONE_LOCAL |
| 01 | Khung backend và môi trường local | 00 | DONE_VERIFIED |
| 02 | Database và migration | 01 | DONE_VERIFIED |
| 03 | Hợp đồng API và sự kiện | 02 | DONE_VERIFIED |
| 04 | Khung Flutter và bộ ngôn ngữ giao diện | 00, 03 | DONE_VERIFIED |
| 05 | Xác thực Google và phiên backend | 02, 03 | NEEDS_DECISION |
| 06 | OTP số điện thoại và liên kết tài khoản | 05 | DONE_VERIFIED (local/test) |
| 07 | Hồ sơ, username và ngôn ngữ backend | 05 | DONE_VERIFIED |
| 08 | Follow, chặn và tin nhắn chờ backend | 07 | DONE_VERIFIED |
| 09 | Chat chữ qua API và lịch sử | 08 | DONE_VERIFIED (backend local/DB test thật) |
| 10 | Chat thời gian thực, outbox và receipt | 09 | TODO |
| 11 | Worker dịch và hạn mức, dùng provider giả | 09, 10 | TODO |
| 12 | Google Translation NMT thật | 11 | TODO |
| 13 | Flutter: đăng nhập và tạo tài khoản | 04–07 | TODO |
| 14 | Flutter: hồ sơ, tìm kiếm và follow | 08, 13 | TODO |
| 15 | Flutter: màn hình chat chữ và bản dịch | 10–14 | TODO |
| 16 | Offline, lưu cục bộ và đồng bộ lại | 15 | TODO |
| 17 | Backend lưu và gửi ảnh riêng tư | 09 | TODO |
| 18 | Flutter gửi và xem ảnh | 15, 17 | TODO |
| 19 | Trả lời, xóa phía mình và thu hồi | 10, 15–18 | TODO |
| 20 | Thông báo nền | 13, 15, 18 | TODO |
| 21 | Báo cáo, xóa tài khoản và vận hành nội bộ | 08, 17, 19 | TODO |
| 22 | Kiểm thử tích hợp và khả năng phục hồi | 05–21 | TODO |
| 23 | Build và kiểm thử đa nền tảng | 22 | TODO |
| 24 | Triển khai staging/beta theo lời mời | 22, 23 + hạ tầng | TODO |
| 25 | Chuẩn bị bản phát hành công khai | 24 | TODO |

Bảng trên và phần mở đầu phản ánh trạng thái hiện tại. Các ghi nhận bên dưới về nhiệm vụ, công cụ và lượt tạo ảnh trước đây là lịch sử; không dùng chúng thay trạng thái hiện tại.

## Thiết lập quy tắc và đối chiếu skill

- Theo yêu cầu riêng sau nhiệm vụ 03: tạo `../AGENTS.md` từ quy tắc chung, quyết định đã chốt và chỉ dẫn mới; chuyển cẩm nang Word thành `../Cam_nang_Skill_Codex.md`, giữ 14 mục, 5 bảng, khối lệnh và liên kết. Không coi ví dụ trong cẩm nang là lệnh phải chạy.
- Đã kiểm tra 51/51 skill tại `C:\Users\ADMIN\.agents\skills`: SKILL.md, metadata tên/mô tả và Skills CLI nhận diện. Đủ 26/26 skill công khai trong cẩm nang; upstream MongoDB `--list` trả 9 skill, local đủ 9. Arc đủ 13 tài liệu đi kèm. CLI list global và MongoDB list đều exit 0; hash toàn bộ file skill trước/sau không đổi.
- Không cài bổ sung vì bộ công khai đã đủ. Riêng `write-clear-strict` còn `BLOCKED_EXTERNAL`: cẩm nang chỉ nhắc skill riêng, không có nguồn cài và chưa tìm thấy bản gốc local. Cần đường dẫn/kho nguồn để cài đúng bản; không tự tạo bản thay thế hoặc báo đã cài.
- Chi tiết đối chiếu: [kiểm kê skill](SKILL_INVENTORY.md). Đây là kiểm tra cài đặt/nhận diện, không phải kiểm thử toàn bộ script/MCP của từng skill. Không chạy kiểm thử ứng dụng vì không đổi mã ứng dụng.
- Không tạo `.claude`, giữ các thay đổi xóa Arc trong Git đã có từ trước. Không stage, commit hoặc push. Prompt 04 vẫn `TODO`; không bắt đầu nhiệm vụ 04–25.

## Nhiệm vụ 00 — Kiểm tra và ghi nhận

### Kết quả và file chính

- Đã đọc kế hoạch và bộ prompt, áp dụng quy tắc chung và nội dung AGENTS.md được người dùng cung cấp trong phiên; không thấy AGENTS.md vật lý trong dự án/chuỗi thư mục cha.
- Kiểm kê trước sửa: chỉ hai tài liệu đầu vào; chưa có mã nguồn, dependency hoặc Git repository.
- Tạo `docs/ENVIRONMENT.md`: phiên bản, đường dẫn, lệnh kiểm tra, kết quả và giới hạn quyền; phân biệt công cụ ngoài PATH với công cụ chưa tìm thấy.
- Tạo `docs/DECISIONS.md`: 19 mục đã chốt, 11 đề xuất, 8 mục chưa quyết định; giữ nguyên trạng thái các điểm mở. Chưa cần hỏi quyết định sản phẩm để bắt đầu nền tảng local 01.
- Tạo file tiến độ này với đủ nhiệm vụ 00–25; chỉ 00 là `DONE_LOCAL`.

### Lệnh và kiểm tra đã thực hiện

Danh sách lệnh công cụ và kết quả chi tiết nằm trong `ENVIRONMENT.md`.

| Kiểm tra | Kết quả | Bằng chứng/giới hạn |
|---|---|---|
| Đọc tài liệu và kiểm tra hướng dẫn | PASS | Nguồn gốc và phạm vi chỉ nhiệm vụ 00 được ghi rõ. |
| Git/Node/npm | PASS kiểm kê | Git 2.56.1.windows.2, Node v26.14.0, npm 11.21.3. Git repository chưa tồn tại (exit 128 đúng hiện trạng). |
| PostgreSQL CLI | PASS kiểm kê | psql/postgres 18.6 ngoài PATH. |
| PostgreSQL tại 127.0.0.1:5432 | NOT_READY | pg_isready exit 2, no response; chưa kiểm thử xác thực/database. Không chặn hoàn thành việc kiểm kê. |
| Docker, Flutter/Dart | UNAVAILABLE trong phạm vi tra cứu | Không tìm thấy lệnh/binaries tương ứng; không chạy doctor hoặc container. |
| Android SDK/Java | PASS một phần | ADB và Java version chạy được; thiếu command-line tools/biến SDK; chưa build Android. |
| Windows build tools | PASS một phần | Có Visual Studio/MSBuild; chưa tìm thấy workload C++, MSVC, CMake và Windows SDK dùng được. |
| CIM/service status | BLOCKED_EXTERNAL | Phiên không có quyền truy vấn; không nâng quyền, không sửa hệ thống. |
| Tài liệu đủ 26 nhiệm vụ, 01–25 đều TODO | PASS | Kiểm tra bằng Node.js đọc bảng và đối chiếu danh sách ID/tên/phụ thuộc với bộ prompt. |
| File mới UTF-8, liên kết Markdown cục bộ | PASS | Node.js đọc UTF-8 nghiêm ngặt và kiểm tra đích liên kết. |
| Hai tài liệu đầu vào không thay đổi | PASS | SHA-256 khớp cả hai giá trị gốc lưu trong ENVIRONMENT.md. |
| Giữ đúng phạm vi | PASS | Sau thay đổi chỉ thêm ba file docs; không tạo apps/package.json/pubspec.yaml/.git/.env/cloud config. |
| Build/test ứng dụng hoặc tích hợp cloud | NOT_RUN | Chưa có ứng dụng; ngoài phạm vi nhiệm vụ 00. |

`PASS` trong bảng này là kết quả kiểm tra kiểm kê/tài liệu, không phải pass nghiệm thu sản phẩm. Các công cụ thiếu và probe không phản hồi được ghi như kết quả thực tế, không che bằng mock.

### Phụ thuộc còn chặn các phần tiếp theo

| Phần | Hiện trạng | Việc cần giải quyết ở nhiệm vụ thích hợp |
|---|---|---|
| Kết nối DB ở 01 | PostgreSQL binary có sẵn nhưng endpoint mặc định không phản hồi; chưa có cấu hình DB dev được xác nhận. | Kiểm tra endpoint/database/tài khoản dev riêng; xác minh kết nối/UTF-8. Không ghi credentials vào tài liệu. |
| Docker local ở 01 nếu dùng | Chưa tìm được client/engine/Compose. | Xác minh hoặc chuẩn bị công cụ; có thể tiếp tục theo nhánh PostgreSQL native khi endpoint sẵn sàng. |
| Dependency backend 01 | Có Node/npm, chưa chọn phiên bản Nest/ORM, chưa thử registry. | Đối chiếu tài liệu chính thức và khóa phiên bản tương thích; báo riêng nếu bị hạn chế tải dependency. |
| Client từ 04 | Chưa tìm thấy Flutter/Dart. | Chuẩn bị Flutter/Dart và chạy doctor/kiểm tra nền tảng trước khi báo client chạy. |
| Android/Windows build | Thiếu hoặc chưa xác minh command-line tools, cấu hình SDK, toolchain C++/Windows SDK. | Hoàn thiện khi làm client/build; không chặn backend. |
| Auth/quyền chat/username/ảnh/thu hồi | Nhiều đề xuất chưa được duyệt. | Xem ID và thời điểm chốt trong DECISIONS.md; không tự biến đề xuất thành quy tắc. |
| Provider thật và staging | Chưa có bằng chứng cấu hình dịch vụ/ngân sách/quyền. | Chỉ kiểm chứng thật khi đủ điều kiện theo prompt tương ứng. |
| iOS/macOS và nền tảng khác | Chưa có môi trường/thiết bị được xác minh. | Ghi rõ chưa build, chuẩn bị và kiểm thử ở nhiệm vụ phù hợp. |

### Bước tiếp theo được phép khi có yêu cầu mới

Nhiệm vụ 01 có thể bắt đầu **phần khung backend và cấu hình local**. Chưa thể hứa nghiệm thu toàn bộ 01 do phần kết nối database còn thiếu điều kiện. Chưa thực hiện bất kỳ phần nào của 01 trong lượt này; không tự cài công cụ, tạo ứng dụng hoặc cấu hình cloud.

## Nhiệm vụ 01 — Khung backend và môi trường local

- Trạng thái cuối: **DONE_VERIFIED** (local). Các kết quả BLOCKED_EXTERNAL dưới đây là lịch sử; xem mục nghiệm thu cuối file cho bằng chứng hiện tại.
- File chính: package.json, apps/api/package.json, apps/api/tsconfig.json, apps/api/src, apps/api/test, scripts/local-postgres.mjs, .env.example, .gitignore, docs/LOCAL_DEVELOPMENT.md và reports/01_BACKEND_REPORT.md.
- NestJS 12.8.0 ESM, TypeORM 1.1.4 + pg 8.23.1; dependency trực tiếp khai báo exact. Node 26.14.0/npm 11.21.3; đã tra metadata/release chính thức. Chưa có lockfile vì npm install ENOTFOUND; không bịa kết quả resolver.
- Đã viết cấu hình fail-closed, CORS allowlist, lỗi an toàn, health/live/ready, DataSource và migration CLI tắt auto-sync/drop/auto-run. Chưa có auth/chat hoặc schema nghiệp vụ.
- npm test: **23/23 PASS**, exit 0; kiểm tra logic độc lập bằng Node. Không đồng nghĩa Nest/TypeORM đã chạy.
- PostgreSQL 18.6: tạo cluster riêng .local/postgres/data ở loopback 15432, chạy psql thật và kiểm tra UTF8 thành công. Mật khẩu ngẫu nhiên nằm trong file riêng được gitignore, không in ra báo cáo. Cluster/dữ liệu có sẵn trên máy giữ nguyên.
- Vòng đời start → check → stop trong cùng phiên: exit 0/0/0; .env cũ và dữ liệu được giữ nguyên, cluster riêng dừng sạch. Server không tồn tại xuyên phiên công cụ, nên không báo còn chạy nền sau bàn giao.
- npm run build: exit 1, tsc chưa có vì chưa cài được dependency. npm run test:e2e: exit 1, loader thiếu dist/application.js; chưa có kết quả HTTP thật.
- README sản phẩm được để cuối theo W03; hướng dẫn cài/chạy/build/test nằm trong LOCAL_DEVELOPMENT.md.
- Điều kiện tiếp tục: npm registry truy cập được → cài dependency/sinh lockfile → build → HTTP e2e và db:check/DB smoke qua TypeORM. Phải kiểm tra lại trước khi cho 01 hoàn tất hoặc chuyển 02.
- Chi tiết lệnh/kết quả và giới hạn: [báo cáo backend](../reports/01_BACKEND_REPORT.md), [hướng dẫn local](LOCAL_DEVELOPMENT.md).
- Commit/push 01: đã chuẩn bị 26 file mã/cấu hình mẫu/hướng dẫn chung, giữ local tài liệu nguồn và ghi nhận riêng. Lần create_file .gitignore qua GitHub connector trả **403 Resource not accessible by integration**. Chưa có commit SHA/push; cần quyền ghi của integration. Không thử vượt giới hạn bằng cách khác.
- Kiểm tra cuối thấy .git mới xuất hiện; Git local từ chối do dubious ownership. Giữ nguyên metadata này, không đổi safe.directory toàn máy; chưa xác minh branch/remote/lịch sử local hiện tại.

## Mẫu ghi nhận cho nhiệm vụ được giao sau này

Áp dụng W01–W03 trong DECISIONS.md: sau mỗi phần phải kiểm tra, cập nhật tiến độ, báo kết quả để người dùng tự push. Nếu không commit local được thì báo các thay đổi chưa commit. README để cuối, tập trung hoạt động và cách sử dụng app. Không tự chuyển nhiệm vụ.

Không tự push hoặc ghi remote qua GitHub connector. Giữ lỗi Git trước đây dưới dạng lịch sử; việc push không phải tiêu chí nghiệm thu chức năng.

## Đồng bộ GitHub sau nhiệm vụ 00

- Trạng thái đồng bộ tài liệu nguồn tại thời điểm 00: **BLOCKED_EXTERNAL**; nhiệm vụ 00 vẫn **DONE_LOCAL**. Bảng tiến độ đầu file phản ánh trạng thái hiện tại của 01–25.
- Repository đã xác minh: `ngdyyy06/Translated_App`, public, nhánh mặc định main, kết nối có quyền push. Lúc kiểm tra refs trước ghi, repository trống (API 409).
- Đã chuẩn bị năm file local: hai tài liệu nguồn ở thư mục gốc và ba tài liệu docs. Chưa làm README, chưa tạo ứng dụng.
- Kiểm tra trước đồng bộ: SHA-256 hai nguồn giữ nguyên; bảng 26 nhiệm vụ khớp ID/tên/phụ thuộc; chỉ 00 DONE_LOCAL; W01–W03 được ghi nhận; UTF-8 và liên kết cục bộ hợp lệ.
- Lần tạo commit đầu qua GitHub connector (`create_file` cho bản kế hoạch) bị cơ chế xét duyệt tự động từ chối: repository công khai, trong khi tài liệu có thông tin cá nhân/đường dẫn máy và chi tiết dự án; chỉ dẫn push hiện có chưa được xét duyệt là cho phép công khai toàn bộ tài liệu nguồn. Không có commit SHA thành công và chưa có file nào được đẩy trong lượt này.
- Không thử công cụ khác hoặc cách ghi gián tiếp để vượt từ chối. Cần người dùng xác nhận công khai toàn bộ năm file trên, hoặc chọn chỉ công khai code/tài liệu đã lược bỏ thông tin riêng. Các file local đã chuẩn bị được giữ nguyên để review.
- Sau khi phạm vi công khai được giải quyết, tiếp tục đồng bộ kết quả 00 và kiểm tra ref/nội dung remote. Yêu cầu mới đã cho phép thực hiện 01, không thay thế việc xác nhận công khai tài liệu nguồn.

- ID / trạng thái / ngày cập nhật.
- Phạm vi đã thực hiện và file chính.
- Lệnh đã chạy, exit code/kết quả và môi trường/provider sử dụng.
- Tiêu chí đạt/chưa đạt; phân biệt mock/local với dịch vụ thật.
- Phần chưa kiểm chứng, blocker và quyết định liên quan.
- Bước tiếp theo trong phạm vi người dùng đã giao.

## Nhật ký

| Ngày | Nhiệm vụ | Thay đổi |
|---|---|---|
| 31/12/2026 | 00 | TODO → IN_PROGRESS → DONE_LOCAL sau kiểm kê và kiểm tra tài liệu. Các nhiệm vụ 01–25 giữ TODO. |
| 31/12/2026 | Git/README | Ghi quy trình commit/push và README; đồng bộ GitHub BLOCKED_EXTERNAL do xét duyệt tự động từ chối công khai tài liệu nguồn. Chưa có commit remote. |

| 31/12/2026 | 01 | IN_PROGRESS → BLOCKED_EXTERNAL: code khung và 23 unit test đã có; PostgreSQL native SQL/UTF8 đạt; chờ dependency/lockfile/build/HTTP thật. Chưa làm 02. |
| 31/12/2026 | Git 01 | Công khai riêng mã nguồn/hướng dẫn chung bị GitHub API từ chối 403 cho integration; chưa có commit/push. Tài liệu nguồn vẫn local. |

## Sửa lỗi tiếp nhiệm vụ 01 — 31/12/2026

- Chẩn đoán gốc: Resolve-DnsName registry.npmjs.org/github.com đều Access is denied; npm ping ENOTFOUND. Không đổi DNS hoặc cấu hình hệ thống; thiếu tsc/dist là hệ quả cài dependency thất bại.
- Thêm scripts/toolchain.mjs và pre-hook cho build/start/e2e/db:check: báo thiếu dependency, lockfile và build trước khi gọi compiler/loader. Thêm npm run doctor.
- Sửa main.ts giữ tên trường cấu hình sai khi thông báo an toàn, không lộ giá trị.
- Thêm scripts/project-git.mjs: safe.directory đúng thư mục và chỉ phạm vi tiến trình. Git status đã chạy được: main, chưa có commit, chưa cấu hình origin. Không thay Git config toàn máy.
- Thử git add đúng tập mã/hướng dẫn: bị từ chối tạo .git/index.lock (Permission denied). Chưa stage/commit/push; GitHub integration 403 vẫn là blocker riêng.
- Thêm scripts/verify-local.mjs gom build/unit/DB/HTTP cùng phiên và dừng cluster trong finally; chỉ dùng database riêng đã xác minh từ .env. Pipeline hiện dừng trước build vì thiếu dependency.
- npm test: 28/28 PASS, exit 0. doctor/prebuild/pretest:e2e báo đúng thiếu 9 package và lockfile; không báo TypeScript/Nest đã chạy.
- Trạng thái 01 vẫn BLOCKED_EXTERNAL. Các nhiệm vụ 02–25 vẫn TODO; README vẫn để cuối. Chi tiết tại ../reports/01_BACKEND_REPORT.md.

Cập nhật kiểm tra Git cuối lượt sửa lỗi: local main/origin/main và GitHub refs/heads/main cùng commit nền c573c41956daccafd90966e2b1430ba7c853df38 (Initialize Translated App); origin đã cấu hình đúng. Metadata thay đổi trong lúc thực hiện; không phải commit do phiên này tạo. Giữ nguyên commit nền; các sửa lỗi mới chưa commit vì git add đã bị từ chối ghi .git/index.lock.

## Kiểm tra lại sau khi kết nối máy — 31/12/2026

- Quy trình W02 mới: người dùng tự push; không tự ghi remote.
- Đã kết nối lại workspace, Git local sạch tại commit 742aa9b trước lần cập nhật này.
- DNS registry.npmjs.org vẫn Access is denied; npm ping vẫn ENOTFOUND. Cache npm thông thường có một số phiên bản pg và @types/node nhưng thiếu NestJS/TypeORM; dự án vẫn không có node_modules và package-lock.json.
- npm test: 28/28 PASS. PostgreSQL native: start, truy vấn SQL/UTF8, check, stop trong cùng phiên đều thành công; giữ nguyên .env và dữ liệu.
- Đã yêu cầu người dùng chạy npm install --ignore-scripts trong terminal của họ. Chưa thể xác minh build/Nest HTTP/TypeORM cho đến khi cài thành công. Trạng thái 01 vẫn BLOCKED_EXTERNAL, không làm 02.

## Nghiệm thu Prompt 01 — 31/12/2026

- Người dùng đã chạy npm install --ignore-scripts thành công (139 package); package-lock.json thật đã được sinh. npm run doctor và npm ls --all đều exit 0.
- npm run build exit 0, không có lỗi TypeScript. Dấu hiệu lỗi tsconfig trong IDE lúc thiếu dependency không tái hiện ở trình biên dịch dự án.
- Lần verify:local đầu sau cài đặt: unit 28/28, TypeORM kết nối PostgreSQL UTF8 thành công; HTTP e2e 1/2 vì health.test.mjs tìm .env cao hơn thư mục gốc một cấp.
- Sửa apps/api/test/e2e/health.test.mjs từ ../../../../../.env thành ../../../../.env. Chạy lại verify:local exit 0; 28/28 unit và 2/2 e2e đạt, bao gồm readiness thật và liveness/CORS/lỗi/DB-down.
- Chạy entry point apps/api/dist/main.js với PostgreSQL riêng và cổng test loopback: /health, /health/live, /health/ready đều HTTP 200. Kiểm tra xong đã dừng API/cluster, dữ liệu và .env giữ nguyên.
- .env và .local không được theo dõi bởi Git; package-lock.json và bản sửa test/hướng dẫn cần người dùng commit/push. Không tự push.
- 01 chuyển DONE_VERIFIED (local); không khẳng định đã triển khai production/cloud. 02–25 vẫn TODO; README để cuối. Không còn blocker kỹ thuật trong phạm vi nghiệm thu 01.

## Nhiệm vụ 02 — Database và migration (31/12/2026)

- Trạng thái: IN_PROGRESS → DONE_VERIFIED. Migration apps/api/src/database/migrations/1798675200000-InitialChatSchema.ts tạo 17 bảng nghiệp vụ với PK/FK, CHECK, UNIQUE, chỉ mục, trigger sequence/snapshot/receipt. TypeORM SQL migration, PostgreSQL 18+ để chuẩn hóa Unicode. Không thêm dependency.
- File chính: migration, apps/api/test/database/seed.mjs, scripts/test-database.mjs, docs/DATA_MODEL.md, package.json (db:test).
- Npm run db:test: 13/13 PASS, exit 0 sau sửa kỳ vọng số bảng từ 16 thành 17 và bổ sung kiểm tra khóa/receipt. Migration chạy từ database rỗng, rerun không lặp, seed giả, tranh chấp, FK, rollback, down/up; PostgreSQL 18.6 UTF8/UTC thật.
- Npm run verify:local: PASS exit 0, build, 28/28 unit, 2/2 e2e, TypeORM/psql. Cluster riêng dừng sạch, database test ngẫu nhiên do lệnh tạo đã xóa; database phát triển và .env giữ nguyên. Không chạy schema/seed trên dữ liệu thật hoặc tự migrate database phát triển.
- Các quyết định sản phẩm còn mở giữ nguyên, không chọn nhà cung cấp, quota, chính sách xóa, giới hạn username/ảnh chính thức. Chi tiết ở DATA_MODEL.md. Chưa triển khai auth/API/chat/worker.
- Yêu cầu bàn giao mới: xuất schema.sql và ERD đầy đủ khi toàn dự án hoàn chỉnh; DATA_MODEL.md là sơ đồ nội bộ theo Prompt 02. Người dùng tự commit/push. 03–25 vẫn TODO.

## Tổ chức báo cáo (31/12/2026)

Các mốc đã chốt: [00 — kiểm kê](../reports/00_PROJECT_AUDIT.md), [01 — backend](../reports/01_BACKEND_REPORT.md), [02 — database](../reports/02_DATABASE_REPORT.md). Quy ước W05: báo cáo hoàn chỉnh vào reports/, không tạo bản báo cáo riêng cho thay đổi nhỏ hay tài liệu đang phát triển. Giữ tài liệu sống trong docs/. Đây chỉ là sắp xếp tài liệu; không thay đổi kết quả nghiệm thu, không bắt đầu 03.

## Nhiệm vụ 03 — Hợp đồng API và sự kiện (31/12/2026)

- IN_PROGRESS → DONE_VERIFIED (tài liệu và test hợp đồng local). docs/API_CONTRACT.md: 50 route thiết kế, quy ước UUID/decimal bigint UTC, quyền, lỗi, snapshot và DTO; docs/REALTIME_CONTRACT.md: 7 event, delivery/reconnect, invalidation, cursor và version. CORE/PROPOSAL/GAP phân biệt rõ.
- contracts/v1/types.ts, examples.ts, typechecks.ts, contract.test.mjs; 18 JSON fixture giả trong hai tài liệu, TypeScript và 5 kiểm tra kiểu âm, 11/11 contract test. Lệnh npm run test:contracts exit 0, không thêm dependency.
- Hồi quy npm run db:test 13/13 pass; npm run verify:local exit 0 build, 28/28 unit, 2/2 HTTP e2e; PostgreSQL 18.6 real test DB dọn riêng, .env/dữ liệu phát triển giữ nguyên.
- Kiểm tra ví dụ/DTO với bất biến schema 02; domain endpoint/Socket.IO chưa triển khai/chưa kiểm thử runtime. GAP message_version, durable feed/cursor scope account, outbox không ràng buộc conversation và payload/version phải xử lý ở 09–10. P01/P02/P03/P04/P05/P06/P07/P09 và các quyết định O vẫn chưa chốt, chỉ có hợp đồng điều kiện, không tự áp policy. 05–06 xác minh auth provider, 08 hỏi quyền liên hệ, 19–21 hide/retention/xóa.
- Báo cáo đã chốt: [03 — API/realtime](../reports/03_API_REALTIME_REPORT.md). Không tạo báo cáo nhỏ riêng; tài liệu hợp đồng vẫn là tài liệu sống trong docs/. Schema.sql/ERD cuối dự án. Người dùng tự commit/push. Không làm 04.

## Nhiệm vụ 04 — Khung Flutter và bộ ngôn ngữ (01/01/2027)

- Trạng thái **IN_PROGRESS → DONE_VERIFIED**, phạm vi local UI/demo và bản build web trên Chrome. Người dùng đã duyệt `docs/design/home-approved-dark.png`; cho phép tải công cụ thiếu vào ổ D. Không bắt đầu 05.
- File chính: `apps/client` (app/router/controller, core config/network/theme/widgets, home/chat/auth/people/profile/settings, ARB/generated, test và platform scaffold), `scripts/client-flutter.ps1`, `docs/CLIENT_DEVELOPMENT.md`, `reports/04_FLUTTER_FOUNDATION_REPORT.md`, ảnh screenshot trong `reports/assets/`.
- Flutter 3.50.4/Dart 3.14.4, framework ref `fd84ba6db81a704a5cc59ea539c3ecc244c930b3`; SDK `.local/toolchains/flutter`, cache `.local/pub-cache` trên D. `pub get` exit 0 sinh lockfile, không đổi PATH/máy. SDK zip endpoint thử không tải được; clone official stable và bootstrap SDK đã thành công.
- `gen-l10n` exit 0; format cuối 23 file, 0 thay đổi, exit 0; analyze cuối không issue, exit 0; test cuối **14/14 PASS**, exit 0; build web debug, tài nguyên engine local, exit 0. Các lần lỗi import/material/layout trước đó đã sửa và chạy lại.
- Playwright CLI mở bản build local trong Chrome: chụp 1440×1000 và 390×1100, chuyển vi/en/ja giữ nội dung tin, mở messages/chat/xem bản gốc, draft, xác nhận logout, Back guard về login, onboarding demo về home. Console bản build 0 errors/0 warnings. Lần tìm text Nhật bằng DOM text timeout vì Flutter gộp nó vào semantic group; đổi locator theo snapshot xác nhận nội dung đã hiển thị, không sửa app để che lỗi.
- `flutter test --platform chrome` **BLOCKED_EXTERNAL** tại runner: diagnostic `Iframe JS Execution Stalled`; không có kết quả pass. Dừng đúng runner/tiến trình con. Không xác định chắc lỗi SDK; runtime bản build Chrome kiểm tra độc lập vẫn đạt.
- Android thiếu cmdline-tools và license status chưa rõ; Windows thiếu MSVC/CMake/Windows SDK; iOS/macOS/Linux chưa build. Scaffold không được tính là hỗ trợ native. Không cài workload toàn máy hoặc chấp nhận license thay người dùng.
- Login Google/phone, follow, gửi tin/ảnh và dịch thật chưa tích hợp. Chỉ profile/search/draft/locale/theme trong RAM của demo; production không dùng repo giả. Thu hồi phiên thật, dọn DOM/browser cache, cách ly tài khoản và offline chưa nghiệm thu; font CJK web có thể tải fallback CDN. Không dùng dữ liệu thật.
- Không sửa backend/schema, không chạy migration/seed/database hoặc provider trả phí. Không chạy lại backend suite vì không đổi backend. `git diff --check` đạt; chỉ thêm ignore Playwright artifact vào `.gitignore`; không stage/commit/push. Báo cáo đầy đủ ở `reports/04_FLUTTER_FOUNDATION_REPORT.md`.
- Bước tiếp theo chỉ khi được giao: 05 (provider/auth/session). Các điểm mở về provider/quota/chính sách chưa tự chốt.

## Sửa tiếp 04 — Enter gửi, Shift+Enter xuống dòng (01/01/2027)

- **DONE_VERIFIED — local UI/demo + Chrome bản build**. File chính: `apps/client/lib/features/chat/chat_pages.dart`, `apps/client/test/chat_keyboard_test.dart`, `docs/CLIENT_DEVELOPMENT.md`, quyết định phím trong `docs/DECISIONS.md`.
- Enter/Enter số dùng cùng handler với nút gửi và action Send của bàn phím mềm; Shift+Enter chèn đúng một newline tại con trỏ/thay vùng chọn. Không kích hoạt gửi khi IME đang ghép chữ, không gửi lặp do key-repeat hoặc bản nháp chỉ có khoảng trắng. Giữ draft khi backend chưa nhận bền vững; app hiện chỉ báo chưa tích hợp như trước.
- TDD: test mới chạy trước sửa có 4 lỗi đúng hành vi còn thiếu; sau sửa 7/7 test phím đạt. Hồi quy đầy đủ **21/21 PASS**, analyze không issue, format 2 file 0 thay đổi, build web debug exit 0. Không chạy lại Chrome test runner đang có blocker; dùng Playwright CLI với bản build riêng.
- Chrome/Playwright trên `/#/chat/emma`: Shift+Enter tạo chính xác một newline, Enter hiện phản hồi của handler gửi và không sửa/mất draft; console 0 errors/warnings. Lần locator toast đầu bị strict mode vì có cả toast và aria-live announcement; đổi locator rồi chạy lại đạt, không sửa app để che lỗi.
- Cập nhật artifact đang phục vụ loopback 8765, không tự tải lại tab của người dùng. Native/IME trên thiết bị thật chưa kiểm chứng; IME ở đây được widget test kiểm tra trạng thái composing. Không đổi backend/database, không provider thật, không commit/push và không bắt đầu 05. Không tạo báo cáo riêng cho sửa nhỏ.

## Đồng bộ GitHub theo yêu cầu mới (01/01/2027)

- **DONE_VERIFIED**: người dùng chỉ định `https://github.com/ngdyyy06/Translated_App` và yêu cầu đẩy hết. Cho phép commit/push lần này, gồm mã, lockfile, platform scaffold, ảnh thiết kế/screenshot, báo cáo, kế hoạch và các tài liệu tiến độ trước đây giữ local. Không mở rộng sang tự push các nhiệm vụ tương lai.
- Kiểm tra trước commit: main/origin/main ban đầu cùng `d9d78d3`, fetch đạt; chạy lại Flutter suite **21/21 PASS**. Quét mẫu credentials trong các file dự kiến công khai không thấy khớp mới; các khớp có sẵn nằm trong example/test/template. `.env`, `.local` SDK/cache, node_modules, build, `.dart_tool`, Playwright artifacts tiếp tục bị bỏ qua; không công khai credentials/database local.
- Commit mã/tài liệu: `cbd8f47` — `feat(client): add Flutter messaging preview and keyboard shortcuts`, 171 file thay đổi. Hai tài liệu nguồn giữ nguyên nội dung, kể cả CRLF/dòng trống cuối file. Kiểm tra whitespace staged dùng cấu hình riêng tiến trình nhận diện CRLF, không bắt lỗi dòng trống cuối file; không đổi Git config toàn máy hoặc sửa nội dung nguồn chỉ để qua cảnh báo.
- Push HTTPS mặc định thiếu credential helper; retry bằng Git Credential Manager 3.1.0 với cấu hình chỉ trong lệnh, dùng credential đã lưu, thành công `d9d78d3..cbd8f47 main -> main`. Không đọc/in token, không yêu cầu người dùng gửi secret, không force-push.
- Bản ghi đồng bộ này được commit/push riêng sau commit mã; không thay đổi tính năng hoặc bắt đầu 05. Kết quả cuối xác minh bằng SHA remote và trạng thái Git khi bàn giao.

## Nhiệm vụ 05 — Google verifier và phiên backend (01/01/2027)

- **Phạm vi hiện tại:** IN_PROGRESS → **NEEDS_DECISION** cho provider tổng thể/P02; phần độc lập **DONE_VERIFIED local**. Đã hỏi xác nhận đăng ký Google/phone độc lập và ưu tiên provider; chưa nhận trả lời. Không tự chuyển P02/O01 thành DA_CHOT. Google smoke thật **BLOCKED_EXTERNAL** vì thiếu OAuth project/client IDs và proof thật được cấp theo phạm vi sử dụng. Không nghiệm thu toàn bộ 05 hoặc tạo báo cáo mốc hoàn chỉnh khi phần này chưa chốt.
- File chính: `apps/api/src/auth/*` (Google SDK verifier, session service, HTTP guard/controller/envelope, socket gateway/guard/adapter), `src/config/auth.ts`, migration `1798761600000-SessionRefreshHistory.ts`; `apps/api/test/database/auth.mjs`, `test/auth/google-verifier.test.mjs`, `test/unit/auth-config.test.mjs`; `contracts/v1/types.ts`; [AUTH_PROVIDER.md](AUTH_PROVIDER.md), API/REALTIME_CONTRACT, DATA_MODEL, LOCAL_DEVELOPMENT, DECISIONS và [kế hoạch 05](superpowers/plans/2027-01-01-auth-sessions.md).
- Google adapter trực tiếp dùng `google-auth-library.verifyIdToken`, chỉ ánh xạ `google + sub` đã xác minh; không dùng email/userId client, không tự gộp hoặc sao chép hồ sơ. Fake riêng dev/test có chữ ký và namespace `development:google`. Mặc định auth disabled/registration false; production phải có Google thật, signing secret và client IDs; fake/disabled/thiếu config đều bị từ chối. Adapter này chưa phải Firebase/Auth0 integration.
- Phiên lưu PostgreSQL: access JWT bằng `jose`, refresh opaque chỉ lưu hash; lịch sử hash đã dùng và rotation nguyên tử, replay commit revoke trước khi trả 401; đăng nhập cùng identity đồng thời cùng account. Các route exchange/refresh/logout/list/revoke có envelope và kiểm tra quyền. HTTP/socket kiểm tra session/account thật trong DB, socket đang mở bị ngắt khi hết hạn/thu hồi; CORS cho websocket/polling, không room client. Web transport JSON/Bearer chỉ RAM; persisted client auth/secure storage chưa triển khai ở 05.
- Dependencies đã cài exact, lockfile thật: `google-auth-library@11.4.1`, `jose@6.3.1`, NestJS websocket/platform-socket.io `12.8.0`, `socket.io@4.8.4`; `socket.io-client@4.8.4` test-only. Giữ TypeORM/PostgreSQL. Bật TypeScript `rewriteRelativeImportExtensions` để unit chạy source `.ts` và build ESM vẫn phát `.js`. Npm cài có cảnh báo deprecated transitive `node-domexception`; không có lỗi cài/build.
- **Lệnh/kết quả cuối:** `npm run db:test` exit 0, **14/14 nhóm** (18 bảng/hai migration, rollback cả hai/up lại, HTTP/socket thật trên DB test, identity race/email không gộp, refresh race/replay/revoke, storage rollback, expiry/account disabled, polling CORS, phiên đọc từ app instance khác, registration-off). `npm run test:auth` exit 0, **1 PASS + 1 SKIP**: SDK Google thật kiểm chữ ký/issuer/audience/expiry với certificate local, không gọi provider; smoke thật opt-in skip. `npm run verify:local` exit 0: build, **31/31 unit**, PostgreSQL/TypeORM UTF8 và **2/2 HTTP e2e**. `npm run test:contracts` exit 0 **11/11**; `npm ls --all` exit 0 (peer optional không dùng vẫn optional); `git diff --check` exit 0.
- TDD/chẩn đoán: config test mới fail trước khi có validation; auth HTTP test ban đầu fail khi route chưa có. Test phân quyền bắt lỗi đọc cấu trúc kết quả `UPDATE ... RETURNING` của TypeORM (đã sửa để revoke ngoài account trả 404). Test polling bắt thiếu CORS vì HTTP CORS không tự áp Socket.IO (đã thêm adapter). Có lần fixture secret không đúng hex và trùng tên biến trong test, đã sửa test và chạy lại. Không che lỗi bằng mock PostgreSQL hoặc gọi Google thật.
- **Dữ liệu/môi trường:** PostgreSQL 18.6 trên binary có sẵn ở D, `POSTGRES_BIN` chỉ trong tiến trình. Chỉ tạo/migrate/seed/drop database test ngẫu nhiên; cluster do lượt test bật đã dừng sạch. Không migrate/seed database phát triển, không sửa `.env`, không tài khoản cloud/billing/SMS/dịch/ảnh tính phí. Git đầu lượt sạch; thay đổi mới chưa stage/commit/push. Không đổi Flutter nên không chạy lại Flutter suite.
- **Còn thiếu:** xác nhận P02/O01, provider adapter nếu chọn Firebase/Auth0, cấu hình Google thật và smoke/login/callback; auth sáu nền tảng chưa được kiểm chứng. Windows SDK beta không được tính sẵn sàng phát hành; iOS/macOS thiếu Mac/Xcode. Chính sách quota/SMS/retention và các P/O khác giữ trạng thái. Business socket chat/outbound quyền sẽ thuộc 10, không coi kiểm tra định kỳ phiên là thay kiểm tra quyền trước phát nội dung.
- **Tiếp theo trong đúng 05:** nhận quyết định còn chặn, bổ sung adapter đúng provider được chốt nếu cần và kiểm chứng thật khi được cấp cấu hình qua môi trường riêng; không yêu cầu gửi secrets vào prompt. Chưa làm 06/07/10/13; chưa tạo báo cáo 05 hoàn chỉnh, README/schema.sql/ERD cuối không thay đổi.

## Nhiệm vụ 06 — OTP và liên kết identity (01/01/2027)

- **IN_PROGRESS → DONE_VERIFIED — chỉ local/test.** Người dùng xác nhận “Chỉ hoàn thiện local/test ở bước này; chưa chọn provider thật”. Provider/SMS thật được để ngoài tiêu chí nghiệm thu lần này; không đổi O01/O03 hoặc tự mở đăng ký production. Nền session local của 05 đủ để kiểm thử 06; 05 tổng thể vẫn NEEDS_DECISION/BLOCKED_EXTERNAL như ghi riêng, không đánh đồng với 06 local.
- File chính: `apps/api/src/auth/otp.controller.ts`, `otp.service.ts`, `otp-provider.ts`, `phone.ts`, `identity.service.ts`, `identity-lock.ts`, `auth-domain.error.ts`, `request-validation.ts`; cấu hình `config/otp.ts`/`auth.ts`; migration `1798765200000-OtpAndIdentityProofs.ts`; `test/database/otp.mjs`, `test/auth/otp-config.test.mjs`/`phone.test.mjs`; DTO/typechecks và docs API/DATA_MODEL/AUTH_PROVIDER/LOCAL_DEVELOPMENT/DECISIONS. Báo cáo: [06_OTP_IDENTITIES_REPORT.md](../reports/06_OTP_IDENTITIES_REPORT.md), hướng dẫn: [OTP_AND_IDENTITIES.md](OTP_AND_IDENTITIES.md).
- OTP development không SMS, chỉ số/mã test cấu hình private, không trả/log code hoặc provider reference. Số chuẩn hóa quốc tế bằng `libphonenumber-js@1.13.19` exact, không đoán country. Challenge/expiry/attempt/cooldown và usage phone/device/IP/global ngày UTC lưu bền vững PostgreSQL; reservation trước provider call, giữ budget khi gửi lỗi/không rõ. Sai OTP commit attempt; OTP hợp lệ consume và cấp phiên/link cùng transaction, lỗi storage rollback. Same identity đăng nhập lại cùng account, không merge theo email/phone.
- Link Google dùng proof mới iat ≤300 giây và hash proof link dùng một lần; link phone ràng buộc purpose/user/session; identity account khác trả `IDENTITY_CONFLICT`. Unlink khóa identity/account và giữ phương thức cuối, cả khi concurrent, lỗi `LAST_IDENTITY`. Không mất username/follow/history; không tự thu hồi mọi session khi unlink. Session issue của 05 được tách để dùng chung transaction, lock identity nhất quán login/link/unlink.
- Default `AUTH_OTP_MODE=disabled`, `AUTH_IDENTITY_MANAGEMENT_ENABLED=false`, registration vẫn false. Production từ chối OTP fake hoặc bật cờ quản lý identity local; không fake fallback. Tất cả limit/region/test numbers phải cấu hình tường minh khi bật fake; fixture test không thành quota/vùng SMS production. Không thư viện ngoài stack trừ thư viện chuẩn hóa số trên; giữ TypeORM/PostgreSQL, không queue/Redis.
- **Lệnh/kết quả cuối:** `npm run db:test` exit 0 **15/15 nhóm**: ba migration/21 bảng, rollback cả ba/up lại, hồi quy auth/socket và OTP/identity/counter concurrency, storage rollback, app instance khác, scope/purpose/session/device, log/response private, bảo toàn profile/follow/chat. `npm run test:auth` exit 0 **4 PASS + 1 SKIP** (Google thật opt-in chưa chạy). `npm test` exit 0 **31/31**; `npm run test:contracts` exit 0 **11/11**, thêm hai negative typecheck OTP/field server-owned. `npm run verify:local` exit 0: build, 31 unit, UTF8/TypeORM và **2/2 HTTP e2e**. `npm ls --depth=0` và `git diff --check` exit 0.
- TDD: config/test identity opt-in fail trước thay đổi, HTTP test fail trước route identity/OTP. Test đăng ký bị tắt bắt lỗi OTP đúng bị rollback consume do throw trong transaction; sửa trả outcome và commit consume trước 401, chạy lại đạt. Không mock PostgreSQL hoặc gọi provider thật để che lỗi. Logger của test app được thu và kiểm tra không chứa OTP/token/phone/key; chưa có logging provider SMS thật để nghiệm thu.
- Môi trường PostgreSQL 18.6 UTF8/UTC, Node 26.14.0, TypeORM 1.1.4; chỉ database test ngẫu nhiên do script tạo bị migrate/seed/xóa, cluster được dừng sạch. Không sửa `.env`, database phát triển, cấu hình máy hoặc thay đổi 05 ngoài phần trực tiếp phục vụ 06. Giữ toàn bộ thay đổi 05 chưa commit đầu lượt. Không stage/commit/push, không SDK client mới hoặc Flutter test vì không đổi client.
- **Giới hạn còn lại:** không provider/SMS thật, monetary budget/consent/reCAPTCHA/APNs/callback/secure storage hoặc UI Flutter; không chứng minh login thực tế trên các nền tảng. Chưa retention/xóa challenge/proof/usage; chưa recovery network provider thật, fixture fixed code tuyệt đối không dùng production. Các phần này không thuộc scope local/test đã chốt.
- **Bàn giao:** xem báo cáo 06 và hướng dẫn local. Dừng sau 06; 07 và các nhiệm vụ sau giữ TODO. Khi người dùng giao tích hợp thật sau này mới chọn provider/cấu hình/ngân sách và kiểm chứng phần còn thiếu, không hỏi lại việc 06 chỉ local/test.

## Nhiệm vụ 07 — Giai đoạn nền trước xác nhận policy

- **IN_PROGRESS → NEEDS_DECISION**: người dùng yêu cầu hoàn chỉnh 07. Đã hỏi P03 (username ASCII 3–30, chưa cho đổi hoặc Unicode/quyền đổi), P05 (display name 1–80 và bio tối đa 500 Unicode scalar), P04 (hai lựa chọn ngôn ngữ độc lập hoặc mặc định giống nhau). Chưa nhận xác nhận; không tự chuyển đề xuất thành DA_CHOT hoặc hardcode policy. Việc chờ là từ Prompt 07/AGENTS, không phải yêu cầu duyệt kế hoạch của skill.
- Phần độc lập đã triển khai và **DONE_VERIFIED local**: `apps/api/src/accounts/account.controller.ts`, `account.service.ts`, `account-domain.error.ts`, `settings-validation.ts`; đăng ký trong AppModule, filter mã lỗi xác định, DTO `OwnProfile`/`Me`, test `apps/api/test/database/account.mjs` và tích hợp `scripts/test-database.mjs`. Hướng dẫn [ACCOUNT_BACKEND.md](ACCOUNT_BACKEND.md), [kế hoạch](superpowers/plans/2027-01-01-accounts-profiles-settings.md), hợp đồng API đã phản ánh đúng phần runtime.
- GET me đọc profile/settings cùng SQL snapshot, projection không phone/identity/hash/token/normalized username/object key; username/settings nullable trước onboarding. GET settings thiếu onboarding trả 403. PUT hai ngôn ngữ vi/en/ja, expectedSettingsVersion decimal int64 string; stale conflict, no-op không tăng version/timestamp, kiểm tra trần bigint và cập nhật cấp account trong transaction. Không nhận target userId từ client.
- Lock mutation settings: account `FOR SHARE`, kiểm tra lại phiên sau chờ, settings `FOR UPDATE`. Trigger send hiện tại dùng settings `FOR SHARE`; test thật xác nhận send giữ khóa trước thì API settings chờ, tin cũ không đổi và tin mới sau commit có snapshot mới. Hồi quy schema có chiều settings giữ khóa trước send. Không tạo job dịch/outbox hoặc gọi provider trong account service; Unicode/NFD/emoji đọc nguyên văn. Public profile/search API vẫn thuộc 08, chưa triển khai.
- Lệnh/kết quả: `npm run db:test` exit 0, **16/16 nhóm**, gồm account HTTP/phiên thu hồi trong lúc chờ lock/int64 max/concurrent version/privacy và snapshot. Test HTTP mới fail trước route/guard; sau triển khai đạt. `npm test` **31/31**, `npm run test:contracts` **11/11**, `npm run test:auth` **4 PASS + 1 Google smoke thật SKIP**, `npm run verify:local` build/31 unit/UTF8/TypeORM/**2 HTTP e2e** đạt, exit 0. `git diff --check` exit 0. Không có thất bại kiểm chứng còn mở trong phần độc lập.
- Không thêm dependency/migration, không sửa `.env` hoặc migrate/seed DB phát triển; DB test do lệnh tạo được xóa, cluster do test bật dừng sạch. Giữ thay đổi 05–06 chưa commit đầu lượt, không stage/commit/push. Không Flutter/provider thật hoặc chi phí dịch vụ.
- Còn thiếu để hoàn chỉnh 07: xác nhận policy, triển khai onboarding/PATCH profile và username uniqueness ở API theo policy đó; test Unicode/bounds/atomic onboarding/concurrent username/profile authorization, rồi cập nhật nghiệm thu. Chưa tạo báo cáo 07 vì phạm vi còn thiếu; chưa bắt đầu 08.

## Hoàn chỉnh 07 sau xác nhận P03/P04/P05 — 01/01/2027

- **NEEDS_DECISION → IN_PROGRESS → DONE_VERIFIED (backend local/PostgreSQL thật, auth fixture).** Người dùng xác nhận “Đồng ý cả ba, tiếp tục làm hoàn chỉnh prompt 07.” Đã cập nhật quyết định: username 3–30 ASCII a-z/số/._, chưa đổi; tên bắt buộc 1–80 Unicode scalar, bio tùy chọn tối đa 500; hai ngôn ngữ độc lập vi/en/ja. Avatar và các P/O ngoài phần được duyệt không tự chốt. Các đoạn chờ ở mục trước là lịch sử của lượt đầu 07, không còn blocker của 07.
- Năm route runtime: GET `/v1/me`, POST `/v1/me/onboarding`, PATCH `/v1/me/profile`, GET/PUT `/v1/me/settings`. Onboarding khóa account, ghi username/tên/settings cùng transaction; bắt đúng unique constraint PostgreSQL thành `USERNAME_TAKEN`, trạng thái đã/partial onboarding thành `INVALID_STATE`, không ghi đè. Patch chỉ displayName/bio, giữ field vắng mặt và username bất biến; concurrent patch khác field giữ cả hai. Profile/DTO không lộ phone/identity/private object key; raw Unicode/emoji/NFD/whitespace hợp lệ được giữ, từ chối NUL/surrogate lẻ, không normalize/cắt/dịch.
- File chính: `apps/api/src/accounts/account.service.ts`, `account.controller.ts`, `profile-validation.ts`, `settings-validation.ts`, `account-domain.error.ts`; AppModule/filter, `contracts/v1/types.ts`/`typechecks.ts`; `test/database/account.mjs`/`profile.mjs`, `scripts/test-database.mjs`; docs API/ACCOUNT_BACKEND/DECISIONS/LOCAL_DEVELOPMENT/DATA_MODEL và [báo cáo 07](../reports/07_ACCOUNT_PROFILE_SETTINGS_REPORT.md).
- Settings transaction vẫn dùng account SHARE → settings UPDATE, kiểm tra phiên sau **cả hai** điểm chờ. Rà soát bằng systematic-debugging và regression test bắt được lỗi revoke trong lúc chờ settings: trước sửa request còn ghi được; đã thêm recheck sau settings lock, test trở lại 401/version giữ nguyên. Snapshot send SHARE cùng row bảo đảm thứ tự; tin/bản dịch cũ và tổng job/outbox không đổi.
- **Kiểm chứng cuối:** `npm run db:test` exit 0 **17/17 nhóm**, ba migration/21 bảng cùng hồi quy 05–06, username race hai account/cùng account, atomic onboarding/storage failure, UTF8/Unicode boundary, patch concurrency/privacy/ownership, stale/no-op/int64 settings, revoke ở hai điểm chờ và snapshot gửi tin. `npm test` **31/31** exit 0; `npm run test:contracts` **11/11** + hai negative typecheck mới (username immutable, actor server-owned), exit 0. `npm run test:auth` **4 PASS + 1 Google smoke thật SKIP**, exit 0. `npm run verify:local` exit 0, build/31 unit/TypeORM UTF8/**2 HTTP e2e**. `npm ls --depth=0` và `git diff --check` exit 0.
- Không dependency/migration mới ở 07; dùng generated normalization/unique constraint có sẵn, không rewrite dữ liệu cũ. Chỉ tạo/migrate/seed/drop DB test riêng; cluster được dừng sạch. `.env`/DB phát triển và thay đổi 05–06 đã có được giữ nguyên; không stage/commit/push, không Flutter/provider thật/chi phí cloud.
- **Giới hạn ngoài phạm vi 07:** public user/search/follow/block API ở 08, avatar ảnh riêng tư, Flutter onboarding/settings và business settings realtime/sync ở bước sau. Google/SMS/callback thật ở 05–06 chưa được nâng trạng thái; không xác nhận app production hoặc native auth. Không xuất schema.sql/ERD cuối dự án.
- Bàn giao đầy đủ mốc 07 tại reports; không còn policy chặn 07. Dừng sau 07; 08 và các bước tiếp vẫn TODO, chỉ thực hiện khi được giao.

## Đồng bộ GitHub kết quả 05–07 theo yêu cầu người dùng

- **DONE_VERIFIED — 01/01/2027:** người dùng yêu cầu “đẩy lên git”. Đã stage/commit/push mã, migration, lockfile, contracts và tài liệu/báo cáo 05–07, đúng quyền riêng cho lượt này; không tự cấp quyền push cho nhiệm vụ sau hoặc bắt đầu 08.
- Commit mã/tài liệu: `207548fb1472a8806504a6d1c47491a4ad181183` — `feat(api): add auth sessions, OTP fixtures and account profiles`, 59 file, 2884 insertions/30 deletions. Push `ed47ea0..207548f main -> main` thành công; `git ls-remote origin refs/heads/main` khớp SHA local, working tree sạch sau push mã.
- Trước commit: fetch xác nhận main/origin/main đồng bộ, quét 59 file thay đổi không có mẫu credential thật; `.env`, `.local` database/SDK/cache, node_modules/build tiếp tục bị bỏ qua. Regex đầu kiểm tra secret trống trong `.env.example` bắt nhầm qua newline; đã kiểm tra lại bằng mẫu giới hạn trên cùng dòng và không có khớp, không sửa/đọc secret thật.
- Kiểm tra lại `npm test` **31/31**, `npm run test:contracts` **11/11** và `git diff --cached --check` đạt. Các kiểm tra backend/PostgreSQL/auth đầy đủ của mốc 07 vẫn ghi phía trên; không chạy lại provider thật hoặc migration DB phát triển chỉ để push.
- Push đầu chưa thành công do helper đường dẫn có khoảng trắng bị Git diễn giải sai, không phải lỗi quyền repository. Đã dùng Git Credential Manager có sẵn bằng helper `manager` và PATH chỉ trong tiến trình, push thành công; không đọc/in credential hoặc thay Git config/PATH toàn máy. Không force-push.
- Bản ghi đồng bộ này được commit/push riêng sau commit mã để giữ bằng chứng kiểm chứng; không thay đổi tính năng hoặc trạng thái phạm vi/provider của 05–07.

## Nhiệm vụ 08 — Contacts và quyền liên hệ (01/01/2027)

- **IN_PROGRESS → DONE_VERIFIED — backend local/PostgreSQL thật, auth fixture.** Người dùng xác nhận cả ba câu hỏi P01; không còn policy chặn phần 08. Mutual direct, accepted giữ sau unfollow, một pending text mỗi chiều/không ảnh, decline và block/unblock đúng quyết định; không tự chốt history read/download hoặc các P/O khác.
- File chính: `apps/api/src/contacts/*` (controller/service/policy/cursor/types/validation/domain error); migration `1798768800000-ContactRequests.ts`; AppModule/filter/config, `.env.example`, shared UUID validation length rõ; `test/database/contacts.mjs`, `contact-policy.mjs`, `test/unit/contact-validation.test.mjs`, test runner; DTO/typechecks, docs API/REALTIME/DATA_MODEL/DECISIONS/LOCAL_DEVELOPMENT; [hướng dẫn](CONTACTS_BACKEND.md), [báo cáo](../reports/08_CONTACTS_PERMISSIONS_REPORT.md).
- 12 route runtime: search/public profile/followers/following, follow/unfollow, block/unblock/list block của mình, mở/list request và accept/decline. Projection không phone/identity/private object key. Search PostgreSQL NFC/casefold/literal prefix, limit 20/100, keyset cursor ký jose gắn actor/query/owner/state, typ/audience khác access token, TTL 15 phút. UUID canonical và field/query ngoài DTO bị từ chối. Block hai chiều được lọc tại SQL, block list trả profile null theo visibility.
- Policy `withPair` khóa advisory theo cặp UUID canonical và users SHARE theo thứ tự, recheck session rồi đọc live state. Mutations dùng cùng khóa; follow/block race không giữ follow sau block. Request mỗi chiều unique, FK cùng conversation/member, CHECK counter 0..1 và version dương. Accepted grant độc lập follow; block hủy grant/increment version, không reset quota hoặc xóa message/history. Existing legacy member request_state không cấp quyền.
- `authorizeMessage` và `authorizeReceive` là policy entry point chuẩn bị cho HTTP send/socket/upload/event tương lai; giữ pair lock và cùng transaction khi reserve quota/lưu. Các method đã kiểm chứng bằng SQL fixture, không có send/history/upload/business socket runtime ở 08. 09–10 phải dedupe trước reserve và lưu requestId/version từ grant với authority; event pending cũ không được gắn version mới để qua guard. Quyền history/download còn chờ quyết định tương ứng.
- Test red/green: route HTTP fail trước implementation. Test tìm ra guard receive pending thiếu sự kiện self cho thiết bị khác, stale accept sau block/unblock và stale event epoch sau pending mới; đã sửa và chạy lại đạt. UUID trailing newline có test từ chối và kiểm tra length explicit. Hồi quy sau thay đổi common validator không lỗi. Kiểm tra constraint max pending/member/self, transactional quota race/rollback, version replay và block/session revoke trong lúc chờ pair lock trên PostgreSQL thật; không che bằng mock.
- **Lệnh/kết quả cuối:** `npm run db:test` exit 0 **19/19 nhóm** (bốn migration/22 bảng, down cả bốn/up lại, hồi quy 05–07, HTTP contacts/privacy/pagination và locked policy/counter concurrency/history preservation). `npm test` exit 0 **35/35**. `npm run test:contracts` exit 0 **11/11**, thêm negative typechecks decision thiếu version và forged permission. `npm run test:auth` exit 0 **4 PASS + 1 Google smoke thật SKIP**. `npm run verify:local` exit 0 build/35 unit/TypeORM UTF8/**2 HTTP e2e**. `npm ls --depth=0` và `git diff --check` exit 0.
- Không dependency/provider mới, không gọi SMS/dịch/ảnh thật hoặc đổi Flutter. Chỉ database test ngẫu nhiên được migrate/seed/drop; cluster do test bật dừng sạch, `.env`/DB phát triển giữ nguyên. Git đầu lượt sạch tại bc12ef1; thay đổi 08 chưa stage/commit/push. Các giới hạn auth/provider/platform cũ không được nâng trạng thái.
- **Phụ thuộc cho bước sau:** 09 cần lưu grant/version authority cùng message và dedupe trước quota; 10 cần outbox/durable feed, full message visibility, recheck contact trước emit; 17 cần image grant/finalize và quyền nội dung cụ thể; history/read/download và retention theo quyết định còn mở. Đây là dependency được ghi, không đánh dấu các nhiệm vụ đó đã bắt đầu. Dừng sau 08, README/schema.sql/ERD cuối chưa bàn giao.


## Nhiệm vụ 09 — Tin chữ và lịch sử API (02/01/2027)

- **IN_PROGRESS → DONE_VERIFIED — backend local/PostgreSQL thật, auth fixture.** Người dùng duyệt C20 giữ quyền đọc tin đã lưu sau block/decline/unfollow (peer profile null khi block), C21 2.000 Unicode scalar/tin và 30 tin mới/60 giây/account, replay không tính thêm. Không còn policy chặn 09; không tự chốt download ảnh/retention/P06/P07.
- File chính: `apps/api/src/messages/*`, migration `1798772400000-MessageAcceptance.ts`, AppModule/filter/ContactPolicy expiry clock; `test/database/messages.mjs`, `scripts/test-database.mjs`; contracts/types/typechecks/test và docs API/DATA_MODEL/DECISIONS/LOCAL_DEVELOPMENT/REALTIME. [Hướng dẫn](MESSAGES_BACKEND.md), [báo cáo](../reports/09_TEXT_MESSAGES_HISTORY_REPORT.md), [kế hoạch](superpowers/plans/2027-01-01-chat-text-history.md).
- Sáu route create/list/detail/send/history/single. Pair lock giữ đồng bộ với 08; sender advisory lock cấp account dedupe trên mọi conversation trước rate/pending reserve. Settings SHARE và trigger cấp sequence/snapshot; lưu message/version/contact grant, translation pending, job/outbox metadata cùng transaction. Chỉ ack sau commit; không Google hoặc business socket. Session expiry dùng PostgreSQL clock_timestamp sau chờ.
- Projection allowlist không phone/identity/object key/grant; sender translatedText null, recipient đọc stored translated text. History exclusive sequence, list cursor ký actor/scope TTL 15 phút; bigint decimal string. Summary mỗi mục cùng SQL snapshot cho profile/contact/last message/receipt/unread. Đọc không tạo job/receipt/dịch lại. Redaction revoked_at chỉ phòng vệ, không triển khai thao tác 19.
- **Kiểm tra cuối:** `npm run db:test` exit 0 **20/20 nhóm**, năm migration/22 bảng/down cả năm/up lại; HTTP send/create race, global rate race, idempotency/cross-instance, pending rollback/outbox failure/commit visibility, settings hai hướng/revoke khi chờ, history tới hết trang với tin mới, outsider/Unicode/bigint max/privacy/block/decline. `npm test` **35/35**, `npm run test:contracts` **11/11** và negative typecheck mới, `npm run test:auth` **4 PASS + 1 Google thật SKIP**, `npm run verify:local` build/35 unit/UTF8/**2 HTTP e2e**, tất cả exit 0. `npm ls --depth=0` đạt; `git diff --check` đạt sau sửa CR cuối dòng Markdown.
- TDD test mới fail trước khi có route. Build thiếu type Express được sửa bằng ServerResponse Node hiện có và row typing, không thêm dependency. Hồi quy fixture cũ đếm tổng job/outbox hằng số fail sau thêm message API; đổi thành so tổng trước/sau rollback, chạy lại toàn bộ đạt. Không che lỗi bằng mock hoặc gọi provider thật.
- Chỉ DB test ngẫu nhiên được migrate/seed/drop, cluster do test bật dừng sạch; không sửa .env/DB phát triển/cấu hình máy. Git đầu 09 giữ thay đổi 08 chưa commit. Không cloud/provider/Flutter/native build, không schema.sql/ERD cuối. 05/provider và giới hạn nền tảng giữ trạng thái cũ.
- **Tiếp theo:** dừng sau 09. 10 vẫn TODO; cần worker/outbox lease/durable feed/recheck quyền trước emit/receipt khi được giao. Job/outbox hiện chỉ ghi bền vững; không báo đã có delivery/recovery worker. Người dùng đã yêu cầu đẩy 08–09 lên Git; kết quả remote sẽ ghi sau khi thực hiện.


## Đồng bộ GitHub kết quả 08–09 (02/01/2027)

- **DONE_VERIFIED:** theo yêu cầu mới của người dùng, commit `30628b1ae980a25b2d0cfbcd896a1a6383b61a3c` — `feat(api): add contacts permissions and durable text messaging`, 39 file/1400 insertions/36 deletions, gồm cả 08 đang có trong workspace và 09 vừa hoàn chỉnh.
- Fetch trước commit xác nhận HEAD/origin/main không lệch. Push `bc12ef1..30628b1 main -> main` thành công; `git ls-remote origin refs/heads/main` khớp SHA local, working tree sạch sau push mã. Dùng credential helper manager đã có, chỉ PATH trong tiến trình; không đọc/in token, không sửa cấu hình toàn máy hoặc force-push.
- Trước stage đã chạy toàn bộ kiểm tra ghi ở mục 09; sau hoàn thiện tài liệu `npm run test:contracts` vẫn 11/11. `git diff --cached --check` đạt; quét 39 file staged không phát hiện mẫu credential bảo vệ. .env/.local database/build web vẫn ignored, không phát hành/deploy hoặc migrate DB phát triển.
- Nhật ký đồng bộ này được commit/push riêng sau commit mã. Không thay đổi chức năng, không tự bắt đầu Prompt 10 hoặc cấp quyền push cho lượt tương lai; kiểm tra SHA remote và trạng thái sạch lần cuối khi bàn giao.
