import 'package:material_ui/material_ui.dart';
import '../../app/app_controller.dart';
import '../../core/widgets/app_widgets.dart';

class SettingsPage extends StatelessWidget {
  const SettingsPage(this.controller, {super.key});
  final AppController controller;
  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      Text(
        context.l.settings,
        style: Theme.of(context).textTheme.headlineMedium,
      ),
      const SizedBox(height: 24),
      Panel(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              context.l.interfaceLanguage,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            LanguageMenu(controller),
            const SizedBox(height: 16),
            Text(context.l.settingsExplanation),
          ],
        ),
      ),
      const SizedBox(height: 20),
      Panel(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              context.l.theme,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            Wrap(
              spacing: 10,
              runSpacing: 10,
              children: [
                for (final item in [
                  (ThemeMode.dark, context.l.darkTheme),
                  (ThemeMode.light, context.l.lightTheme),
                  (ThemeMode.system, context.l.systemTheme),
                ])
                  ChoiceChip(
                    label: Text(item.$2),
                    selected: controller.themeMode == item.$1,
                    onSelected: (_) => controller.setTheme(item.$1),
                  ),
              ],
            ),
          ],
        ),
      ),
      const SizedBox(height: 20),
      Panel(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              context.l.receiveLanguage,
              style: Theme.of(context).textTheme.titleLarge,
            ),
            const SizedBox(height: 12),
            Text(context.l.vietnamese),
            const SizedBox(height: 12),
            Text(context.l.receiveExplanation),
          ],
        ),
      ),
    ],
  );
}
