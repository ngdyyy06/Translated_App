import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:translated_client/core/network/api_client.dart';

void main() {
  test(
    'health uses existing unprefixed endpoint with injected transport',
    () async {
      final client = ApiClient(
        baseUri: Uri.parse('http://localhost:3000'),
        transport: MockClient((request) async {
          expect(request.url.path, '/health/live');
          expect(request.url.query, isEmpty);
          return http.Response('{"status":"ok"}', 200);
        }),
      );
      expect(await client.checkLiveness(), isTrue);
      client.close();
    },
  );
  test('HTTP error exposes safe category without response body', () async {
    final client = ApiClient(
      baseUri: Uri.parse('https://api.example.test'),
      transport: MockClient((_) async => http.Response('private body', 503)),
    );
    await expectLater(client.checkLiveness(), throwsA(isA<ApiFailure>()));
    client.close();
  });
}
