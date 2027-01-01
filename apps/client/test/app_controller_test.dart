import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:translated_client/app/app_controller.dart';
import 'package:translated_client/core/config/app_config.dart';
import 'package:translated_client/features/chat/demo_repository.dart';

void main() {
  test('production cannot receive fixture repository', () {
    expect(
      () => AppController(
        config: AppConfig.parse(
          environment: 'production',
          demo: false,
          apiUrl: 'https://api.example.test',
        ),
        repository: const DemoRepository(),
      ),
      throwsArgumentError,
    );
  });
  test(
    'sign out clears profile and query before entering next demo session',
    () {
      final state = AppController(
        config: AppConfig.parse(environment: 'test', demo: true),
        repository: const DemoRepository(),
      );
      state.updatePreviewProfile('Changed', 'changed', 'Session only');
      state.search('private search');
      state.endDemo();
      expect(state.conversations, isEmpty);
      expect(state.people, isEmpty);
      expect(state.searchQuery, isEmpty);
      state.enterDemo();
      expect(state.displayName, 'Minh Anh');
      expect(state.bio, isNot('Session only'));
      state.setLocale(const Locale('fr'));
      expect(state.locale.languageCode, 'vi');
      state.setLocale(const Locale('ja'));
      expect(state.receiveLanguage, 'vi');
      state.dispose();
    },
  );
}
