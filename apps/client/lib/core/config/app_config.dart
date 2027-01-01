import 'package:flutter/foundation.dart';

/// Public build settings only. Never put tokens or credentials in dart-defines.
class AppConfig {
  const AppConfig._(this.environment, this.demoEnabled, this.apiBaseUri);

  final String environment;
  final bool demoEnabled;
  final Uri apiBaseUri;

  factory AppConfig.fromEnvironment() => AppConfig.parse(
    environment: const String.fromEnvironment(
      'APP_ENV',
      defaultValue: kReleaseMode ? 'production' : 'development',
    ),
    demo: const bool.fromEnvironment('DEMO_MODE', defaultValue: !kReleaseMode),
    apiUrl: const String.fromEnvironment('API_BASE_URL'),
  );

  factory AppConfig.parse({
    required String environment,
    required bool demo,
    String apiUrl = '',
  }) {
    if (!{'development', 'test', 'production'}.contains(environment)) {
      throw ArgumentError('APP_ENV is invalid.');
    }
    if (environment == 'production' && demo) {
      throw ArgumentError('DEMO_MODE is forbidden in production.');
    }
    if (environment == 'production' && apiUrl.isEmpty) {
      throw ArgumentError('API_BASE_URL is required in production.');
    }
    final uri = Uri.tryParse(apiUrl.isEmpty ? 'http://localhost:3000' : apiUrl);
    if (uri == null ||
        !uri.hasAuthority ||
        uri.host.isEmpty ||
        !{'http', 'https'}.contains(uri.scheme) ||
        uri.userInfo.isNotEmpty ||
        uri.hasQuery ||
        uri.hasFragment ||
        (uri.path.isNotEmpty && uri.path != '/') ||
        (environment == 'production' && uri.scheme != 'https')) {
      // Do not include the supplied value: it could contain credentials.
      throw ArgumentError('API_BASE_URL must be a valid API origin.');
    }
    return AppConfig._(environment, demo, uri.replace(path: ''));
  }
}
