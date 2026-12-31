# Báo cáo nghiệm thu backend — Prompt 01

Ngày: 31/12/2026, Asia/Saigon. Trạng thái: **DONE_VERIFIED (local)**. Đã build và kiểm tra NestJS/TypeORM/PostgreSQL thật; kết quả hiện tại ở phần nghiệm thu bên dưới. Các mục lỗi cũ được giữ dưới dạng lịch sử.

## Phần đã tạo

- npm workspace `apps/api`, NestJS/TypeScript ESM, phiên bản dependency trực tiếp được khai báo chính xác.
- Bộ kiểm tra môi trường, mẫu `.env.example`, CORS theo allowlist, health/liveness/readiness, định dạng lỗi thống nhất và đóng kết nối khi shutdown.
- TypeORM DataSource dùng PostgreSQL, tắt tự đồng bộ/xóa schema/chạy migration. Chưa có schema nghiệp vụ.
- Script PostgreSQL native riêng trong thư mục local; mật khẩu ngẫu nhiên không ghi vào source, cổng 15432 và kiểm tra dấu sở hữu để giữ nguyên database khác.
- Unit test độc lập, bộ HTTP e2e và smoke PostgreSQL đã viết; hướng dẫn tại [LOCAL_DEVELOPMENT.md](../docs/LOCAL_DEVELOPMENT.md).
- README sản phẩm để cuối; chưa chuyển nhiệm vụ 02.

## Lịch sử kiểm tra trước khi cài dependency

| Lệnh/kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| `node --version`, `npm --version` | PASS: 26.14.0, 11.21.3 | Runtime có sẵn; chưa kiểm chứng toàn bộ dependency. |
| `npm view @nestjs/core version engines --json --fetch-retries=0 --fetch-timeout=10000 --cache .cache/npm` | BLOCKED: ENOTFOUND registry.npmjs.org | Không đọc được npm registry qua CLI. |
| `npm install --ignore-scripts --fetch-retries=0 --fetch-timeout=5000 --cache .cache/npm` | BLOCKED, exit 1: ENOTFOUND cho @nestjs/common | Chưa cài được dependency hoặc sinh lockfile. |
| `npm test` | PASS: 23/23, exit 0 | Kiểm tra cấu hình, production thiếu cấu hình, CORS, probe và lỗi; không có Nest runtime hoặc provider thật. |
| `npm run db:local:start` với POSTGRES_BIN trỏ bản PostgreSQL có sẵn | PASS sau sửa cách chuyển output pg_ctl trên Windows | Init cluster riêng, tạo database, chạy SELECT và xác minh UTF8; không ảnh hưởng cổng 5432/cluster cũ. |
| `npm run db:local:check` ở phiên công cụ kế tiếp | FAIL: psql không kết nối được | Tiến trình con không tồn tại xuyên phiên; không coi server đã chạy thường trực. Kiểm tra vòng đời trong cùng phiên được ghi riêng. |
| `db:local:start` → `db:local:check` → `db:local:stop` trong cùng phiên | PASS: cả ba exit 0 | SELECT/UTF8 thật đạt, .env có sẵn được giữ nguyên, dừng sạch cluster riêng và giữ dữ liệu. |
| `npm run build` | BLOCKED, exit 1: tsc chưa được cài | Không có artifact dist; chưa kiểm chứng TypeScript type-check hay Nest khởi động. |
| `npm run test:e2e` | BLOCKED, exit 1: thiếu dist/application.js | Test loader chưa vào được bộ HTTP; không báo liveness/readiness HTTP đã pass. |

PostgreSQL thật đã trả kết quả SQL/UTF-8 trong helper native. Đây là kiểm tra bằng psql; **chưa phải** kiểm chứng TypeORM hoặc readiness HTTP. Không tạo SQLite thay PostgreSQL hoặc module giả thay Nest để vượt kiểm tra.

## Các bước từng còn thiếu (đã hoàn thành, xem nghiệm thu cuối file)

1. Khôi phục khả năng truy cập npm registry, cài dependency và sinh package-lock.json thật; kiểm tra dependency tree/engine, giữ lockfile.
2. Build TypeScript; sửa lỗi nếu có, chạy lại unit và HTTP e2e, kiểm tra malformed JSON/CORS/lỗi/DB-down readiness.
3. Bật PostgreSQL local, chạy db:check qua TypeORM và RUN_DATABASE_SMOKE=1 để kiểm chứng HTTP readiness thật; thử npm start/health rồi dừng sạch.
4. Cập nhật bằng chứng và trạng thái 01 sau khi các kiểm tra trên đạt. Không triển khai auth/chat hoặc schema 02 để lấp phần còn thiếu.

## Lịch sử commit/push trước khi người dùng tự đồng bộ

Đã chuẩn bị tập mã nguồn, file cấu hình mẫu và hướng dẫn local để đưa lên repository theo chỉ dẫn người dùng. Các tài liệu nguồn/ghi nhận môi trường có thông tin riêng được giữ local và gitignore trong khi chờ xác nhận công khai.

Lần tạo file .gitignore qua GitHub connector trả **403 Resource not accessible by integration**. Chưa có commit SHA hoặc push thành công. Cần kiểm tra/cấp quyền ghi nội dung repository cho kết nối GitHub; quyền tài khoản hiển thị trong metadata không bảo đảm integration được phép ghi. Không thử cách ghi khác để vượt giới hạn quyền.

Kiểm tra cuối còn phát hiện metadata Git local xuất hiện, nhưng Git từ chối do ownership khác tài khoản thực thi. Không thay cấu hình safe.directory toàn máy hoặc ghi đè metadata mới này.

