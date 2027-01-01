import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoIcons;
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import '../../app/app_controller.dart';
import '../../core/widgets/app_widgets.dart';
import '../chat/demo_repository.dart';

class HomePage extends StatefulWidget {
  const HomePage(this.controller, {super.key});
  final AppController controller;
  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> {
  bool unreadOnly = false;
  @override
  Widget build(BuildContext context) => LayoutBuilder(
    builder: (context, constraints) {
      final desktop = constraints.maxWidth >= 860;
      final sideBySide =
          desktop && MediaQuery.textScalerOf(context).scale(1) < 1.4;
      final state = widget.controller;
      final query = state.searchQuery.toLowerCase();
      final conversations = state.conversations
          .where(
            (item) =>
                (!unreadOnly || item.unread > 0) &&
                '${item.person.name} ${item.person.username}'
                    .toLowerCase()
                    .contains(query),
          )
          .toList();
      final inbox = Panel(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Wrap(
              alignment: WrapAlignment.spaceBetween,
              crossAxisAlignment: WrapCrossAlignment.center,
              spacing: 8,
              children: [
                Text(
                  desktop ? context.l.conversations : context.l.recent,
                  style: Theme.of(context).textTheme.titleLarge,
                ),
                TextButton(
                  onPressed: () => context.go('/messages'),
                  child: Text(context.l.viewAll),
                ),
              ],
            ),
            const SizedBox(height: 8),
            if (conversations.isEmpty)
              Padding(
                padding: const EdgeInsets.all(24),
                child: Text(
                  unreadOnly ? context.l.noUnread : context.l.noResults,
                ),
              ),
            for (final item
                in (desktop ? conversations : conversations.take(2)))
              ConversationTile(item, selected: item.person.id == 'yuki'),
            if (desktop) ...[
              const SizedBox(height: 20),
              ReceiveLanguageStrip(state),
            ],
          ],
        ),
      );
      return SingleChildScrollView(
        key: const Key('home-page'),
        padding: EdgeInsets.all(desktop ? 28 : 16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text(
              context.l.home,
              style: Theme.of(context).textTheme.headlineLarge,
            ),
            const SizedBox(height: 8),
            Text(
              context.l.greeting(state.displayName),
              style: Theme.of(context).textTheme.bodyLarge,
            ),
            if (desktop)
              Text(
                context.l.welcome,
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                ),
              ),
            const SizedBox(height: 24),
            if (!desktop) ...[
              TextFormField(
                initialValue: state.searchQuery,
                onChanged: state.search,
                decoration: InputDecoration(
                  hintText: context.l.searchHint,
                  prefixIcon: const Icon(CupertinoIcons.search, size: 22),
                ),
              ),
              const SizedBox(height: 14),
              FilledButton.icon(
                onPressed: () => context.go('/messages'),
                icon: const Icon(CupertinoIcons.chat_bubble, size: 22),
                label: Text(context.l.openChat),
              ),
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: () => context.go('/people'),
                icon: const Icon(CupertinoIcons.person_badge_plus, size: 22),
                label: Text(
                  context.l.findToFollow,
                  textAlign: TextAlign.center,
                ),
              ),
              const SizedBox(height: 12),
              DirectoryLinks(),
              const SizedBox(height: 24),
            ] else ...[
              Wrap(
                alignment: WrapAlignment.spaceBetween,
                runSpacing: 12,
                spacing: 24,
                crossAxisAlignment: WrapCrossAlignment.center,
                children: [
                  Wrap(
                    spacing: 10,
                    children: [
                      TextButton(
                        onPressed: () => setState(() => unreadOnly = false),
                        child: Text(
                          context.l.recent,
                          style: TextStyle(
                            decoration: !unreadOnly
                                ? TextDecoration.underline
                                : null,
                          ),
                        ),
                      ),
                      TextButton(
                        onPressed: () => setState(() => unreadOnly = true),
                        child: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              context.l.unread,
                              style: TextStyle(
                                decoration: unreadOnly
                                    ? TextDecoration.underline
                                    : null,
                              ),
                            ),
                            const SizedBox(width: 8),
                            const CountBadge(3),
                          ],
                        ),
                      ),
                    ],
                  ),
                  FilledButton.icon(
                    onPressed: () => context.go('/people'),
                    icon: const Icon(
                      CupertinoIcons.person_badge_plus,
                      size: 22,
                    ),
                    label: Text(context.l.findToFollow),
                  ),
                ],
              ),
              const SizedBox(height: 20),
            ],
            if (sideBySide)
              Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(flex: 7, child: inbox),
                  const SizedBox(width: 20),
                  Expanded(flex: 4, child: _ProfileSummary(state)),
                ],
              )
            else ...[
              inbox,
              const SizedBox(height: 20),
              if (desktop)
                _ProfileSummary(state)
              else ...[
                ProfileLink(state, showEdit: true),
                const Divider(),
                AccountActions(state),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: () => context.go('/settings'),
                  icon: const Icon(CupertinoIcons.gear_alt, size: 22),
                  label: Text(context.l.settings),
                ),
              ],
            ],
          ],
        ),
      );
    },
  );
}

