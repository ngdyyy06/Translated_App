# Kiểm tra backend — nhiệm vụ 01

Ngày: 31/12/2026, Asia/Saigon. Trạng thái: **BLOCKED_EXTERNAL**. Khung mã và phần kiểm tra độc lập đã thực hiện; chưa đạt đầy đủ điều kiện nghiệm thu backend chạy được.

## Phần đã tạo

- npm workspace `apps/api`, NestJS/TypeScript ESM, phiên bản dependency trực tiếp được khai báo chính xác.
- Bộ kiểm tra môi trường, mẫu `.env.example`, CORS theo allowlist, health/liveness/readiness, định dạng lỗi thống nhất và đóng kết nối khi shutdown.
- TypeORM DataSource dùng PostgreSQL, tắt tự đồng bộ/xóa schema/chạy migration. Chưa có schema nghiệp vụ.
- Script PostgreSQL native riêng trong thư mục local; mật khẩu ngẫu nhiên không ghi vào source, cổng 15432 và kiểm tra dấu sở hữu để giữ nguyên database khác.
- Unit test độc lập, bộ HTTP e2e và smoke PostgreSQL đã viết; hướng dẫn tại [LOCAL_DEVELOPMENT.md](LOCAL_DEVELOPMENT.md).
- README sản phẩm để cuối; chưa chuyển nhiệm vụ 02.

## Kết quả thực thi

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

## Phần còn thiếu trước khi hoàn tất 01

1. Khôi phục khả năng truy cập npm registry, cài dependency và sinh package-lock.json thật; kiểm tra dependency tree/engine, giữ lockfile.
2. Build TypeScript; sửa lỗi nếu có, chạy lại unit và HTTP e2e, kiểm tra malformed JSON/CORS/lỗi/DB-down readiness.
3. Bật PostgreSQL local, chạy db:check qua TypeORM và RUN_DATABASE_SMOKE=1 để kiểm chứng HTTP readiness thật; thử npm start/health rồi dừng sạch.
4. Cập nhật bằng chứng và trạng thái 01 sau khi các kiểm tra trên đạt. Không triển khai auth/chat hoặc schema 02 để lấp phần còn thiếu.

## Commit/push

Đã chuẩn bị tập mã nguồn, file cấu hình mẫu và hướng dẫn local để đưa lên repository theo chỉ dẫn người dùng. Các tài liệu nguồn/ghi nhận môi trường có thông tin riêng được giữ local và gitignore trong khi chờ xác nhận công khai.

Lần tạo file .gitignore qua GitHub connector trả **403 Resource not accessible by integration**. Chưa có commit SHA hoặc push thành công. Cần kiểm tra/cấp quyền ghi nội dung repository cho kết nối GitHub; quyền tài khoản hiển thị trong metadata không bảo đảm integration được phép ghi. Không thử cách ghi khác để vượt giới hạn quyền.

Kiểm tra cuối còn phát hiện metadata Git local xuất hiện, nhưng Git từ chối do ownership khác tài khoản thực thi. Không thay cấu hình safe.directory toàn máy hoặc ghi đè metadata mới này.
