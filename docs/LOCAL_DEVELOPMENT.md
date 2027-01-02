# Chạy backend local

Phạm vi hiện có: khung NestJS, cấu hình môi trường, health/liveness/readiness, CORS và định dạng lỗi. Đã có migration schema nghiệp vụ tại Prompt 02, chưa tự áp lên database phát triển. Chưa có đăng nhập, chat, dịch hoặc upload. README sản phẩm sẽ viết cuối theo yêu cầu người dùng.

## Phiên bản và lựa chọn

| Thành phần | Phiên bản đã khai báo | Lý do |
|---|---|---|
| Node.js / npm | 26.14.0 / 11.21.3 | Dùng phiên bản có trên máy; Node 26 thuộc dòng LTS tại thời điểm tra cứu 31/12/2026. Giới hạn engine cùng major để tránh thay runtime ngoài ý muốn. |
| NestJS | 12.8.0 | Bản ổn định đã đối chiếu release và package metadata chính thức; ESM, dùng Express adapter. |
| TypeScript | 6.0.3 | Bản ổn định cùng thế hệ Nest 12; cấu hình NodeNext và decorator metadata. |
| TypeORM / pg | 1.1.4 / 8.23.1 | Một DataSource cho kết nối, transaction, SQL PostgreSQL và migration; không thêm ORM thứ hai hoặc adapter Nest riêng. |
| reflect-metadata / rxjs | 0.2.2 / 7.8.2 | Thuộc phạm vi peer dependency Nest đã đối chiếu. |

Các dependency được khai báo phiên bản chính xác. Đã cài thành công và sinh package-lock.json; npm run doctor/nội dung workspace lockfile, npm ls --all, build, 28 unit test và 2 HTTP e2e test đều đạt. Xem [báo cáo backend](../reports/01_BACKEND_REPORT.md).

TypeORM dùng `synchronize: false`, `dropSchema: false`, `migrationsRun: false`. Backend không tự thay schema khi khởi động. Nhiệm vụ 02 đã có SQL migration cho schema nghiệp vụ, chưa tạo ORM entity để triển khai API. Migration chạy bằng CLI sau khi build, trong transaction và chỉ khi chủ động gọi lệnh.

## Cài dependency

Kiểm tra nguyên nhân thiếu công cụ trước khi build:

```powershell
npm run doctor
```

Lệnh đọc phiên bản package đã cài và lockfile, không đọc mật khẩu hoặc gọi cloud. Các lệnh build/start/HTTP test kiểm tra điều kiện trước khi chạy: thiếu thư viện báo DEPENDENCY_MISSING, thiếu build báo BUILD_MISSING, thay vì lỗi tsc hoặc MODULE_NOT_FOUND ở bước sau. Chỉ dẫn phiên bản không đồng nghĩa đã cài được thư viện.

Chạy các lệnh từ thư mục gốc dự án bằng PowerShell:

```powershell
node --version
npm --version
npm install --ignore-scripts
npm run build
```

Giữ package-lock.json đã được npm tạo; các máy/CI có lockfile dùng npm ci --ignore-scripts để cài lại đúng phiên bản. Không sửa lockfile thủ công. Không có bước đăng ký dịch vụ hoặc bật billing.

## Chọn PostgreSQL local

### Dùng PostgreSQL đã có

Sao chép mẫu nếu chưa có file cấu hình:

```powershell
if (!(Test-Path -LiteralPath '.env')) {
    Copy-Item -LiteralPath '.env.example' -Destination '.env'
}
```

Sửa `DATABASE_URL` trong `.env` bằng thông tin database phát triển của bạn. Không ghi mật khẩu vào source, lệnh chia sẻ, log hoặc commit. Dùng database dành riêng cho dự án, UTF-8. Không chạy migration trên database có dữ liệu chưa được xác định phạm vi.

### Tạo một cluster riêng bằng PostgreSQL native

Nhánh này dùng binaries PostgreSQL có sẵn và dữ liệu mới ở `.local/postgres/data`. Không dùng dịch vụ PostgreSQL toàn máy, không sửa cluster cũ hoặc cổng 5432. Cần `initdb`, `pg_ctl`, `psql`, `createdb` trong PATH hoặc trỏ `POSTGRES_BIN` tới thư mục `bin` của PostgreSQL trên máy.

