# Client Flutter — Prompt 04

Client hiện là bản xem trước có dữ liệu giả, không phải ứng dụng đã kết nối auth/chat/follow/ảnh thật. Chỉ lớp `ApiClient` cho health hiện có được chuẩn bị để thay transport khi test; không gọi dịch vụ dịch hoặc dịch menu qua API.

## Công cụ trên ổ D

- Flutter stable **3.50.4**, Dart **3.14.4**, framework ref `fd84ba6db81a704a5cc59ea539c3ecc244c930b3`.
- SDK: `.local/toolchains/flutter`; pub cache: `.local/pub-cache`. Hai thư mục bị Git bỏ qua.
- Dùng wrapper `scripts/client-flutter.ps1` từ thư mục gốc dự án. Wrapper chỉ đặt biến môi trường trong tiến trình lệnh, không sửa PATH hoặc cài SDK toàn máy.
- SDK được clone nhánh stable từ [flutter/flutter](https://github.com/flutter/flutter), xác minh tag chính xác `3.50.4`; Dart/engine được Flutter tải từ hạ tầng chính thức. Gói SDK zip không tải được ở URL đã thử, không coi đó là Flutter bị thiếu sau khi nhánh Git đã chạy được.

```powershell
./scripts/client-flutter.ps1 --version
./scripts/client-flutter.ps1 doctor -v
./scripts/client-flutter.ps1 pub get
./scripts/client-flutter.ps1 gen-l10n
./scripts/client-flutter.ps1 analyze
./scripts/client-flutter.ps1 test
./scripts/client-flutter.ps1 run -d chrome
```

Nếu SDK riêng chưa có trên máy khác, chuẩn bị Flutter stable theo [hướng dẫn chính thức](https://docs.flutter.dev/install/manual), đặt ở `.local/toolchains/flutter` hoặc gọi trực tiếp Flutter đã cài từ `apps/client`. Không cần cài lại skill. Tệp `.flutter-version` ghi SDK đã kiểm chứng; `pubspec.lock` khóa dependency thực tế, không sửa lockfile thủ công.

## Lựa chọn thư viện

| Thành phần | Lựa chọn | Lý do |
|---|---|---|
| Router | `go_router 18.2.1` | URL/deep link và redirect demo; chuẩn bị cho guard auth sau này. |
| State | `ChangeNotifier` + truyền constructor | Đủ cho locale/theme/phiên demo, không thêm state library trùng chức năng. |
| HTTP | `http 1.7.0` | Client được inject, timeout và lỗi an toàn; chưa triển khai domain API của 05–21. |
| Material | `material_ui 1.1.0` | Bộ Material standalone tương thích SDK mới, theo template Flutter; không dùng import Material deprecated. |
| Icon/Cupertino | `cupertino_ui 1.1.8`, `cupertino_icons 1.0.8` | Bộ icon viền có sẵn, nhất quán; Cupertino localization dùng đúng package của SDK. |
| Bản địa hóa | `flutter_localizations`, `intl 0.20.3`, `gen-l10n` | ARB Việt/Anh/Nhật; không có dịch tự động cho tài nguyên giao diện. |

Tham khảo [go_router](https://pub.dev/packages/go_router), [http](https://pub.dev/packages/http), [Flutter localization](https://docs.flutter.dev/ui/internationalization). Phiên bản chọn đã được resolver kiểm chứng và khóa; không nâng thư viện chỉ vì có bản mới hơn.

## Chạy và build

Mặc định **debug** là development/demo, vào trang chủ với nhãn bản xem trước. Nút đăng xuất/đổi tài khoản yêu cầu xác nhận xóa phiên demo; sau đó về màn hình đăng nhập. Nút khám phá demo đưa qua onboarding minh họa. Google và số điện thoại hiển thị ở trạng thái chưa tích hợp; không có xác minh hoặc SMS giả được trình bày như thật.

```powershell
./scripts/client-flutter.ps1 run -d chrome --dart-define-from-file=config/development.example.json
./scripts/client-flutter.ps1 build web --debug --no-web-resources-cdn --no-wasm-dry-run
./scripts/client-flutter.ps1 test --platform chrome
```

Build web nằm ở `apps/client/build/web/`, là artifact local bị Git bỏ qua. `--no-web-resources-cdn` đóng gói tài nguyên engine cùng app. Phục vụ local trên loopback nếu cần xem bản build:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory apps/client/build/web
```

Router web dùng fragment mặc định, ví dụ `http://127.0.0.1:8765/#/messages`, `/#/chat/yuki`, `/#/settings`. Nút Back và đổi route dùng router, không giả lập bằng tab đổi nội dung không có URL.

## Cấu hình

`APP_ENV` nhận `development`, `test`, `production`; `DEMO_MODE` chỉ được bật trong development/test. `API_BASE_URL` là origin public của API, không chứa token, credentials, path, query hoặc fragment; production bắt buộc HTTPS và có URL. Mặc định release là production, không có repo giả; thiếu URL hoặc cố bật demo sẽ bị từ chối khi khởi tạo.

`config/production.example.json` chỉ có giá trị mẫu, không phải cấu hình production sẵn dùng. `dart-define` là dữ liệu có thể đọc từ bản build, tuyệt đối không đặt secret vào đó. Bản non-demo hiện chỉ có màn hình đăng nhập chưa khả dụng; chưa đủ tính năng để phát hành.

## Giao diện và dữ liệu

- Nguồn thiết kế đã duyệt: [trang chủ dark](design/home-approved-dark.png). Desktop giữ sidebar, thanh search/ngôn ngữ, inbox và cột hồ sơ; màn hình hẹp dùng bố cục một cột và điều hướng đáy. Viewport thấp/chữ lớn được cuộn, không giấu thao tác.
- Dark mặc định: nền `#101114`, sidebar `#090A0C`, panel `#181A1E`, nút/badge `#C62D3B`, link đỏ nhạt để dễ đọc. Theme sáng và theo hệ thống có trong cài đặt.
- Icon là glyph viền từ cùng bộ Cupertino; không phải icon vẽ lại bằng ảnh AI. Avatar demo là chữ viết tắt, không tải ảnh từ mạng hoặc sử dụng ảnh cá nhân thật.
- ARB tại `apps/client/lib/l10n`, mã sinh tại `lib/l10n/generated`. Chỉ menu/nút/thông báo hệ thống đổi ngôn ngữ. Tên, username, tiểu sử và nội dung demo giữ nguyên văn khi đổi locale.
- Ngôn ngữ nhận tin giữ snapshot demo `vi`; cài đặt chỉ giải thích việc cần backend xác nhận. Không coi lựa chọn ngôn ngữ giao diện là cập nhật thiết lập nhận tin đã lưu ở server.
- Profile chỉ sửa trong RAM của demo. Tìm kiếm chỉ lọc fixture. Follow/gửi tin/gửi ảnh hiện thông báo chưa tích hợp, không ghi DB, không tạo receipt hoặc thông báo đã gửi thật.
- Bản nháp nằm trong controller của màn hình chat, bị dispose khi rời màn hình/đăng xuất; không có lưu offline, secure storage hoặc tài khoản thật ở bước này.
- Ô soạn tin: **Enter / Enter bàn phím số → thao tác gửi**, **Shift+Enter → chèn dòng mới tại vị trí con trỏ hoặc thay vùng chọn**. Enter khi IME đang ghép chữ không kích hoạt gửi; phím giữ lặp không gửi lặp. Nút gửi và action Send của bàn phím mềm dùng cùng handler. Bản demo vẫn báo chưa tích hợp, giữ nguyên bản nháp vì chưa có xác nhận lưu bền vững từ backend; bản nháp chỉ chứa khoảng trắng không kích hoạt gửi.
- Đăng xuất ở đây chỉ đặt lại state của demo và điều hướng; chưa nghiệm thu cơ chế thu hồi phiên thật, cách ly cache giữa tài khoản hoặc dọn mọi dữ liệu ở DOM/bộ nhớ trình duyệt. Các phần đó phải kiểm chứng ở auth/offline trước khi dùng tài khoản thật.
- Web đã đóng gói engine local; font fallback CJK của Flutter vẫn có thể tải từ `fonts.gstatic.com` khi cần glyph. Chưa xác nhận web chạy hoàn toàn offline.

## Giới hạn nền tảng

Scaffold do `flutter create` tạo cho Android/iOS/web/Windows/macOS/Linux không đồng nghĩa đã build tất cả. Web là nền tảng được ưu tiên kiểm chứng trong Prompt 04 vì đã có Chrome. Android SDK sẵn trên C còn thiếu command-line tools, Windows thiếu MSVC/CMake/Windows SDK; chưa cài workload toàn máy. iOS/macOS cần macOS/Xcode; Linux chưa có môi trường build. Nhiệm vụ đa nền tảng 23 chưa bắt đầu.

App ID `dev.translated.preview.translated_client` là định danh scaffold local, không xác nhận tên miền/chủ thể hoặc bundle ID phát hành. Biểu tượng launcher hiện là placeholder template, chưa phải bộ nhận diện phát hành.
