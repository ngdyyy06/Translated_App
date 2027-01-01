import 'package:flutter_localizations/flutter_localizations.dart'
    show GlobalWidgetsLocalizations;
import 'package:cupertino_ui/cupertino_ui.dart'
    show GlobalCupertinoLocalizations;
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../core/theme/app_theme.dart';
import '../core/widgets/app_widgets.dart';
import '../features/auth/login_page.dart';
import '../features/chat/chat_pages.dart';
import '../features/home/home_page.dart';
import '../features/people/people_page.dart';
import '../features/profile/profile_page.dart';
import '../features/settings/settings_page.dart';
import '../l10n/generated/app_localizations.dart';
import 'app_controller.dart';
import 'app_shell.dart';

class TranslatedApp extends StatefulWidget {
  const TranslatedApp({super.key, required this.controller, this.builder});
  final AppController controller;
  final TransitionBuilder? builder;
  @override
  State<TranslatedApp> createState() => _TranslatedAppState();
}

class _TranslatedAppState extends State<TranslatedApp> {
  late final GoRouter router = GoRouter(
    initialLocation: '/',
    refreshListenable: widget.controller,
    redirect: (context, state) {
      if (!widget.controller.demoActive && state.uri.path != '/login') {
        return '/login';
      }
      return null;
    },
    routes: [
      GoRoute(path: '/login', builder: (_, _) => LoginPage(widget.controller)),
      ShellRoute(
        builder: (_, state, child) =>
            AppShell(widget.controller, location: state.uri.path, child: child),
        routes: [
          GoRoute(path: '/', builder: (_, _) => HomePage(widget.controller)),
          GoRoute(
            path: '/messages',
            builder: (_, _) => ConversationPage(widget.controller),
          ),
          GoRoute(
            path: '/chat/:id',
            builder: (_, state) => ChatPage(
              widget.controller,
              personId: state.pathParameters['id']!,
            ),
          ),
          GoRoute(
            path: '/people',
            builder: (_, _) => PeoplePage(widget.controller),
          ),
          GoRoute(
            path: '/following',
            builder: (_, _) =>
                PeoplePage(widget.controller, kind: PeopleKind.following),
          ),
          GoRoute(
            path: '/followers',
            builder: (_, _) =>
                PeoplePage(widget.controller, kind: PeopleKind.followers),
          ),
          GoRoute(
            path: '/profile',
            builder: (_, _) => ProfilePage(widget.controller),
          ),
          GoRoute(
            path: '/onboarding',
            builder: (_, _) => ProfilePage(widget.controller, onboarding: true),
          ),
          GoRoute(
            path: '/settings',
            builder: (_, _) => SettingsPage(widget.controller),
          ),
        ],
      ),
    ],
    errorBuilder: (context, state) => Scaffold(
      body: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(context.l.pageNotFound),
            const SizedBox(height: 16),
            FilledButton(
              onPressed: () => context.go('/'),
              child: Text(context.l.goHome),
            ),
          ],
        ),
      ),
    ),
  );
  @override
  void dispose() {
    router.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ListenableBuilder(
    listenable: widget.controller,
    builder: (_, _) => MaterialApp.router(
      title: 'Translated',
      debugShowCheckedModeBanner: false,
      routerConfig: router,
      locale: widget.controller.locale,
      localizationsDelegates: [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ],
      supportedLocales: AppLocalizations.supportedLocales,
      theme: AppTheme.create(Brightness.light),
      darkTheme: AppTheme.create(Brightness.dark),
      themeMode: widget.controller.themeMode,
      builder: widget.builder,
    ),
  );
}
