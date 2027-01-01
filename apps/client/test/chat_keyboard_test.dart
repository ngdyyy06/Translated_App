import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import 'app_test.dart' show controller, mount;

Future<TextEditingController> openDraft(WidgetTester tester) async {
  await mount(tester, controller());
  await tester.tap(find.byKey(const Key('conversation-yuki')));
  await tester.pumpAndSettle();
  await tester.tap(find.byKey(const Key('chat-draft')));
  await tester.enterText(find.byKey(const Key('chat-draft')), 'Xin chào');
  return tester
      .widget<TextField>(find.byKey(const Key('chat-draft')))
      .controller!;
}

void main() {
  for (final key in [
    LogicalKeyboardKey.enter,
    LogicalKeyboardKey.numpadEnter,
  ]) {
    testWidgets('${key.keyLabel} invokes send without deleting unsent draft', (
      tester,
    ) async {
      final draft = await openDraft(tester);
      await tester.sendKeyEvent(key);
      await tester.pump();
      expect(find.textContaining('Không có thay đổi thật'), findsOneWidget);
      expect(draft.text, 'Xin chào');
    });
  }

  testWidgets('Shift Enter remains a newline, without send', (tester) async {
    final draft = await openDraft(tester);
    await tester.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
    await tester.pump();
    expect(draft.text, 'Xin chào\n');
    expect(find.textContaining('Không có thay đổi thật'), findsNothing);
  });

  testWidgets('IME composing Enter does not invoke send', (tester) async {
    final draft = await openDraft(tester);
    draft.value = const TextEditingValue(
      text: 'にほん',
      selection: TextSelection.collapsed(offset: 3),
      composing: TextRange(start: 0, end: 3),
    );
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pump();
    expect(find.textContaining('Không có thay đổi thật'), findsNothing);
    expect(draft.text, 'にほん');
  });

  testWidgets('whitespace-only drafts do not invoke send', (tester) async {
    await openDraft(tester);
    await tester.enterText(find.byKey(const Key('chat-draft')), '  \n ');
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pump();
    expect(find.textContaining('Không có thay đổi thật'), findsNothing);
  });

  testWidgets('software keyboard send uses the same action', (tester) async {
    final draft = await openDraft(tester);
    expect(
      tester
          .widget<TextField>(find.byKey(const Key('chat-draft')))
          .textInputAction,
      TextInputAction.send,
    );
    await tester.testTextInput.receiveAction(TextInputAction.send);
    await tester.pump();
    expect(find.textContaining('Không có thay đổi thật'), findsOneWidget);
    expect(draft.text, 'Xin chào');
  });

  testWidgets('Shift Enter replaces the selection at the caret', (
    tester,
  ) async {
    final draft = await openDraft(tester);
    draft.value = const TextEditingValue(
      text: 'Chào bạn',
      selection: TextSelection(baseOffset: 5, extentOffset: 8),
    );
    await tester.sendKeyDownEvent(LogicalKeyboardKey.shiftLeft);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.sendKeyUpEvent(LogicalKeyboardKey.shiftLeft);
    await tester.pump();
    expect(draft.text, 'Chào \n');
    expect(draft.selection, const TextSelection.collapsed(offset: 6));
    expect(find.textContaining('Không có thay đổi thật'), findsNothing);
  });
}
