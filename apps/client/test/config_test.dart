import 'package:flutter_test/flutter_test.dart';
import 'package:translated_client/core/config/app_config.dart';

void main() {
  test('production refuses demo and missing or insecure API URL', () {
    expect(
      () => AppConfig.parse(environment: 'production', demo: true),
      throwsArgumentError,
    );
    expect(
      () => AppConfig.parse(environment: 'production', demo: false),
      throwsArgumentError,
    );
    expect(
      () => AppConfig.parse(
        environment: 'production',
        demo: false,
        apiUrl: 'http://api.test',
      ),
      throwsArgumentError,
    );
    expect(
      () => AppConfig.parse(
        environment: 'production',
        demo: false,
        apiUrl: 'https://user:secret@api.test',
      ),
      throwsArgumentError,
    );
  });
  test('base URL is normalized and credentials/query/fragment refused', () {
    final config = AppConfig.parse(
      environment: 'development',
      demo: true,
      apiUrl: 'http://localhost:3000/',
    );
    expect(config.apiBaseUri.toString(), 'http://localhost:3000');
    expect(
      () => AppConfig.parse(
        environment: 'development',
        demo: true,
        apiUrl: 'http://localhost:3000?token=private',
      ),
      throwsArgumentError,
    );
    expect(
      () => AppConfig.parse(environment: 'staging', demo: true),
      throwsArgumentError,
    );
  });
}