```powershell
# Chỉ cần dòng này nếu PostgreSQL chưa có trên PATH; thay bằng đường dẫn bin trên máy bạn.
$env:POSTGRES_BIN = '<postgresql-bin-directory>'
npm run db:local:start
npm run db:local:check
```

Script chọn cổng `127.0.0.1:15432`, kiểm tra cổng trống trước khi dùng; cổng bị chiếm thì dừng và giữ nguyên dịch vụ đang chạy. Cluster dùng SCRAM và mật khẩu ngẫu nhiên; chỉ dành cho phát triển local. Trạng thái sở hữu và mật khẩu nằm trong `.local`; script tạo `.env` riêng nếu chưa có và không ghi đè `.env` hiện có. Tên user/database local là `translated_app_local`. Không in mật khẩu hoặc DATABASE_URL ra console.

Trong môi trường thực thi có cơ chế dọn tiến trình con khi kết thúc phiên lệnh, PostgreSQL có thể bị dừng sau khi lệnh start kết thúc. Khi đó phải kiểm tra start/check/stop trong cùng phiên được giữ mở, hoặc chạy từ terminal PowerShell thông thường của người dùng. Không coi log khởi động là bằng chứng server còn chạy ở phiên sau.

Nếu script báo thư mục local chưa hoàn chỉnh hoặc không đúng dấu sở hữu, kiểm tra tình trạng trước; không tự xóa thư mục để chạy lại. Script `stop` chỉ dừng cluster có dấu sở hữu hợp lệ, giữ nguyên dữ liệu:

```powershell
npm run db:local:stop
```

Docker/Compose chưa dùng được trong phiên kiểm tra nên nhiệm vụ này dùng PostgreSQL native. Chưa bổ sung nhánh Docker chưa được kiểm chứng.

## Chạy và kiểm tra API

Sau khi cài dependency/build thành công và có `.env`:

```powershell
npm run db:check
npm start
```

Mở terminal khác:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/health
Invoke-RestMethod http://127.0.0.1:3000/health/live
Invoke-RestMethod http://127.0.0.1:3000/health/ready
```

| Endpoint | Thành công | Khi database không dùng được |
|---|---|---|
| `GET /health` | 200, `status: ok` | Vẫn báo tiến trình đang phục vụ HTTP ở chế độ development/test. |
| `GET /health/live` | 200, `status: ok` | Không phụ thuộc database. |
| `GET /health/ready` | 200, `checks.database: up` sau truy vấn thật và kiểm tra UTF-8 | 503 với thông điệp chung; không lộ connection string/lỗi SQL. |

Ở production, cấu hình bắt buộc DATABASE_URL không chứa giá trị mẫu, TLS có kiểm chứng certificate và CORS_ORIGINS HTTPS rõ ràng. Database không sẵn sàng thì khởi động thất bại; không chuyển sang database/provider giả. Chưa có tích hợp auth/translation/storage, nên chưa có kiểm chứng hay bộ cấu hình production cho những phần tương lai này.

Để phát triển có tự biên dịch, dùng hai terminal: `npm run build:watch` và `npm run start:dev`. Lệnh start:dev theo dõi JavaScript trong dist; phải có build đầu tiên và giữ trình biên dịch chạy để phản ánh thay đổi TypeScript. Ctrl+C dừng tiến trình API và đóng kết nối.

## Kiểm tra tự động

```powershell
# Không cần dependency bên ngoài: kiểm tra cấu hình, CORS, probe và định dạng lỗi.
npm test

# Cần npm install và build thành công: HTTP thật với database không hoạt động.
npm run test:e2e

# Thêm smoke test với PostgreSQL local; không gọi Google/SMS/cloud.
$env:RUN_DATABASE_SMOKE = '1'
npm run test:e2e
Remove-Item Env:RUN_DATABASE_SMOKE

# Kiểm tra kết nối bằng TypeORM, cần build và DATABASE_URL.
npm run db:check

