import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoIcons;
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../app/app_controller.dart';
import '../../l10n/generated/app_localizations.dart';
import '../theme/app_theme.dart';

extension AppStrings on BuildContext {
  AppLocalizations get l => AppLocalizations.of(this);
}

class Brand extends StatelessWidget {
  const Brand({super.key, this.small = false});
  final bool small;
  @override
  Widget build(BuildContext context) => Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      Icon(CupertinoIcons.chat_bubble_2, size: small ? 27 : 32),
      const SizedBox(width: 10),
      Flexible(
        child: FittedBox(
          fit: BoxFit.scaleDown,
          alignment: Alignment.centerLeft,
          child: Text(
            'Translated',
            textScaler: TextScaler.noScaling,
            style: TextStyle(
              fontSize: small ? 20 : 23,
              fontWeight: FontWeight.w700,
              letterSpacing: -.7,
            ),
          ),
        ),
      ),
    ],
  );
}

class PersonAvatar extends StatelessWidget {
  const PersonAvatar(this.initials, {super.key, this.size = 44});
  final String initials;
  final double size;
  @override
  Widget build(BuildContext context) => ExcludeSemantics(
    child: Container(
      width: size,
      height: size,
      alignment: Alignment.center,
      decoration: BoxDecoration(
        shape: BoxShape.circle,
        color: Theme.of(context).colorScheme.surfaceContainerHighest,
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Text(
        initials,
        textScaler: TextScaler.noScaling,
        style: TextStyle(fontSize: size * .31, fontWeight: FontWeight.w600),
      ),
    ),
  );
}

class CountBadge extends StatelessWidget {
  const CountBadge(this.count, {super.key});
  final int count;
  @override
  Widget build(BuildContext context) => Semantics(
    label: context.l.unreadCount(count),
    child: ExcludeSemantics(
      child: Container(
        constraints: const BoxConstraints(minWidth: 25, minHeight: 25),
        padding: const EdgeInsets.symmetric(horizontal: 7, vertical: 3),
        decoration: BoxDecoration(
          color: AppTheme.red,
          borderRadius: BorderRadius.circular(20),
        ),
        child: Text(
          '$count',
          textAlign: TextAlign.center,
          textScaler: TextScaler.noScaling,
          style: const TextStyle(
            color: Colors.white,
            fontSize: 12,
            fontWeight: FontWeight.w700,
          ),
        ),
      ),
    ),
  );
}

class Panel extends StatelessWidget {
  const Panel({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(20),
  });
  final Widget child;
  final EdgeInsetsGeometry padding;
  @override
  Widget build(BuildContext context) => Container(
    padding: padding,
    decoration: BoxDecoration(
      color: Theme.of(context).colorScheme.surface,
      borderRadius: BorderRadius.circular(14),
      border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
    ),
    child: child,
  );
}

class LanguageMenu extends StatelessWidget {
  const LanguageMenu(this.controller, {super.key});
  final AppController controller;
  @override
  Widget build(BuildContext context) {
    final labels = {'vi': 'Tiếng Việt', 'en': 'English', 'ja': '日本語'};
    return PopupMenuButton<String>(
      tooltip: context.l.interfaceLanguage,
      onSelected: (value) => controller.setLocale(Locale(value)),
      itemBuilder: (context) => labels.entries
          .map(
            (entry) => CheckedPopupMenuItem(
              value: entry.key,
              checked: controller.locale.languageCode == entry.key,
              child: Text(entry.value),
            ),
          )
          .toList(),
      child: Container(
        constraints: const BoxConstraints(minHeight: 48),
        padding: const EdgeInsets.symmetric(horizontal: 12),
        decoration: BoxDecoration(
          border: Border.all(
            color: Theme.of(context).colorScheme.outlineVariant,
          ),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(CupertinoIcons.globe, size: 20),
            const SizedBox(width: 8),
            Text(labels[controller.locale.languageCode]!),
            const SizedBox(width: 6),
            const Icon(CupertinoIcons.chevron_down, size: 12),
          ],
        ),
      ),
    );
  }
}

class DemoBanner extends StatelessWidget {
  const DemoBanner({super.key});
  @override
  Widget build(BuildContext context) => Container(
    key: const Key('demo-banner'),
    width: double.infinity,
    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
    decoration: BoxDecoration(
      border: Border(
        bottom: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
      ),
    ),
    child: Text(
      context.l.demoNotice,
      style: TextStyle(
        fontSize: 12,
        color: Theme.of(context).colorScheme.onSurfaceVariant,
      ),
    ),
  );
}

void showUnavailable(BuildContext context) {
  ScaffoldMessenger.of(
    context,
  ).showSnackBar(SnackBar(content: Text(context.l.notAvailable)));
}

Future<void> leavePreview(
  BuildContext context,
  AppController state, {
  bool switchAccount = false,
}) async {
  final confirmed = await showDialog<bool>(
    context: context,
    builder: (context) => AlertDialog(
      title: Text(
        switchAccount ? context.l.switchAccount : context.l.logoutTitle,
      ),
      content: Text(context.l.logoutExplanation),
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(context, false),
          child: Text(context.l.cancel),
        ),
        FilledButton(
          onPressed: () => Navigator.pop(context, true),
          child: Text(
            switchAccount ? context.l.switchAccount : context.l.logout,
          ),
        ),
      ],
    ),
  );
  if (confirmed == true) state.endDemo();
}

class AccountActions extends StatelessWidget {
  const AccountActions(this.controller, {super.key});
  final AppController controller;
  @override
  Widget build(BuildContext context) => Column(
    children: [
      ListTile(
        leading: const Icon(CupertinoIcons.arrow_right_arrow_left, size: 22),
        title: Text(context.l.switchAccount),
        onTap: () => leavePreview(context, controller, switchAccount: true),
      ),
      ListTile(
        leading: const Icon(CupertinoIcons.square_arrow_right, size: 22),
        title: Text(context.l.logout),
        onTap: () => leavePreview(context, controller),
      ),
    ],
  );
}

class ProfileLink extends StatelessWidget {
  const ProfileLink(this.controller, {super.key, this.showEdit = false});
  final AppController controller;
  final bool showEdit;
  @override
  Widget build(BuildContext context) => ListTile(
    contentPadding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
    leading: const PersonAvatar('MA'),
    title: Text(controller.displayName, maxLines: 2),
    subtitle: Text(
      showEdit ? context.l.updateProfile : '@${controller.username}',
    ),
    trailing: const Icon(CupertinoIcons.chevron_right, size: 16),
    onTap: () => context.go('/profile'),
  );
}
