import 'package:flutter/widgets.dart';

import 'app/app.dart';
import 'app/app_controller.dart';
import 'core/config/app_config.dart';
import 'features/chat/demo_repository.dart';

void main() {
  final config = AppConfig.fromEnvironment();
  final controller = AppController(
    config: config,
    repository: config.demoEnabled ? const DemoRepository() : null,
  );
  runApp(TranslatedApp(controller: controller));
}
