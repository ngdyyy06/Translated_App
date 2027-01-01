import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoIcons;
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import '../../app/app_controller.dart';
import '../../core/widgets/app_widgets.dart';

class LoginPage extends StatelessWidget {
  const LoginPage(this.controller, {super.key});
  final AppController controller;
  @override
  Widget build(BuildContext context) => Scaffold(
    key: const Key('login-page'),
    body: SafeArea(
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(24),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Wrap(
                  alignment: WrapAlignment.spaceBetween,
                  spacing: 12,
                  runSpacing: 16,
                  children: [const Brand(), LanguageMenu(controller)],
                ),
                const SizedBox(height: 54),
                Text(
                  context.l.accountTitle,
                  style: Theme.of(context).textTheme.headlineLarge,
                ),
                const SizedBox(height: 14),
                Text(context.l.accountDescription),
                const SizedBox(height: 32),
                OutlinedButton.icon(
                  onPressed: null,
                  icon: const Icon(CupertinoIcons.person_crop_circle),
                  label: Text(context.l.googleLogin),
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: null,
                  icon: const Icon(CupertinoIcons.device_phone_portrait),
                  label: Text(context.l.phoneLogin),
                ),
                const SizedBox(height: 18),
                Text(
                  context.l.authNotReady,
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
                if (controller.config.demoEnabled) ...[
                  const SizedBox(height: 32),
                  FilledButton(
                    key: const Key('enter-demo'),
                    onPressed: () {
                      controller.enterDemo();
                      context.go('/onboarding');
                    },
                    child: Text(context.l.enterDemo),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    context.l.demoNotice,
                    style: TextStyle(
                      fontSize: 12,
                      color: Theme.of(context).colorScheme.onSurfaceVariant,
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ),
    ),
  );
}
