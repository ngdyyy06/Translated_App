import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoIcons;
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import '../../app/app_controller.dart';
import '../../core/widgets/app_widgets.dart';

enum PeopleKind { search, following, followers }

class PeoplePage extends StatefulWidget {
  const PeoplePage(this.controller, {super.key, this.kind = PeopleKind.search});
  final AppController controller;
  final PeopleKind kind;
  @override
  State<PeoplePage> createState() => _PeoplePageState();
}

class _PeoplePageState extends State<PeoplePage> {
  String query = '';
  @override
  Widget build(BuildContext context) {
    final title = switch (widget.kind) {
      PeopleKind.search => context.l.findPeople,
      PeopleKind.following => context.l.following,
      PeopleKind.followers => context.l.followers,
    };
    final people = widget.controller.people.where(
      (person) => '${person.name} ${person.username}'.toLowerCase().contains(
        query.toLowerCase(),
      ),
    );
    return ListView(
      padding: const EdgeInsets.all(24),
      children: [
        Text(title, style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 8),
        Text(context.l.demoShort),
        const SizedBox(height: 20),
        TextField(
          onChanged: (value) => setState(() => query = value),
          decoration: InputDecoration(
            labelText: context.l.searchLabel,
            hintText: context.l.peopleHint,
            prefixIcon: const Icon(CupertinoIcons.search),
          ),
        ),
        const SizedBox(height: 20),
        if (people.isEmpty) Text(context.l.noResults),
        for (final person in people)
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Panel(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      PersonAvatar(person.initials),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              person.name,
                              style: Theme.of(context).textTheme.titleMedium,
                            ),
                            Text('@${person.username}'),
                          ],
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 12,
                    runSpacing: 8,
                    children: [
                      OutlinedButton(
                        onPressed: () => showUnavailable(context),
                        child: Text(context.l.follow),
                      ),
                      TextButton(
                        onPressed: () => context.go('/chat/${person.id}'),
                        child: Text(context.l.openChat),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
