import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:material_ui/material_ui.dart' show GlobalMaterialLocalizations;
import 'package:intl/intl.dart' as intl;

import 'app_localizations_en.dart';
import 'app_localizations_ja.dart';
import 'app_localizations_vi.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'generated/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations)!;
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegates.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        ...GlobalMaterialLocalizations.delegates,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[
    Locale('en'),
    Locale('ja'),
    Locale('vi'),
  ];

  /// No description provided for @appName.
  ///
  /// In vi, this message translates to:
  /// **'Translated'**
  String get appName;

  /// No description provided for @home.
  ///
  /// In vi, this message translates to:
  /// **'Trang chủ'**
  String get home;

  /// No description provided for @messages.
  ///
  /// In vi, this message translates to:
  /// **'Tin nhắn'**
  String get messages;

  /// No description provided for @findPeople.
  ///
  /// In vi, this message translates to:
  /// **'Tìm người'**
  String get findPeople;

  /// No description provided for @following.
  ///
  /// In vi, this message translates to:
  /// **'Đang theo dõi'**
  String get following;

  /// No description provided for @followers.
  ///
  /// In vi, this message translates to:
  /// **'Người theo dõi'**
  String get followers;

  /// No description provided for @profile.
  ///
  /// In vi, this message translates to:
  /// **'Trang cá nhân'**
  String get profile;

  /// No description provided for @personal.
  ///
  /// In vi, this message translates to:
  /// **'Cá nhân'**
  String get personal;

  /// No description provided for @settings.
  ///
  /// In vi, this message translates to:
  /// **'Cài đặt'**
  String get settings;

  /// No description provided for @openChat.
  ///
  /// In vi, this message translates to:
  /// **'Vào trò chuyện'**
  String get openChat;

  /// No description provided for @findToFollow.
  ///
  /// In vi, this message translates to:
  /// **'Tìm người để theo dõi'**
  String get findToFollow;

  /// No description provided for @switchAccount.
  ///
  /// In vi, this message translates to:
  /// **'Đổi tài khoản'**
  String get switchAccount;

  /// No description provided for @logout.
  ///
  /// In vi, this message translates to:
  /// **'Đăng xuất'**
  String get logout;

  /// No description provided for @searchHint.
  ///
  /// In vi, this message translates to:
  /// **'Tìm người hoặc cuộc trò chuyện'**
  String get searchHint;

  /// No description provided for @searchLabel.
  ///
  /// In vi, this message translates to:
  /// **'Tìm kiếm'**
  String get searchLabel;

  /// No description provided for @greeting.
  ///
  /// In vi, this message translates to:
  /// **'Chào {name}.'**
  String greeting(String name);

  /// No description provided for @welcome.
  ///
  /// In vi, this message translates to:
  /// **'Hôm nay bạn muốn trò chuyện với ai?'**
  String get welcome;

  /// No description provided for @recent.
  ///
  /// In vi, this message translates to:
  /// **'Gần đây'**
  String get recent;

  /// No description provided for @unread.
  ///
  /// In vi, this message translates to:
  /// **'Chưa đọc'**
  String get unread;

  /// No description provided for @conversations.
  ///
  /// In vi, this message translates to:
  /// **'Cuộc trò chuyện'**
  String get conversations;

  /// No description provided for @viewAll.
  ///
  /// In vi, this message translates to:
  /// **'Xem tất cả'**
  String get viewAll;

  /// No description provided for @updateProfile.
  ///
  /// In vi, this message translates to:
  /// **'Cập nhật trang cá nhân'**
  String get updateProfile;

  /// No description provided for @languageTitle.
  ///
  /// In vi, this message translates to:
  /// **'Trò chuyện theo ngôn ngữ của bạn'**
  String get languageTitle;

  /// No description provided for @languageDescription.
  ///
  /// In vi, this message translates to:
  /// **'Xem bản dịch hoặc bản gốc trong cuộc trò chuyện.'**
  String get languageDescription;

  /// No description provided for @receiveLanguage.
  ///
  /// In vi, this message translates to:
  /// **'Ngôn ngữ nhận tin'**
  String get receiveLanguage;

  /// No description provided for @interfaceLanguage.
  ///
  /// In vi, this message translates to:
  /// **'Ngôn ngữ giao diện'**
  String get interfaceLanguage;

  /// No description provided for @change.
  ///
  /// In vi, this message translates to:
  /// **'Thay đổi'**
  String get change;

  /// No description provided for @demoNotice.
  ///
  /// In vi, this message translates to:
  /// **'Bản xem trước · Dữ liệu minh họa · Chưa kết nối tài khoản thật'**
  String get demoNotice;

  /// No description provided for @demoShort.
  ///
  /// In vi, this message translates to:
  /// **'Dữ liệu minh họa'**
  String get demoShort;

  /// No description provided for @vietnamese.
  ///
  /// In vi, this message translates to:
  /// **'Tiếng Việt'**
  String get vietnamese;

  /// No description provided for @english.
  ///
  /// In vi, this message translates to:
  /// **'Tiếng Anh'**
  String get english;

  /// No description provided for @japanese.
  ///
  /// In vi, this message translates to:
  /// **'Tiếng Nhật'**
  String get japanese;

  /// No description provided for @noResults.
  ///
  /// In vi, this message translates to:
  /// **'Không tìm thấy kết quả.'**
  String get noResults;

  /// No description provided for @noUnread.
  ///
  /// In vi, this message translates to:
  /// **'Không còn cuộc trò chuyện chưa đọc trong mẫu này.'**
  String get noUnread;

  /// No description provided for @demoTime.
  ///
  /// In vi, this message translates to:
  /// **'Hôm qua'**
  String get demoTime;

  /// No description provided for @back.
  ///
  /// In vi, this message translates to:
  /// **'Quay lại'**
  String get back;

  /// No description provided for @accountTitle.
  ///
  /// In vi, this message translates to:
  /// **'Không gian trò chuyện của bạn'**
  String get accountTitle;

  /// No description provided for @accountDescription.
  ///
  /// In vi, this message translates to:
  /// **'Chat riêng, xem bản dịch và giữ lại bản gốc.'**
  String get accountDescription;

  /// No description provided for @googleLogin.
  ///
  /// In vi, this message translates to:
  /// **'Tiếp tục với Google'**
  String get googleLogin;

  /// No description provided for @phoneLogin.
  ///
  /// In vi, this message translates to:
  /// **'Đăng nhập bằng số điện thoại'**
  String get phoneLogin;

  /// No description provided for @authNotReady.
  ///
  /// In vi, this message translates to:
  /// **'Đăng nhập thật sẽ khả dụng sau khi tích hợp dịch vụ xác thực.'**
  String get authNotReady;

  /// No description provided for @enterDemo.
  ///
  /// In vi, this message translates to:
  /// **'Khám phá bản xem trước'**
  String get enterDemo;

  /// No description provided for @onboarding.
  ///
  /// In vi, this message translates to:
  /// **'Thiết lập hồ sơ'**
  String get onboarding;

  /// No description provided for @displayName.
  ///
  /// In vi, this message translates to:
  /// **'Tên hiển thị'**
  String get displayName;

  /// No description provided for @username.
  ///
  /// In vi, this message translates to:
  /// **'Username'**
  String get username;

  /// No description provided for @bio.
  ///
  /// In vi, this message translates to:
  /// **'Giới thiệu'**
  String get bio;

  /// No description provided for @continueLabel.
  ///
  /// In vi, this message translates to:
  /// **'Tiếp tục'**
  String get continueLabel;

  /// No description provided for @savePreview.
  ///
  /// In vi, this message translates to:
  /// **'Lưu trong bản xem trước'**
  String get savePreview;

  /// No description provided for @localOnly.
  ///
  /// In vi, this message translates to:
  /// **'Thay đổi chỉ nằm trong bộ nhớ của bản xem trước.'**
  String get localOnly;

  /// No description provided for @profileSaved.
  ///
  /// In vi, this message translates to:
  /// **'Đã cập nhật hồ sơ minh họa trên thiết bị này.'**
  String get profileSaved;

  /// No description provided for @requiredField.
  ///
  /// In vi, this message translates to:
  /// **'Vui lòng nhập thông tin này.'**
  String get requiredField;

  /// No description provided for @notAvailable.
  ///
  /// In vi, this message translates to:
  /// **'Tính năng này chưa kết nối backend. Không có thay đổi thật nào được gửi.'**
  String get notAvailable;

  /// No description provided for @draftHint.
  ///
  /// In vi, this message translates to:
  /// **'Nhập bản nháp…'**
  String get draftHint;

  /// No description provided for @draftLabel.
  ///
  /// In vi, this message translates to:
  /// **'Bản nháp tin nhắn'**
  String get draftLabel;

  /// No description provided for @send.
  ///
  /// In vi, this message translates to:
  /// **'Gửi tin nhắn'**
  String get send;

  /// No description provided for @sendNotReady.
  ///
  /// In vi, this message translates to:
  /// **'Đây là bản xem trước. Gửi tin và ảnh sẽ khả dụng khi kết nối backend.'**
  String get sendNotReady;

  /// No description provided for @attachment.
  ///
  /// In vi, this message translates to:
  /// **'Gửi ảnh'**
  String get attachment;

  /// No description provided for @showOriginal.
  ///
  /// In vi, this message translates to:
  /// **'Xem bản gốc'**
  String get showOriginal;

  /// No description provided for @hideOriginal.
  ///
  /// In vi, this message translates to:
  /// **'Ẩn bản gốc'**
  String get hideOriginal;

  /// No description provided for @translatedFromJapanese.
  ///
  /// In vi, this message translates to:
  /// **'Bản dịch minh họa từ tiếng Nhật'**
  String get translatedFromJapanese;

  /// No description provided for @today.
  ///
  /// In vi, this message translates to:
  /// **'Hôm nay'**
  String get today;

  /// No description provided for @conversationDetails.
  ///
  /// In vi, this message translates to:
  /// **'Chi tiết cuộc trò chuyện'**
  String get conversationDetails;

  /// No description provided for @follow.
  ///
  /// In vi, this message translates to:
  /// **'Theo dõi'**
  String get follow;

  /// No description provided for @peopleHint.
  ///
  /// In vi, this message translates to:
  /// **'Tìm theo tên hoặc username'**
  String get peopleHint;

  /// No description provided for @theme.
  ///
  /// In vi, this message translates to:
  /// **'Giao diện'**
  String get theme;

  /// No description provided for @darkTheme.
  ///
  /// In vi, this message translates to:
  /// **'Tối'**
  String get darkTheme;

  /// No description provided for @lightTheme.
  ///
  /// In vi, this message translates to:
  /// **'Sáng'**
  String get lightTheme;

  /// No description provided for @systemTheme.
  ///
  /// In vi, this message translates to:
  /// **'Theo hệ thống'**
  String get systemTheme;

  /// No description provided for @settingsExplanation.
  ///
  /// In vi, this message translates to:
  /// **'Ngôn ngữ giao diện chỉ đổi menu và nút; tên, hồ sơ và nội dung tin luôn giữ nguyên.'**
  String get settingsExplanation;

  /// No description provided for @receiveExplanation.
  ///
  /// In vi, this message translates to:
  /// **'Thay đổi ngôn ngữ nhận tin cần backend xác nhận và chỉ áp dụng cho tin mới. Bản xem trước chưa thay đổi thiết lập này.'**
  String get receiveExplanation;

  /// No description provided for @emptyChat.
  ///
  /// In vi, this message translates to:
  /// **'Chọn một cuộc trò chuyện để bắt đầu.'**
  String get emptyChat;

  /// No description provided for @tryAgain.
  ///
  /// In vi, this message translates to:
  /// **'Thử lại'**
  String get tryAgain;

  /// No description provided for @pageNotFound.
  ///
  /// In vi, this message translates to:
  /// **'Không tìm thấy trang này.'**
  String get pageNotFound;

  /// No description provided for @goHome.
  ///
  /// In vi, this message translates to:
  /// **'Về trang chủ'**
  String get goHome;

  /// No description provided for @logoutTitle.
  ///
  /// In vi, this message translates to:
  /// **'Đăng xuất bản xem trước?'**
  String get logoutTitle;

  /// No description provided for @logoutExplanation.
  ///
  /// In vi, this message translates to:
  /// **'Hồ sơ chỉnh sửa, tìm kiếm và bản nháp trong phiên demo sẽ được xóa khỏi bộ nhớ.'**
  String get logoutExplanation;

  /// No description provided for @cancel.
  ///
  /// In vi, this message translates to:
  /// **'Hủy'**
  String get cancel;

  /// No description provided for @unreadCount.
  ///
  /// In vi, this message translates to:
  /// **'{count} tin chưa đọc'**
  String unreadCount(int count);

  /// No description provided for @previewProfile.
  ///
  /// In vi, this message translates to:
  /// **'Hồ sơ minh họa'**
  String get previewProfile;

  /// No description provided for @backendPending.
  ///
  /// In vi, this message translates to:
  /// **'Chưa tích hợp backend'**
  String get backendPending;

  /// No description provided for @close.
  ///
  /// In vi, this message translates to:
  /// **'Đóng'**
  String get close;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['en', 'ja', 'vi'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'en':
      return AppLocalizationsEn();
    case 'ja':
      return AppLocalizationsJa();
    case 'vi':
      return AppLocalizationsVi();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
