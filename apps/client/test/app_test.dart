import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:translated_client/app/app.dart';
import 'package:translated_client/app/app_controller.dart';
import 'package:translated_client/core/config/app_config.dart';
import 'package:translated_client/features/chat/demo_repository.dart';

AppController controller() => AppController(
  config: AppConfig.parse(environment: 'development', demo: true),
  repository: const DemoRepository(),
);

Future<void> mount(
  WidgetTester tester,
  AppController state, {
  Size size = const Size(1440, 1000),
  double scale = 1,
}) async {
  tester.view.physicalSize = size;
  tester.view.devicePixelRatio = 1;
  addTearDown(() {
    tester.view.resetPhysicalSize();
    tester.view.resetDevicePixelRatio();
  });
  await tester.pumpWidget(
    TranslatedApp(
      controller: state,
      builder: (context, child) => MediaQuery(
        data: MediaQuery.of(
          context,
        ).copyWith(textScaler: TextScaler.linear(scale)),
        child: child!,
      ),
    ),
  );
  await tester.pumpAndSettle();
}

void main() {
  testWidgets('approved home and localization preserve user content', (
    tester,
  ) async {
    final state = controller();
    await mount(tester, state);
    expect(find.text('Trang chủ'), findsWidgets);
    expect(find.text('Yuki Tanaka'), findsOneWidget);
    expect(find.text('Hẹn gặp bạn vào ngày mai nhé!'), findsOneWidget);
    expect(find.byKey(const Key('demo-banner')), findsOneWidget);
    state.setLocale(const Locale('en'));
    await tester.pumpAndSettle();
    expect(find.text('Home'), findsWidgets);
    expect(find.text('Hẹn gặp bạn vào ngày mai nhé!'), findsOneWidget);
    expect(state.receiveLanguage, 'vi');
    state.setLocale(const Locale('ja'));
    await tester.pumpAndSettle();
    expect(find.text('ホーム'), findsWidgets);
    expect(find.text('Yuki Tanaka'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
  for (final width in [320.0, 390.0, 768.0, 1440.0]) {
    testWidgets('home adapts at $width px and large text', (tester) async {
      await mount(tester, controller(), size: Size(width, 1100), scale: 1.5);
      expect(find.byKey(const Key('home-page')), findsOneWidget);
      expect(tester.takeException(), isNull);
      await tester.pumpWidget(const SizedBox.shrink());
      tester.view.resetPhysicalSize();
      tester.view.resetDevicePixelRatio();
    });
  }
  testWidgets('chat route and logout clear demo session and draft', (
    tester,
  ) async {
    final state = controller();
    await mount(tester, state);
    await tester.tap(find.byKey(const Key('conversation-yuki')));
    await tester.pumpAndSettle();
    expect(find.byKey(const Key('chat-page')), findsOneWidget);
    await tester.enterText(
      find.byKey(const Key('chat-draft')),
      'a private draft',
    );
    await tester.ensureVisible(find.text('Đăng xuất'));
    await tester.tap(find.text('Đăng xuất'));
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, 'Đăng xuất'));
    await tester.pumpAndSettle();
    expect(find.byKey(const Key('login-page')), findsOneWidget);
    expect(find.text('a private draft'), findsNothing);
    expect(state.searchQuery, isEmpty);
  });
  testWidgets('non-demo configuration has no demo identity or login fallback', (
    tester,
  ) async {
    final state = AppController(
      config: AppConfig.parse(
        environment: 'production',
        demo: false,
        apiUrl: 'https://api.example.test',
      ),
    );
    await mount(tester, state);
    expect(find.byKey(const Key('login-page')), findsOneWidget);
    expect(find.byKey(const Key('enter-demo')), findsNothing);
    expect(find.text('Minh Anh'), findsNothing);
  });

  testWidgets('settings theme and follower routes remain usable', (
    tester,
  ) async {
    final state = controller();
    await mount(tester, state);
    await tester.tap(find.text('Cài đặt'));
    await tester.pumpAndSettle();
    expect(find.text('Ngôn ngữ giao diện'), findsOneWidget);
    await tester.tap(find.text('Sáng'));
    await tester.pumpAndSettle();
    expect(state.themeMode, ThemeMode.light);
    expect(tester.takeException(), isNull);
    await tester.tap(find.text('Người theo dõi'));
    await tester.pumpAndSettle();
    expect(find.text('Yuki Tanaka'), findsOneWidget);
    await tester.tap(find.text('Theo dõi').first);
    await tester.pumpAndSettle();
    expect(find.textContaining('Không có thay đổi thật'), findsOneWidget);
    expect(tester.takeException(), isNull);
  });
}
