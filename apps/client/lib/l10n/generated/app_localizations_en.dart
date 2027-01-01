// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appName => 'Translated';

  @override
  String get home => 'Home';

  @override
  String get messages => 'Messages';

  @override
  String get findPeople => 'Find people';

  @override
  String get following => 'Following';

  @override
  String get followers => 'Followers';

  @override
  String get profile => 'Profile';

  @override
  String get personal => 'Me';

  @override
  String get settings => 'Settings';

  @override
  String get openChat => 'Open messages';

  @override
  String get findToFollow => 'Find people to follow';

  @override
  String get switchAccount => 'Switch account';

  @override
  String get logout => 'Sign out';

  @override
  String get searchHint => 'Find people or conversations';

  @override
  String get searchLabel => 'Search';

  @override
  String greeting(String name) {
    return 'Hello, $name.';
  }

  @override
  String get welcome => 'Who would you like to talk to today?';

  @override
  String get recent => 'Recent';

  @override
  String get unread => 'Unread';

  @override
  String get conversations => 'Conversations';

  @override
  String get viewAll => 'View all';

  @override
  String get updateProfile => 'Edit profile';

  @override
  String get languageTitle => 'Conversations in your language';

  @override
  String get languageDescription =>
      'See a translation or the original in your conversation.';

  @override
  String get receiveLanguage => 'Message language';

  @override
  String get interfaceLanguage => 'Interface language';

  @override
  String get change => 'Change';

  @override
  String get demoNotice => 'Preview · Sample data · No real account connected';

  @override
  String get demoShort => 'Sample data';

  @override
  String get vietnamese => 'Vietnamese';

  @override
  String get english => 'English';

  @override
  String get japanese => 'Japanese';

  @override
  String get noResults => 'No results found.';

  @override
  String get noUnread => 'No unread conversations in this sample.';

  @override
  String get demoTime => 'Yesterday';

  @override
  String get back => 'Back';

  @override
  String get accountTitle => 'Your place to connect';

  @override
  String get accountDescription =>
      'Private conversations, translations and original messages.';

  @override
  String get googleLogin => 'Continue with Google';

  @override
  String get phoneLogin => 'Sign in with phone number';

  @override
  String get authNotReady =>
      'Real sign-in will be available after authentication is integrated.';

  @override
  String get enterDemo => 'Explore the preview';

  @override
  String get onboarding => 'Set up your profile';

  @override
  String get displayName => 'Display name';

  @override
  String get username => 'Username';

  @override
  String get bio => 'About you';

  @override
  String get continueLabel => 'Continue';

  @override
  String get savePreview => 'Save in preview';

  @override
  String get localOnly =>
      'Changes are kept only in this preview session\'s memory.';

  @override
  String get profileSaved => 'Sample profile updated on this device.';

  @override
  String get requiredField => 'Please complete this field.';

  @override
  String get notAvailable =>
      'This feature is not connected to the backend. No real changes were sent.';

  @override
  String get draftHint => 'Write a draft…';

  @override
  String get draftLabel => 'Message draft';

  @override
  String get send => 'Send message';

  @override
  String get sendNotReady =>
      'This is a preview. Sending messages and images needs the backend connection.';

  @override
  String get attachment => 'Send an image';

  @override
  String get showOriginal => 'Show original';

  @override
  String get hideOriginal => 'Hide original';

  @override
  String get translatedFromJapanese => 'Sample translation from Japanese';

  @override
  String get today => 'Today';

  @override
  String get conversationDetails => 'Conversation details';

  @override
  String get follow => 'Follow';

  @override
  String get peopleHint => 'Search by name or username';

  @override
  String get theme => 'Appearance';

  @override
  String get darkTheme => 'Dark';

  @override
  String get lightTheme => 'Light';

  @override
  String get systemTheme => 'System';

  @override
  String get settingsExplanation =>
      'Interface language changes menus and buttons only. Names, profiles and message content stay unchanged.';

  @override
  String get receiveExplanation =>
      'Changing the message language needs backend confirmation and applies only to new messages. This preview does not change that setting.';

  @override
  String get emptyChat => 'Choose a conversation to get started.';

  @override
  String get tryAgain => 'Try again';

  @override
  String get pageNotFound => 'This page could not be found.';

  @override
  String get goHome => 'Go home';

  @override
  String get logoutTitle => 'Leave the preview?';

  @override
  String get logoutExplanation =>
      'Edited profile, searches and drafts in this demo session will be cleared from memory.';

  @override
  String get cancel => 'Cancel';

  @override
  String unreadCount(int count) {
    return '$count unread messages';
  }

  @override
  String get previewProfile => 'Sample profile';

  @override
  String get backendPending => 'Backend integration pending';

  @override
  String get close => 'Close';
}
