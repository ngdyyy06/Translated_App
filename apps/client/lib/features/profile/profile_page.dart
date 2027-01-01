import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import '../../app/app_controller.dart';
import '../../core/widgets/app_widgets.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage(this.controller, {super.key, this.onboarding = false});
  final AppController controller;
  final bool onboarding;
  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  final form = GlobalKey<FormState>();
  late final name = TextEditingController(text: widget.controller.displayName);
  late final username = TextEditingController(text: widget.controller.username);
  late final bio = TextEditingController(text: widget.controller.bio);
  @override
  void dispose() {
    name.dispose();
    username.dispose();
    bio.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      Align(
        alignment: Alignment.topCenter,
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 640),
          child: Form(
            key: form,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  widget.onboarding ? context.l.onboarding : context.l.profile,
                  style: Theme.of(context).textTheme.headlineMedium,
                ),
                const SizedBox(height: 24),
                const Center(child: PersonAvatar('MA', size: 80)),
                const SizedBox(height: 16),
                Text(context.l.localOnly),
                const SizedBox(height: 24),
                TextFormField(
                  controller: name,
                  decoration: InputDecoration(labelText: context.l.displayName),
                  validator: (value) => value == null || value.trim().isEmpty
                      ? context.l.requiredField
                      : null,
                ),
                const SizedBox(height: 18),
                TextFormField(
                  controller: username,
                  decoration: InputDecoration(labelText: context.l.username),
                  validator: (value) => value == null || value.trim().isEmpty
                      ? context.l.requiredField
                      : null,
                ),
                const SizedBox(height: 18),
                TextFormField(
                  controller: bio,
                  minLines: 3,
                  maxLines: 6,
                  decoration: InputDecoration(labelText: context.l.bio),
                ),
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: () {
                    if (!form.currentState!.validate()) return;
                    widget.controller.updatePreviewProfile(
                      name.text,
                      username.text,
                      bio.text,
                    );
                    if (widget.onboarding) {
                      context.go('/');
                    } else {
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text(context.l.profileSaved)),
                      );
                    }
                  },
                  child: Text(
                    widget.onboarding
                        ? context.l.continueLabel
                        : context.l.savePreview,
                  ),
                ),
                const SizedBox(height: 16),
                OutlinedButton(
                  onPressed: () => context.go('/settings'),
                  child: Text(context.l.settings),
                ),
                if (!widget.onboarding) ...[
                  const SizedBox(height: 24),
                  AccountActions(widget.controller),
                ],
              ],
            ),
          ),
        ),
      ),
    ],
  );
}
