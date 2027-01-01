import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoIcons;
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import '../core/theme/app_theme.dart';
import '../core/widgets/app_widgets.dart';
import 'app_controller.dart';

class AppShell extends StatelessWidget {
  const AppShell(
    this.controller, {
    super.key,
    required this.location,
    required this.child,
  });
  final AppController controller;
  final String location;
  final Widget child;
  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final wide = constraints.maxWidth >= 1100;
      return Scaffold(
        body: SafeArea(
          child: Row(
            children: [
              if (wide)
                SizedBox(width: 240, child: _Sidebar(controller, location)),
              Expanded(
                child: Column(
                  children: [
                    Padding(
                      padding: EdgeInsets.symmetric(
                        horizontal: wide ? 28 : 16,
                        vertical: 14,
                      ),
                      child: wide
                          ? Row(
                              children: [
                                Expanded(
                                  child: TextFormField(
                                    initialValue: controller.searchQuery,
                                    onChanged: controller.search,
                                    decoration: InputDecoration(
                                      hintText: context.l.searchHint,
                                      prefixIcon: const Icon(
                                        CupertinoIcons.search,
                                        size: 22,
                                      ),
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 24),
                                LanguageMenu(controller),
                                const SizedBox(width: 16),
                                IconButton(
                                  tooltip: context.l.settings,
                                  onPressed: () => context.go('/settings'),
                                  icon: const Icon(
                                    CupertinoIcons.gear_alt,
                                    size: 22,
                                  ),
                                ),
                              ],
                            )
                          : Wrap(
                              alignment: WrapAlignment.spaceBetween,
                              crossAxisAlignment: WrapCrossAlignment.center,
                              spacing: 12,
                              runSpacing: 8,
                              children: [
                                const Brand(small: true),
                                LanguageMenu(controller),
                              ],
                            ),
                    ),
                    const DemoBanner(),
                    Expanded(child: child),
                  ],
                ),
              ),
            ],
          ),
        ),
        bottomNavigationBar: wide ? null : _BottomNav(location),
      );
    },
  );
}

class _Sidebar extends StatelessWidget {
  const _Sidebar(this.controller, this.location);
  final AppController controller;
  final String location;
  @override
  Widget build(BuildContext context) {
    final colors = Theme.of(context).colorScheme;
    final items = [
      ('/', context.l.home, CupertinoIcons.house),
      ('/messages', context.l.messages, CupertinoIcons.chat_bubble),
      ('/people', context.l.findPeople, CupertinoIcons.search),
      ('/following', context.l.following, CupertinoIcons.person_badge_plus),
      ('/followers', context.l.followers, CupertinoIcons.person_2),
      ('/profile', context.l.profile, CupertinoIcons.person),
      ('/settings', context.l.settings, CupertinoIcons.gear_alt),
    ];
    return Material(
      color: Theme.of(context).brightness == Brightness.dark
          ? const Color(0xFF090A0C)
          : Colors.white,
      shape: Border(right: BorderSide(color: colors.outlineVariant)),
      child: LayoutBuilder(
        builder: (context, constraints) => SingleChildScrollView(
          child: ConstrainedBox(
            constraints: BoxConstraints(minHeight: constraints.maxHeight),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 26),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Padding(
                    padding: EdgeInsets.only(left: 8),
                    child: Brand(),
                  ),
                  const SizedBox(height: 36),
                  FilledButton.icon(
                    onPressed: () => context.go('/messages'),
                    icon: const Icon(CupertinoIcons.chat_bubble, size: 22),
                    label: Text(context.l.openChat),
                  ),
                  const SizedBox(height: 24),
                  for (final item in items) ...[
                    Semantics(
                      selected: location == item.$1,
                      child: Material(
                        color: location == item.$1
                            ? colors.onSurface.withValues(alpha: .08)
                            : Colors.transparent,
                        borderRadius: BorderRadius.circular(10),
                        child: ListTile(
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 12,
                          ),
                          leading: Icon(
                            item.$3,
                            size: 23,
                            color: location == item.$1
                                ? AppTheme.softRed
                                : null,
                          ),
                          title: Text(item.$2),
                          trailing: item.$1 == '/messages'
                              ? const CountBadge(3)
                              : null,
                          onTap: () => context.go(item.$1),
                        ),
                      ),
                    ),
                    const SizedBox(height: 6),
                  ],
                  SizedBox(
                    height: (constraints.maxHeight - 900).clamp(26, 200),
                  ),
                  const Divider(),
                  ProfileLink(controller),
                  AccountActions(controller),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _BottomNav extends StatelessWidget {
  const _BottomNav(this.location);
  final String location;
  @override
  Widget build(BuildContext context) {
    final selected = location == '/'
        ? 0
        : location.startsWith('/messages') || location.startsWith('/chat')
        ? 1
        : 2;
    final items = [
      ('/', context.l.home, CupertinoIcons.house),
      ('/messages', context.l.messages, CupertinoIcons.chat_bubble),
      ('/profile', context.l.personal, CupertinoIcons.person),
    ];
    return DecoratedBox(
      decoration: BoxDecoration(
        color: Theme.of(context).scaffoldBackgroundColor,
        border: Border(
          top: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
        ),
      ),
      child: SafeArea(
        top: false,
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            for (var i = 0; i < items.length; i++)
              Expanded(
                child: Semantics(
                  selected: selected == i,
                  button: true,
                  child: InkWell(
                    onTap: () => context.go(items[i].$1),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 8,
                        vertical: 12,
                      ),
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          Icon(
                            items[i].$3,
                            size: 25,
                            color: selected == i
                                ? Theme.of(context).colorScheme.primary
                                : null,
                          ),
                          const SizedBox(height: 5),
                          Text(
                            items[i].$2,
                            textAlign: TextAlign.center,
                            style: TextStyle(
                              fontSize: 12,
                              color: selected == i
                                  ? Theme.of(context).colorScheme.primary
                                  : null,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
