import 'package:cupertino_ui/cupertino_ui.dart' show CupertinoIcons;
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import '../../app/app_controller.dart';
import '../../core/widgets/app_widgets.dart';
import '../home/home_page.dart';

class ConversationPage extends StatelessWidget {
  const ConversationPage(this.controller, {super.key});
  final AppController controller;
  @override
  Widget build(BuildContext context) => ListView(
    padding: const EdgeInsets.all(24),
    children: [
      Text(
        context.l.messages,
        style: Theme.of(context).textTheme.headlineMedium,
      ),
      const SizedBox(height: 20),
      for (final conversation in controller.conversations)
        ConversationTile(conversation),
    ],
  );
}

class ChatPage extends StatefulWidget {
  const ChatPage(this.controller, {super.key, required this.personId});
  final AppController controller;
  final String personId;
  @override
  State<ChatPage> createState() => _ChatPageState();
}

class _ChatPageState extends State<ChatPage> {
  final draft = TextEditingController();
  bool originalVisible = false;

  bool get _isComposing =>
      draft.value.composing.isValid && !draft.value.composing.isCollapsed;

  void _requestSend() {
    if (_isComposing || draft.text.trim().isEmpty) return;
    // Keep the draft until a future backend acknowledges durable acceptance.
    showUnavailable(context);
  }

  KeyEventResult _handleDraftKey(FocusNode node, KeyEvent event) {
    final key = event.logicalKey;
    if (key != LogicalKeyboardKey.enter &&
        key != LogicalKeyboardKey.numpadEnter) {
      return KeyEventResult.ignored;
    }
    final keyboard = HardwareKeyboard.instance;
    if (_isComposing ||
        keyboard.isAltPressed ||
        keyboard.isControlPressed ||
        keyboard.isMetaPressed) {
      return KeyEventResult.ignored;
    }
    if (event is KeyRepeatEvent) return KeyEventResult.handled;
    if (event is! KeyDownEvent) return KeyEventResult.ignored;
    if (keyboard.isShiftPressed) {
      final value = draft.value;
      final selection = value.selection;
      final start = selection.isValid ? selection.start : value.text.length;
      final end = selection.isValid ? selection.end : value.text.length;
      draft.value = TextEditingValue(
        text: value.text.replaceRange(start, end, '\n'),
        selection: TextSelection.collapsed(offset: start + 1),
      );
    } else {
      _requestSend();
    }
    return KeyEventResult.handled;
  }

  @override
  void didUpdateWidget(covariant ChatPage oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.personId != widget.personId) {
      draft.clear();
      originalVisible = false;
    }
  }

  @override
  void dispose() {
    draft.clear();
    draft.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final people = widget.controller.people.where(
      (p) => p.id == widget.personId,
    );
    if (people.isEmpty) return Center(child: Text(context.l.noResults));
    final person = people.first;
    return Column(
      key: const Key('chat-page'),
      children: [
        ListTile(
          leading: IconButton(
            tooltip: context.l.back,
            onPressed: () => context.go('/messages'),
            icon: const Icon(CupertinoIcons.chevron_left),
          ),
          title: Text(person.name),
          subtitle: Text('@${person.username}'),
          trailing: Tooltip(
            message: context.l.demoShort,
            child: PersonAvatar(person.initials),
          ),
        ),
        const Divider(height: 1),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(24),
            children: [
              Center(
                child: Text(
                  context.l.today,
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                  ),
                ),
              ),
              const SizedBox(height: 28),
              _Bubble(
                text: 'Chào Minh Anh! Cuối tuần này bạn có rảnh không?',
                incoming: true,
              ),
              Padding(
                padding: const EdgeInsets.only(top: 6, bottom: 24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      context.l.translatedFromJapanese,
                      style: TextStyle(
                        fontSize: 12,
                        color: Theme.of(context).colorScheme.onSurfaceVariant,
                      ),
                    ),
                    TextButton(
                      onPressed: () =>
                          setState(() => originalVisible = !originalVisible),
                      child: Text(
                        originalVisible
                            ? context.l.hideOriginal
                            : context.l.showOriginal,
                      ),
                    ),
                    if (originalVisible)
                      const Text('こんにちは、Minh Anh！今週末は空いていますか？'),
                  ],
                ),
              ),
              const _Bubble(
                text: 'Mình rảnh chiều thứ Bảy. Cùng đi cà phê nhé!',
                incoming: false,
              ),
              const SizedBox(height: 20),
              const _Bubble(
                text: 'Tuyệt quá! Hẹn gặp bạn lúc 3 giờ nhé.',
                incoming: true,
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                context.l.sendNotReady,
                style: TextStyle(
                  fontSize: 12,
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                ),
              ),
              const SizedBox(height: 8),
              Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: [
                  IconButton(
                    tooltip: context.l.attachment,
                    onPressed: () => showUnavailable(context),
                    icon: const Icon(CupertinoIcons.photo),
                  ),
                  Expanded(
                    child: Focus(
                      canRequestFocus: false,
                      onKeyEvent: _handleDraftKey,
                      child: TextField(
                        key: const Key('chat-draft'),
                        controller: draft,
                        minLines: 1,
                        maxLines: 4,
                        keyboardType: TextInputType.multiline,
                        textInputAction: TextInputAction.send,
                        onEditingComplete: () {},
                        onSubmitted: (_) => _requestSend(),
                        decoration: InputDecoration(
                          hintText: context.l.draftHint,
                          labelText: context.l.draftLabel,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 6),
                  IconButton(
                    tooltip: context.l.send,
                    onPressed: _requestSend,
                    icon: const Icon(CupertinoIcons.paperplane),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _Bubble extends StatelessWidget {
  const _Bubble({required this.text, required this.incoming});
  final String text;
  final bool incoming;
  @override
  Widget build(BuildContext context) => Align(
    alignment: incoming ? Alignment.centerLeft : Alignment.centerRight,
    child: ConstrainedBox(
      constraints: const BoxConstraints(maxWidth: 540),
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: incoming
              ? Theme.of(context).colorScheme.surface
              : Theme.of(context).colorScheme.surfaceContainerHighest,
          border: Border.all(
            color: Theme.of(context).colorScheme.outlineVariant,
          ),
          borderRadius: BorderRadius.circular(14),
        ),
        child: Text(text, style: Theme.of(context).textTheme.bodyLarge),
      ),
    ),
  );
}