## Chẩn đoán và sửa tiếp nhiệm vụ 01

| Vị trí lỗi | Nguyên nhân đã xác định | Sửa và kiểm chứng |
|---|---|---|
| DNS của tiến trình thực thi | Resolve-DnsName cho registry.npmjs.org và github.com đều trả Access is denied; npm ping trả ENOTFOUND. | Đây là giới hạn quyền truy cập mạng của phiên, chưa có bằng chứng do source hoặc cấu hình DNS toàn máy. Không đổi DNS/proxy hoặc hạ SSL. Còn chặn cài dependency. |
| Build/test sau cài đặt thất bại | tsc và dist chưa tồn tại là hệ quả thiếu dependency/build. | Thêm scripts/toolchain.mjs và các pre-hook trong package.json để chỉ rõ dependency/lockfile/build còn thiếu trước khi chạy. Đã chạy lại build/HTTP test: dừng đúng ở preflight, chưa vào compiler/test loader. |
| Báo lỗi cấu hình khi khởi động | main.ts trước đây gộp cả tên trường sai vào thông báo chung. | Giữ thông báo Invalid configuration: FIELD khi an toàn, không in giá trị, token hay connection string. Runtime Nest vẫn chờ dependency để kiểm chứng. |
| Git ownership | Metadata và tài khoản thực thi có owner khác nhau. | scripts/project-git.mjs dùng safe.directory chỉ cho đường dẫn dự án, phạm vi tiến trình. npm run git -- status thành công, main chưa có commit. |
| Git ghi metadata | git add bị từ chối tạo .git/index.lock. | Đã thử stage đúng tập file code/hướng dẫn chung; exit 1 Permission denied. Cần quyền ghi .git của phiên; wrapper không cấp quyền mới. Remote origin local chưa có. |
| PostgreSQL giữa các phiên | Tiến trình con không được giữ khi phiên công cụ kết thúc. | Thêm scripts/verify-local.mjs để giữ build/DB/HTTP checks trong cùng phiên và dừng cluster riêng trong finally. Chặn trước nếu thiếu dependency hoặc cấu hình trỏ DB khác; chưa chạy trọn pipeline vì thiếu dependency. |

Kiểm tra mới: **npm test 28/28 PASS** (23 kiểm tra nền tảng và 5 kiểm tra điều kiện toolchain). npm run doctor báo đúng 9 package chưa cài và lockfile thiếu. npm run verify:local dừng ở điều kiện thiếu dependency; không báo backend đã chạy. Toàn bộ nhiệm vụ 01 vẫn BLOCKED_EXTERNAL; chưa làm 02.

Cập nhật Git sau các kiểm tra trên: local main và origin/main hiện có commit nền `c573c41956daccafd90966e2b1430ba7c853df38` (Initialize Translated App), đã đối chiếu ref main trên GitHub. Metadata thay đổi trong lúc làm việc; không phải commit do lần git add bị từ chối ở trên tạo ra. Origin hiện đã được cấu hình đúng repository. Các sửa lỗi mới ở main.ts, package scripts, toolchain/Git wrapper/verify-local và tests vẫn chưa được commit; không ghi đè hoặc reset commit nền.

## Kiểm tra lại và quy trình Git hiện tại

- 31/12/2026: npm ping vẫn ENOTFOUND; Resolve-DnsName registry.npmjs.org trả Access is denied trong phiên thực thi. Cache npm trên máy chưa có NestJS/TypeORM. Không thay đổi DNS, proxy hoặc TLS.
- Unit test: 28/28 PASS. PostgreSQL native start/check/stop đạt, SQL UTF-8 thật thành công, dữ liệu và .env được giữ nguyên.
- Cần cài dependency bằng npm install --ignore-scripts từ terminal người dùng, tạo lockfile thật rồi chạy build và verify:local. Chưa đánh dấu Prompt 01 hoàn thành.
- Người dùng tự push. Không tự ghi remote; các sự cố Git ghi trước đây là lịch sử, không chặn việc nghiệm thu backend.

## Nghiệm thu cuối Prompt 01

Người dùng cài thành công 139 package bằng npm install --ignore-scripts; đã có package-lock.json. npm run doctor, npm ls --all và npm run build đều exit 0.

Lỗi thực tế phát hiện sau khi cài: apps/api/test/e2e/health.test.mjs dùng ../../../../../.env, trỏ ra ngoài thư mục gốc dự án. TypeORM db:check đạt nhưng HTTP smoke không nhận được DATABASE_URL. Sửa thành ../../../../.env; chạy lại toàn bộ npm run verify:local với PostgreSQL native đã cài.

| Kiểm tra cuối | Kết quả |
|---|---|
| Dependencies / lockfile / tree | PASS |
| TypeScript build | PASS, exit 0 |
| Unit test | PASS 28/28 |
| HTTP e2e | PASS 2/2, không skip |
| PostgreSQL native / TypeORM | PASS, truy vấn thật và UTF8 |
| Startup main.js | PASS, /health, /health/live, /health/ready đều HTTP 200 |
| Toàn bộ verify:local | PASS, exit 0 |
| Dừng cluster riêng | PASS, giữ nguyên dữ liệu |

PostgreSQL và API đã được dừng sau kiểm tra. Không còn lỗi chặn nghiệm thu 01 local; chưa thử triển khai production/cloud và chưa thực hiện 02. README sản phẩm để cuối. Người dùng tự commit/push thay đổi; không tự ghi remote.
