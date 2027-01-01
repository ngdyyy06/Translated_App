import 'package:flutter/widgets.dart';
import 'package:material_ui/material_ui.dart' show ThemeMode;

import '../core/config/app_config.dart';
import '../features/chat/demo_repository.dart';

class AppController extends ChangeNotifier {
  AppController({required this.config, ConversationRepository? repository})
    : _repository = repository,
      _demoActive = config.demoEnabled {
    if (config.demoEnabled && repository == null) {
      throw ArgumentError('A demo repository must be explicitly supplied.');
    }
    if (!config.demoEnabled && repository != null) {
      throw ArgumentError(
        'Fixture repositories are forbidden outside demo mode.',
      );
    }
  }
  final AppConfig config;
  final ConversationRepository? _repository;
  bool _demoActive;
  bool get demoActive => _demoActive;
  Locale locale = const Locale('vi');
  ThemeMode themeMode = ThemeMode.dark;
  String get receiveLanguage => 'vi';
  String displayName = 'Minh Anh';
  String username = 'minhanh';
  String bio = 'Một lời chào, gần nhau hơn.';
  String searchQuery = '';

  List<DemoConversation> get conversations =>
      _demoActive ? _repository!.conversations : const [];
  List<DemoPerson> get people => _demoActive ? _repository!.people : const [];

  void setLocale(Locale value) {
    if (!{'vi', 'en', 'ja'}.contains(value.languageCode)) return;
    locale = value;
    notifyListeners();
  }

  void setTheme(ThemeMode value) {
    themeMode = value;
    notifyListeners();
  }

  void search(String value) {
    searchQuery = value;
    notifyListeners();
  }

  void updatePreviewProfile(String name, String handle, String about) {
    if (!_demoActive) return;
    displayName = name;
    username = handle;
    bio = about;
    notifyListeners();
  }

  void endDemo() {
    _demoActive = false;
    _resetProfile();
    notifyListeners();
  }

  void enterDemo() {
    if (!config.demoEnabled) throw StateError('Preview is unavailable.');
    _resetProfile();
    _demoActive = true;
    notifyListeners();
  }

  void _resetProfile() {
    displayName = 'Minh Anh';
    username = 'minhanh';
    bio = 'Một lời chào, gần nhau hơn.';
    searchQuery = '';
  }
}
