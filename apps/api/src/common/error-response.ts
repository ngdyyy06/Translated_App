const publicMessages: Record<number, string> = {
  400: 'Invalid request', 401: 'Authentication required', 403: 'Access denied',
  404: 'Resource not found', 405: 'Method not allowed', 409: 'Conflict',
  413: 'Payload too large', 415: 'Unsupported media type', 422: 'Validation failed',
  429: 'Too many requests', 503: 'Service unavailable',
};

export function errorResponse(status: number, requestId: string) {
  const statusCode = Number.isInteger(status) && status >= 400 && status <= 599 ? status : 500;
  return {
    success: false,
    error: {
      code: statusCode === 503 ? 'SERVICE_UNAVAILABLE' : statusCode >= 500 ? 'INTERNAL_ERROR' : 'HTTP_ERROR',
      statusCode,
      message: publicMessages[statusCode] ?? (statusCode >= 500 ? 'Internal server error' : 'Request failed'),
    },
    requestId,
    timestamp: new Date().toISOString(),
  };
}
