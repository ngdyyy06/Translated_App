// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Japanese (`ja`).
class AppLocalizationsJa extends AppLocalizations {
  AppLocalizationsJa([String locale = 'ja']) : super(locale);

  @override
  String get appName => 'Translated';

  @override
  String get home => 'ホーム';

  @override
  String get messages => 'メッセージ';

  @override
  String get findPeople => 'ユーザーを探す';

  @override
  String get following => 'フォロー中';

  @override
  String get followers => 'フォロワー';

  @override
  String get profile => 'プロフィール';

  @override
  String get personal => 'マイページ';

  @override
  String get settings => '設定';

  @override
  String get openChat => 'チャットを開く';

  @override
  String get findToFollow => 'フォローする人を探す';

  @override
  String get switchAccount => 'アカウントを切り替え';

  @override
  String get logout => 'ログアウト';

  @override
  String get searchHint => 'ユーザーや会話を検索';

  @override
  String get searchLabel => '検索';

  @override
  String greeting(String name) {
    return 'こんにちは、$nameさん。';
  }

  @override
  String get welcome => '今日は誰と話しますか？';

  @override
  String get recent => '最近の会話';

  @override
  String get unread => '未読';

  @override
  String get conversations => '会話';

  @override
  String get viewAll => 'すべて見る';

  @override
  String get updateProfile => 'プロフィールを編集';

  @override
  String get languageTitle => '自分の言語で会話する';

  @override
  String get languageDescription => '会話の中で翻訳または原文を確認できます。';

  @override
  String get receiveLanguage => '受信メッセージの言語';

  @override
  String get interfaceLanguage => '表示言語';

  @override
  String get change => '変更';

  @override
  String get demoNotice => 'プレビュー · サンプルデータ · 実際のアカウントには未接続';

  @override
  String get demoShort => 'サンプルデータ';

  @override
  String get vietnamese => 'ベトナム語';

  @override
  String get english => '英語';

  @override
  String get japanese => '日本語';

  @override
  String get noResults => '検索結果がありません。';

  @override
  String get noUnread => 'このサンプルに未読の会話はありません。';

  @override
  String get demoTime => '昨日';

  @override
  String get back => '戻る';

  @override
  String get accountTitle => 'あなたの会話スペース';

  @override
  String get accountDescription => 'プライベートな会話、翻訳、そして原文。';

  @override
  String get googleLogin => 'Googleで続ける';

  @override
  String get phoneLogin => '電話番号でログイン';

  @override
  String get authNotReady => '認証サービスの統合後、実際のログインが利用可能になります。';

  @override
  String get enterDemo => 'プレビューを試す';

  @override
  String get onboarding => 'プロフィール設定';

  @override
  String get displayName => '表示名';

  @override
  String get username => 'ユーザー名';

  @override
  String get bio => '自己紹介';

  @override
  String get continueLabel => '続ける';

  @override
  String get savePreview => 'プレビューに保存';

  @override
  String get localOnly => '変更はこのプレビューのメモリ内だけに保存されます。';

  @override
  String get profileSaved => 'この端末のサンプルプロフィールを更新しました。';

  @override
  String get requiredField => 'この項目を入力してください。';

  @override
  String get notAvailable => 'この機能はバックエンドに未接続です。実際の変更は送信されていません。';

  @override
  String get draftHint => '下書きを入力…';

  @override
  String get draftLabel => 'メッセージの下書き';

  @override
  String get send => 'メッセージを送信';

  @override
  String get sendNotReady => 'プレビューです。メッセージや画像の送信にはバックエンド接続が必要です。';

  @override
  String get attachment => '画像を送信';

  @override
  String get showOriginal => '原文を表示';

  @override
  String get hideOriginal => '原文を隠す';

  @override
  String get translatedFromJapanese => '日本語からのサンプル翻訳';

  @override
  String get today => '今日';

  @override
  String get conversationDetails => '会話の詳細';

  @override
  String get follow => 'フォロー';

  @override
  String get peopleHint => '名前やユーザー名で検索';

  @override
  String get theme => '外観';

  @override
  String get darkTheme => 'ダーク';

  @override
  String get lightTheme => 'ライト';

  @override
  String get systemTheme => 'システム設定';

  @override
  String get settingsExplanation =>
      '表示言語はメニューとボタンだけを変更します。名前、プロフィール、メッセージ本文は変わりません。';

  @override
  String get receiveExplanation =>
      '受信言語の変更にはバックエンドの確認が必要で、新しいメッセージにのみ適用されます。このプレビューでは変更されません。';

  @override
  String get emptyChat => '会話を選択してください。';

  @override
  String get tryAgain => '再試行';

  @override
  String get pageNotFound => 'ページが見つかりません。';

  @override
  String get goHome => 'ホームへ';

  @override
  String get logoutTitle => 'プレビューを終了しますか？';

  @override
  String get logoutExplanation => 'このデモのプロフィール変更、検索、下書きをメモリから消去します。';

  @override
  String get cancel => 'キャンセル';

  @override
  String unreadCount(int count) {
    return '未読メッセージ $count 件';
  }

  @override
  String get previewProfile => 'サンプルプロフィール';

  @override
  String get backendPending => 'バックエンド未統合';

  @override
  String get close => '閉じる';
}