# Xem và chạy migration chủ động; kiểm tra DATABASE_URL trước.
npm run db:migration:show
npm run db:migration:run
```

Unit test dùng Queryable giả có điều khiển để kiểm tra hành vi probe; kết quả đó không chứng minh TypeORM kết nối được. Script db:local:check dùng psql thật; db:check và smoke HTTP với database kiểm chứng thêm tầng driver/ORM khi đủ dependency.

Sau khi cài dependency thành công, có thể chạy toàn bộ phần local trong một phiên:

```powershell
$env:POSTGRES_BIN = '<postgresql-bin-directory>'
npm run verify:local
```

Lệnh kiểm tra điều kiện → build → unit test → bật PostgreSQL riêng → xác minh .env trỏ đúng database riêng → psql/TypeORM → HTTP e2e và DB smoke → dừng cluster riêng trong finally. Dữ liệu giữ nguyên. Nếu .env đang trỏ database khác hoặc biến DATABASE_URL kế thừa khác cấu hình local, lệnh dừng để giữ nguyên cấu hình. Pipeline đã chạy thành công trên Windows với PostgreSQL 18.6, 28/28 unit và 2/2 e2e test.

## Git trong thư mục dự án

```powershell
npm run git -- status --short --branch
```

Wrapper chỉ tin cậy đường dẫn gốc dự án cho riêng tiến trình Git bằng safe.directory, không thêm ngoại lệ toàn máy hoặc wildcard. Wrapper không cấp quyền ghi Git. Người dùng tự push; giữ lockfile và các thay đổi đã kiểm thử, không đưa .env, .local, node_modules hoặc dist lên repository.

## Cấu hình và lỗi

- PORT: 1–65535; mặc định 3000. APP_HOST mặc định loopback, không tự mở ra mạng ngoài.
- CORS_ORIGINS: danh sách origin chính xác phân cách dấu phẩy, không wildcard hoặc đường dẫn; mặc định hai origin dev trong mẫu. CORS giới hạn trình duyệt, không thay xác thực/phân quyền.
- DATABASE_SSL: chỉ `true` hoặc `false`; production bắt buộc true và không tắt xác minh certificate.
- DATABASE_TIMEOUT_MS: 100–10000 ms, mặc định 3000; giới hạn connect và query. DATABASE_POOL_SIZE: 1–50, mặc định 5; phiên database dùng UTC.
- Chỉ dùng thành phần cơ bản của DATABASE_URL; query string không được chấp nhận để tránh ghi đè cấu hình SSL/timeout bên ngoài các biến đã kiểm tra.
- Lỗi HTTP có `success: false`, `error.code`, `error.statusCode`, `error.message`, `requestId`, timestamp UTC. Không echo query string, token, payload hoặc lỗi DB. Mỗi response có X-Request-Id do server sinh và Cache-Control no-store.
- JSON giới hạn 64 KB. Cấu hình sai thì không khởi động, thông báo chỉ tên trường ở bộ kiểm tra; main không in dữ liệu cấu hình hoặc exception thô.
- `.env`, `.local`, `.cache`, node_modules, dist và log được loại khỏi Git. Chỉ `.env.example` chứa giá trị mẫu được đưa lên repository.

## Tài liệu chính thức đã đối chiếu

- [Node.js releases](https://nodejs.org/en/about/previous-releases).
- [NestJS 12.8.0 package metadata](https://github.com/nestjs/nest/blob/v12.8.0/packages/core/package.json).
- [NestJS first steps](https://docs.nestjs.com/first-steps).
- [NestJS Express adapter](https://github.com/nestjs/nest/tree/v12.8.0/packages/platform-express).
- [TypeORM stable releases](https://github.com/typeorm/typeorm/releases/tag/1.1.4).
- [TypeORM migration setup](https://typeorm.io/docs/migrations/setup/).
- [TypeScript 6.0.3](https://github.com/microsoft/TypeScript/releases/tag/v6.0.3).

## Database và migration — Prompt 02

Yêu cầu PostgreSQL 18+ (kiểm chứng 18.6), UTF-8, UTC. Xem [mô hình dữ liệu nội bộ](DATA_MODEL.md). Để kiểm tra migration/seed/ràng buộc trên database test được tạo và dọn riêng:

```powershell
$env:POSTGRES_BIN = '<postgresql-bin-directory>'
npm run db:test
```

Lệnh đã đạt 13/13. Không tự áp migration/seed vào database phát triển. Khi cần dựng schema phát triển từ database đã chọn, bật PostgreSQL, kiểm tra DATABASE_URL trỏ đúng database, build rồi chủ động gọi npm run db:migration:show và npm run db:migration:run. Không dùng seed test trên dữ liệu thật; initial rollback chỉ cho phép database test. Không chạy migrate khi chưa xác định được database đích.

## Hợp đồng API/realtime — Prompt 03

Xem [API_CONTRACT.md](API_CONTRACT.md) và [REALTIME_CONTRACT.md](REALTIME_CONTRACT.md). Kiểm tra DTO TypeScript và ví dụ giả bằng npm run test:contracts (không cần database hoặc provider). Lệnh này không gọi API nghiệp vụ hoặc Socket.IO; các endpoint vẫn thuộc nhiệm vụ sau. Cần bổ sung messageVersion và durable feed/cursor ở 09–10 trước khi phát cập nhật nhiều thiết bị.

## Google và session — Prompt 05

Xem [AUTH_PROVIDER.md](AUTH_PROVIDER.md) cho ma trận provider/nền tảng, điểm P02/O01 cần duyệt và cấu hình private. `.env.example` mặc định `AUTH_MODE=disabled`; không sửa `.env` sẵn có hoặc tự bật fake. Production bắt buộc mode Google thật, session signing secret và OAuth client IDs; không âm thầm chạy fake.

`npm run test:auth` kiểm tra adapter Google bằng SDK thật/certificate local, không kết nối Google mặc định. `npm run db:test` hiện gồm hai migration/18 bảng, HTTP và Socket.IO thực với proof giả có chữ ký trong database test riêng; không migrate DB phát triển. `npm run verify:local` kiểm tra hồi quy foundation/health. Test Google thật opt-in hiện chưa chạy vì thiếu cấu hình/proof được cấp; không tính test certificate local là đăng nhập Google thành công. UI Flutter login/OTP/linking chưa thuộc 05.

## OTP/identity — Prompt 06 chỉ local/test

Theo lựa chọn người dùng, chỉ hoàn thiện local/test, chưa chọn provider thật. Xem [OTP_AND_IDENTITIES.md](OTP_AND_IDENTITIES.md) cho flow, cấu hình private bắt buộc và giới hạn. OTP và quản lý identity tắt mặc định; fake OTP hoặc bật quản lý identity local trong production đều bị từ chối. Không gửi SMS hoặc tự mở đăng ký thật.

`npm run db:test` hiện dùng ba migration/21 bảng và kiểm tra OTP, liên kết, tranh chấp và hạn mức bền vững trên DB riêng; thông số test không là quota production. Không sửa `.env` hoặc chạy migration/seed trên database phát triển. `npm run test:auth` có thêm test cấu hình và chuẩn hóa số; Google smoke thật tiếp tục opt-in. Flutter UI không thay đổi.

## Account/profile/settings — Prompt 07

Xem [ACCOUNT_BACKEND.md](ACCOUNT_BACKEND.md) cho năm route runtime, policy P03/P04/P05 đã được duyệt, giới hạn Unicode, onboarding transaction và row lock/settingsVersion. Không cần dependency/migration mới; sử dụng schema và PostgreSQL normalization/unique constraint hiện có. Auth fixture trong `npm run db:test` chỉ dùng local/test, không thay provider production. Lệnh có thêm account/profile HTTP, username/onboarding concurrency, rollback, privacy, Unicode boundary và snapshot gửi tin cạnh tranh settings; không áp schema/seed vào DB phát triển. Public user/search API, Flutter và ảnh chưa thuộc 07.

## Contacts/quyền liên hệ — Prompt 08

Xem [CONTACTS_BACKEND.md](CONTACTS_BACKEND.md) cho P01 đã duyệt, search/public profile/follow/block/request API, cursor, requestVersion và policy dùng chung cho 09/10/17. `CONTACT_PENDING_TEXT_LIMIT=1` không được tăng bằng env vượt mức đã duyệt. Thêm một migration contact_requests, tổng bốn migration/22 bảng; `db:test` tạo database riêng và kiểm tra quota/block/request concurrency, không tự migrate DB phát triển. Cần quản lý migration theo quy trình riêng trước khi dùng API với database ngoài test; không có auto migration lúc startup. Không cloud/provider/Flutter/business send hoặc socket mới ở 08.

## Tin chữ/lịch sử — Prompt 09

Xem [MESSAGES_BACKEND.md](MESSAGES_BACKEND.md) cho sáu route runtime, C20/C21, idempotency trước quota, snapshot/commit và projection. `npm run db:test` hiện kiểm tra năm migration/22 bảng, send/history HTTP và concurrency trên PostgreSQL test riêng, down cả năm/up lại. Không tự áp migration vào database phát triển, không Google/SMS/cloud hoặc Flutter integration. Outbox/job chỉ được ghi bền vững; worker/realtime ở 10–11 chưa triển khai.
