class DemoPerson {
  const DemoPerson(this.id, this.name, this.username, this.initials);
  final String id;
  final String name;
  final String username;
  final String initials;
}

class DemoConversation {
  const DemoConversation(this.person, this.preview, {this.unread = 0});
  final DemoPerson person;
  final String preview;
  final int unread;
}

abstract interface class ConversationRepository {
  List<DemoConversation> get conversations;
  List<DemoPerson> get people;
}

/// Explicit development/test fixtures. Not an authentication or translation provider.
class DemoRepository implements ConversationRepository {
  const DemoRepository();
  static const _people = [
    DemoPerson('yuki', 'Yuki Tanaka', 'yuki', 'YT'),
    DemoPerson('emma', 'Emma Wilson', 'emma', 'EW'),
    DemoPerson('linh', 'Ngọc Linh', 'ngoclinh', 'NL'),
    DemoPerson('hiroshi', 'Hiroshi Sato', 'hiroshi', 'HS'),
    DemoPerson('tuan', 'Tuấn Anh', 'tuananh', 'TA'),
  ];
  @override
  List<DemoPerson> get people => _people;
  @override
  List<DemoConversation> get conversations => [
    DemoConversation(_people[0], 'Hẹn gặp bạn vào ngày mai nhé!', unread: 2),
    DemoConversation(_people[1], 'Cảm ơn bạn nhiều!', unread: 1),
    DemoConversation(_people[2], 'Mình đã nhận được tin nhắn.'),
    DemoConversation(_people[3], 'Chúc bạn một ngày tốt lành.'),
    DemoConversation(_people[4], 'Hẹn gặp lại bạn!'),
  ];
}
