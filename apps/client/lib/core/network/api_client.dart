import 'dart:async';
import 'dart:convert';

import 'package:http/http.dart' as http;

class ApiFailure implements Exception {
  const ApiFailure(this.code);
  final String code;
  @override
  String toString() => 'ApiFailure($code)';
}

/// A replaceable transport boundary. Domain calls are implemented in later tasks.
class ApiClient {
  ApiClient({required this.baseUri, http.Client? transport})
    : _transport = transport ?? http.Client();

  final Uri baseUri;
  final http.Client _transport;

  Future<bool> checkLiveness() async {
    try {
      final response = await _transport
          .get(
            baseUri.resolve('/health/live'),
            headers: {'Accept': 'application/json'},
          )
          .timeout(const Duration(seconds: 10));
      if (response.statusCode != 200) throw const ApiFailure('HTTP_ERROR');
      final body = jsonDecode(utf8.decode(response.bodyBytes));
      return body is Map<String, dynamic> && body['status'] == 'ok';
    } on ApiFailure {
      rethrow;
    } on TimeoutException {
      throw const ApiFailure('TIMEOUT');
    } catch (_) {
      throw const ApiFailure('NETWORK_OR_RESPONSE_ERROR');
    }
  }

  void close() => _transport.close();
}
