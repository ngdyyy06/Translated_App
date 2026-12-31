import type {
  ActiveMessage, CreateConversationRequest, Failure, FinalizeImageRequest, ImageMessage,
  MessageCreated, MessagePage, ProposedMessageRevoked, PublicProfile, Receipt,
  ReceiptUpdated, SendTextRequest, SettingsUpdated, Success, SyncBootstrap, SyncPage,
  TextMessage, TranslationUpdated, UpdateReceiptRequest, UpdateSettingsRequest, UserSettings
} from './types.ts';

export const ids = {
  alice: '11111111-1111-4111-8111-111111111111',
  bob: '22222222-2222-4222-8222-222222222222',
  conversation: '33333333-3333-4333-8333-333333333333',
  text: '44444444-4444-4444-8444-444444444444',
  textClient: '55555555-5555-4555-8555-555555555555',
  image: '66666666-6666-4666-8666-666666666666',
  imageClient: '77777777-7777-4777-8777-777777777777',
  attachment: '88888888-8888-4888-8888-888888888888',
  request: '99999999-9999-4999-8999-999999999999',
  createdEvent: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  translationEvent: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
  receiptEvent: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
  settingsEvent: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
  revokeEvent: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee'
} as const;
const acceptedAt = '2026-12-31T08:30:00.000Z';
const translatedAt = '2026-12-31T08:30:01.000Z';
const receivedAt = '2026-12-31T08:30:02.000Z';
const settingsAt = '2026-12-31T08:30:03.000Z';
const revokedAt = '2026-12-31T08:30:04.000Z';

const profile = {
  id: ids.bob, username: 'demo_ja', displayName: 'テストユーザー', bio: 'プロフィール', avatarAvailable: false
} satisfies PublicProfile;
const sendText = {
  clientMessageId: ids.textClient, kind: 'text', originalText: 'Xin chào 👋'
} satisfies SendTextRequest;
const pending = {
  id: ids.text, conversationId: ids.conversation, senderId: ids.alice, recipientId: ids.bob,
  clientMessageId: ids.textClient, sequence: '42', messageVersion: '1', createdAt: acceptedAt,
  state: 'active', kind: 'text', originalText: sendText.originalText, attachment: null,
  targetLanguage: 'ja', settingsVersion: '7',
  translation: { status: 'pending', sourceLanguage: null, translatedText: null, updatedAt: acceptedAt }
} satisfies TextMessage;
const translated = {
  ...pending, messageVersion: '2',
  translation: { status: 'translated', sourceLanguage: 'vi', translatedText: 'こんにちは 👋', updatedAt: translatedAt }
} satisfies TextMessage;
const image = {
  id: ids.image, conversationId: ids.conversation, senderId: ids.alice, recipientId: ids.bob,
  clientMessageId: ids.imageClient, sequence: '43', messageVersion: '1', createdAt: receivedAt,
  state: 'active', kind: 'image', originalText: null,
  attachment: { id: ids.attachment, mimeType: 'image/png', byteSize: '1024' },
  targetLanguage: null, settingsVersion: null, translation: null
} satisfies ImageMessage;
const receipt = {
  conversationId: ids.conversation, userId: ids.bob, receivedThroughSequence: '42',
  readThroughSequence: '41', updatedAt: receivedAt
} satisfies Receipt;
const settings = {
  receiveLanguage: 'en', interfaceLanguage: 'ja', settingsVersion: '8', updatedAt: settingsAt
} satisfies UserSettings;
const messageCreated = {
  contractVersion: 1, eventId: ids.createdEvent, type: 'message.created', occurredAt: acceptedAt, data: pending
} satisfies MessageCreated;
const translationUpdated = {
  contractVersion: 1, eventId: ids.translationEvent, type: 'translation.updated', occurredAt: translatedAt, data: translated
} satisfies TranslationUpdated;
const receiptUpdated = {
  contractVersion: 1, eventId: ids.receiptEvent, type: 'receipt.updated', occurredAt: receivedAt, data: receipt
} satisfies ReceiptUpdated;
const settingsUpdated = {
  contractVersion: 1, eventId: ids.settingsEvent, type: 'settings.updated', occurredAt: settingsAt, data: settings
} satisfies SettingsUpdated;
const messageRevoked = {
  contractVersion: 1, eventId: ids.revokeEvent, type: 'message.revoked', occurredAt: revokedAt,
  data: { ...pending, state: 'revoked', messageVersion: '3', revokedAt, originalText: null,
    attachment: null, targetLanguage: null, settingsVersion: null, translation: null }
} satisfies ProposedMessageRevoked;

export const examples = {
  profile,
  createConversation: { peerUserId: ids.bob } satisfies CreateConversationRequest,
  sendText,
  sendTextSuccess: {
    success: true, data: pending, requestId: ids.request, timestamp: acceptedAt
  } satisfies Success<ActiveMessage>,
  messagePage: {
    items: [image, translated], nextBeforeSequence: '42', hasMore: true
  } satisfies MessagePage,
  updateSettings: {
    receiveLanguage: 'en', interfaceLanguage: 'ja', expectedSettingsVersion: '7'
  } satisfies UpdateSettingsRequest,
  settings,
  finalizeImage: { attachmentId: ids.attachment, clientMessageId: ids.imageClient } satisfies FinalizeImageRequest,
  updateReceipt: { receivedThroughSequence: '42', readThroughSequence: '41' } satisfies UpdateReceiptRequest,
  receipt,
  conflict: {
    success: false, error: { code: 'CLIENT_MESSAGE_CONFLICT', statusCode: 409, message: 'Request conflicts with an existing message' },
    requestId: ids.request, timestamp: acceptedAt
  } satisfies Failure,
  messageCreated,
  translationUpdated,
  receiptUpdated,
  settingsUpdated,
  messageRevoked,
  syncBootstrap: { cursor: 'demo-sync-anchor' } satisfies SyncBootstrap,
  syncPage: { events: [messageCreated, translationUpdated, receiptUpdated, settingsUpdated], nextCursor: 'demo-sync-next', hasMore: false } satisfies SyncPage
} as const;
