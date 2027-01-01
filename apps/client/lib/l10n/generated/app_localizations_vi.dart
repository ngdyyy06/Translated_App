// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Vietnamese (`vi`).
class AppLocalizationsVi extends AppLocalizations {
  AppLocalizationsVi([String locale = 'vi']) : super(locale);

  @override
  String get appName => 'Translated';

  @override
  String get home => 'Trang chủ';

  @override
  String get messages => 'Tin nhắn';

  @override
  String get findPeople => 'Tìm người';

  @override
  String get following => 'Đang theo dõi';

  @override
  String get followers => 'Người theo dõi';

  @override
  String get profile => 'Trang cá nhân';

  @override
  String get personal => 'Cá nhân';

  @override
  String get settings => 'Cài đặt';

  @override
  String get openChat => 'Vào trò chuyện';

  @override
  String get findToFollow => 'Tìm người để theo dõi';

  @override
  String get switchAccount => 'Đổi tài khoản';

  @override
  String get logout => 'Đăng xuất';

  @override
  String get searchHint => 'Tìm người hoặc cuộc trò chuyện';

  @override
  String get searchLabel => 'Tìm kiếm';

  @override
  String greeting(String name) {
    return 'Chào $name.';
  }

  @override
  String get welcome => 'Hôm nay bạn muốn trò chuyện với ai?';

  @override
  String get recent => 'Gần đây';

  @override
  String get unread => 'Chưa đọc';

  @override
  String get conversations => 'Cuộc trò chuyện';

  @override
  String get viewAll => 'Xem tất cả';

  @override
  String get updateProfile => 'Cập nhật trang cá nhân';

  @override
  String get languageTitle => 'Trò chuyện theo ngôn ngữ của bạn';

  @override
  String get languageDescription =>
      'Xem bản dịch hoặc bản gốc trong cuộc trò chuyện.';

  @override
  String get receiveLanguage => 'Ngôn ngữ nhận tin';

  @override
  String get interfaceLanguage => 'Ngôn ngữ giao diện';

  @override
  String get change => 'Thay đổi';

  @override
  String get demoNotice =>
      'Bản xem trước · Dữ liệu minh họa · Chưa kết nối tài khoản thật';

  @override
  String get demoShort => 'Dữ liệu minh họa';

  @override
  String get vietnamese => 'Tiếng Việt';

  @override
  String get english => 'Tiếng Anh';

  @override
  String get japanese => 'Tiếng Nhật';

  @override
  String get noResults => 'Không tìm thấy kết quả.';

  @override
  String get noUnread => 'Không còn cuộc trò chuyện chưa đọc trong mẫu này.';

  @override
  String get demoTime => 'Hôm qua';

  @override
  String get back => 'Quay lại';

  @override
  String get accountTitle => 'Không gian trò chuyện của bạn';

  @override
  String get accountDescription =>
      'Chat riêng, xem bản dịch và giữ lại bản gốc.';

  @override
  String get googleLogin => 'Tiếp tục với Google';

  @override
  String get phoneLogin => 'Đăng nhập bằng số điện thoại';

  @override
  String get authNotReady =>
      'Đăng nhập thật sẽ khả dụng sau khi tích hợp dịch vụ xác thực.';

  @override
  String get enterDemo => 'Khám phá bản xem trước';

  @override
  String get onboarding => 'Thiết lập hồ sơ';

  @override
  String get displayName => 'Tên hiển thị';

  @override
  String get username => 'Username';

  @override
  String get bio => 'Giới thiệu';

  @override
  String get continueLabel => 'Tiếp tục';

  @override
  String get savePreview => 'Lưu trong bản xem trước';

  @override
  String get localOnly => 'Thay đổi chỉ nằm trong bộ nhớ của bản xem trước.';

  @override
  String get profileSaved => 'Đã cập nhật hồ sơ minh họa trên thiết bị này.';

  @override
  String get requiredField => 'Vui lòng nhập thông tin này.';

  @override
  String get notAvailable =>
      'Tính năng này chưa kết nối backend. Không có thay đổi thật nào được gửi.';

  @override
  String get draftHint => 'Nhập bản nháp…';

  @override
  String get draftLabel => 'Bản nháp tin nhắn';

  @override
  String get send => 'Gửi tin nhắn';

  @override
  String get sendNotReady =>
      'Đây là bản xem trước. Gửi tin và ảnh sẽ khả dụng khi kết nối backend.';

  @override
  String get attachment => 'Gửi ảnh';

  @override
  String get showOriginal => 'Xem bản gốc';

  @override
  String get hideOriginal => 'Ẩn bản gốc';

  @override
  String get translatedFromJapanese => 'Bản dịch minh họa từ tiếng Nhật';

  @override
  String get today => 'Hôm nay';

  @override
  String get conversationDetails => 'Chi tiết cuộc trò chuyện';

  @override
  String get follow => 'Theo dõi';

  @override
  String get peopleHint => 'Tìm theo tên hoặc username';

  @override
  String get theme => 'Giao diện';

  @override
  String get darkTheme => 'Tối';

  @override
  String get lightTheme => 'Sáng';

  @override
  String get systemTheme => 'Theo hệ thống';

  @override
  String get settingsExplanation =>
      'Ngôn ngữ giao diện chỉ đổi menu và nút; tên, hồ sơ và nội dung tin luôn giữ nguyên.';

  @override
  String get receiveExplanation =>
      'Thay đổi ngôn ngữ nhận tin cần backend xác nhận và chỉ áp dụng cho tin mới. Bản xem trước chưa thay đổi thiết lập này.';

  @override
  String get emptyChat => 'Chọn một cuộc trò chuyện để bắt đầu.';

  @override
  String get tryAgain => 'Thử lại';

  @override
  String get pageNotFound => 'Không tìm thấy trang này.';

  @override
  String get goHome => 'Về trang chủ';

  @override
  String get logoutTitle => 'Đăng xuất bản xem trước?';

  @override
  String get logoutExplanation =>
      'Hồ sơ chỉnh sửa, tìm kiếm và bản nháp trong phiên demo sẽ được xóa khỏi bộ nhớ.';

  @override
  String get cancel => 'Hủy';

  @override
  String unreadCount(int count) {
    return '$count tin chưa đọc';
  }

  @override
  String get previewProfile => 'Hồ sơ minh họa';

  @override
  String get backendPending => 'Chưa tích hợp backend';

  @override
  String get close => 'Đóng';
}