class ConversationTile extends StatelessWidget {
  const ConversationTile(this.conversation, {super.key, this.selected = false});
  final DemoConversation conversation;
  final bool selected;
  @override
  Widget build(BuildContext context) {
    final person = conversation.person;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Material(
        color: selected
            ? Theme.of(context).colorScheme.primary.withValues(alpha: .10)
            : Colors.transparent,
        borderRadius: BorderRadius.circular(10),
        child: InkWell(
          key: Key('conversation-${person.id}'),
          borderRadius: BorderRadius.circular(10),
          onTap: () => context.go('/chat/${person.id}'),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 16),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.center,
              children: [
                PersonAvatar(person.initials),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        person.name,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      const SizedBox(height: 3),
                      Text(
                        conversation.preview,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(
                          color: Theme.of(context).colorScheme.onSurfaceVariant,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 8),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Text(
                      conversation.unread > 0 ? '10:24' : context.l.demoTime,
                      style: TextStyle(
                        fontSize: 11,
                        color: Theme.of(context).colorScheme.onSurfaceVariant,
                      ),
                    ),
                    if (conversation.unread > 0) ...[
                      const SizedBox(height: 8),
                      CountBadge(conversation.unread),
                    ],
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class DirectoryLinks extends StatelessWidget {
  const DirectoryLinks({super.key});
  @override
  Widget build(BuildContext context) => Wrap(
    spacing: 10,
    runSpacing: 10,
    children: [
      OutlinedButton.icon(
        onPressed: () => context.go('/following'),
        icon: const Icon(CupertinoIcons.person_badge_plus, size: 20),
        label: Text(context.l.following),
      ),
      OutlinedButton.icon(
        onPressed: () => context.go('/followers'),
        icon: const Icon(CupertinoIcons.person_2, size: 20),
        label: Text(context.l.followers),
      ),
    ],
  );
}

class ReceiveLanguageStrip extends StatelessWidget {
  const ReceiveLanguageStrip(this.controller, {super.key});
  final AppController controller;
  @override
  Widget build(BuildContext context) => Wrap(
    alignment: WrapAlignment.spaceBetween,
    crossAxisAlignment: WrapCrossAlignment.center,
    spacing: 8,
    children: [
      Text('${context.l.receiveLanguage}: ${context.l.vietnamese}'),
      TextButton(
        onPressed: () => context.go('/settings'),
        child: Text(context.l.change),
      ),
    ],
  );
}

class _ProfileSummary extends StatelessWidget {
  const _ProfileSummary(this.controller);
  final AppController controller;
  @override
  Widget build(BuildContext context) => Panel(
    child: Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const Center(child: PersonAvatar('MA', size: 88)),
        const SizedBox(height: 14),
        Text(
          controller.displayName,
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.titleLarge,
        ),
        Text('@${controller.username}', textAlign: TextAlign.center),
        const SizedBox(height: 20),
        DirectoryLinks(),
        const SizedBox(height: 12),
        OutlinedButton(
          onPressed: () => context.go('/profile'),
          child: Text(context.l.updateProfile, textAlign: TextAlign.center),
        ),
        const SizedBox(height: 24),
        const Icon(CupertinoIcons.chat_bubble_2, size: 32),
        const SizedBox(height: 10),
        const Text(
          'VI · EN · JA',
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 12),
        ),
        const SizedBox(height: 12),
        Text(
          context.l.languageTitle,
          style: Theme.of(context).textTheme.titleLarge,
        ),
        const SizedBox(height: 8),
        Text(
          context.l.languageDescription,
          style: TextStyle(
            color: Theme.of(context).colorScheme.onSurfaceVariant,
          ),
        ),
      ],
    ),
  );
}
