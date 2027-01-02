// Wire DTOs only; no runtime endpoint or provider implementation.
export type UUID = string;
export type UtcTimestamp = string;
export type Decimal = `${bigint}`;
export type Cursor = string;
export type Language = 'vi' | 'en' | 'ja';
export type TranslationStatus = 'pending' | 'processing' | 'translated' | 'not_needed' | 'failed' | 'quota_exceeded';

export type ErrorCode =
  | 'HTTP_ERROR' | 'INTERNAL_ERROR' | 'SERVICE_UNAVAILABLE'
  | 'INVALID_REQUEST' | 'VALIDATION_FAILED' | 'AUTH_REQUIRED' | 'AUTH_EXPIRED'
  | 'AUTH_REVOKED' | 'FORBIDDEN' | 'NOT_FOUND' | 'ONBOARDING_REQUIRED'
  | 'USERNAME_TAKEN' | 'IDENTITY_CONFLICT' | 'LAST_IDENTITY'
  | 'CLIENT_MESSAGE_CONFLICT' | 'SETTINGS_VERSION_CONFLICT' | 'INVALID_STATE'
  | 'OTP_INVALID' | 'OTP_EXPIRED' | 'RATE_LIMITED' | 'QUOTA_EXCEEDED'
  | 'PAYLOAD_TOO_LARGE' | 'UNSUPPORTED_MEDIA_TYPE' | 'SYNC_RESET_REQUIRED'
  | ContactErrorCode;

export type ContactErrorCode = 'CONTACT_SELF' | 'REQUEST_NOT_ALLOWED' | 'PENDING_LIMIT_REACHED' | 'REQUEST_VERSION_CONFLICT';

export interface Success<T> {
  success: true;
  data: T;
  requestId: UUID;
  timestamp: UtcTimestamp;
}
export interface Failure {
  success: false;
  error: { code: ErrorCode; statusCode: number; message: string };
  requestId: UUID;
  timestamp: UtcTimestamp;
}
export type Result<T> = Success<T> | Failure;

export interface GoogleExchangeRequest { proof: string; deviceId: string }
export interface RefreshSessionRequest { refreshToken: string }
export interface OtpChallengeRequest { phoneNumber: string; deviceId: string }
export interface OtpChallengeResult { challengeId: UUID; expiresAt: UtcTimestamp; resendAfter: UtcTimestamp }
export interface OtpVerifyRequest { challengeId: UUID; code: string; deviceId: string }
export interface PhoneLinkChallengeRequest { phoneNumber: string }
export interface PhoneLinkVerifyRequest { challengeId: UUID; code: string }
export interface LinkGoogleRequest { proof: string }
export interface LinkedIdentity { identityId: UUID; provider: string }
export interface IdentitySummary extends LinkedIdentity { createdAt: UtcTimestamp }
export interface UnlinkIdentityResult { identityId: UUID; removed: true }
export interface SessionResult {
  userId: UUID;
  sessionId: UUID;
  accessToken: string;
  accessExpiresAt: UtcTimestamp;
  refreshToken: string;
  refreshExpiresAt: UtcTimestamp;
  onboardingRequired: boolean;
}
export interface SessionSummary {
  id: UUID;
  deviceId: string;
  createdAt: UtcTimestamp;
  expiresAt: UtcTimestamp;
  revokedAt: UtcTimestamp | null;
}

export interface PublicProfile {
  id: UUID;
  username: string;
  displayName: string | null;
  bio: string | null;
  avatarAvailable: boolean;
}
export interface UserSettings {
  receiveLanguage: Language;
  interfaceLanguage: Language;
  settingsVersion: Decimal;
  updatedAt: UtcTimestamp;
}
export interface OwnProfile extends Omit<PublicProfile, 'username'> { username: string | null }
export interface Me {
  id: UUID;
  onboardingRequired: boolean;
  profile: OwnProfile;
  settings: UserSettings | null;
}
export interface OnboardingRequest {
  username: string;
  displayName: string;
  receiveLanguage: Language;
  interfaceLanguage: Language;
}
export interface UpdateProfileRequest { displayName?: string; bio?: string | null }
export interface Page<T> { items:T[]; nextCursor:Cursor|null; hasMore:boolean }
export interface ContactPermissions {
  mode:'direct'|'request'|'denied'; canSendText:boolean; canSendImage:boolean;
  canReceiveEvents:boolean; pendingTextRemaining:number|null;
}
export interface OpenContactRequest { peerUserId:UUID }
export interface ContactDecisionRequest { decision:'accepted'|'declined'; expectedRequestVersion:Decimal }
export interface ContactRequestSummary {
  id:UUID; conversationId:UUID; peer:PublicProfile; direction:'incoming'|'outgoing';
  state:'pending'|'accepted'|'declined'; requestVersion:Decimal; pendingTextUsed:number; pendingTextLimit:number;
  permissions:ContactPermissions; createdAt:UtcTimestamp; updatedAt:UtcTimestamp;
}
export interface BlockListItem { userId:UUID; profile:PublicProfile|null }
export interface UpdateSettingsRequest {
  receiveLanguage: Language;
  interfaceLanguage: Language;
  expectedSettingsVersion: Decimal;
}
export interface CreateConversationRequest { peerUserId: UUID }
export interface ConversationSummary {
  id:UUID;
  peer:PublicProfile|null;
  access:{canReadHistory:boolean;canSend:boolean;canUpload:boolean;requestState:'pending'|'accepted'|'declined'|'blocked'};
  lastSequence:Decimal;
  lastMessage:Message|null;
  myReceipt:Receipt|null;
  peerReceipt:Receipt|null;
  unreadCount:Decimal;
}
export interface SendTextRequest {
  clientMessageId: UUID;
  kind: 'text';
  originalText: string;
}

export interface Translation {
  status: TranslationStatus;
  sourceLanguage: string | null;
  translatedText: string | null;
  updatedAt: UtcTimestamp;
}
export interface ImageAttachment {
  id: UUID;
  mimeType: string;
  byteSize: Decimal;
}
export interface MessageIdentity {
  id: UUID;
  conversationId: UUID;
  senderId: UUID;
  recipientId: UUID;
  clientMessageId: UUID;
  sequence: Decimal;
  messageVersion: Decimal;
  createdAt: UtcTimestamp;
}
export interface TextMessage extends MessageIdentity {
  state: 'active';
  kind: 'text';
  originalText: string;
  attachment: null;
  targetLanguage: Language;
  settingsVersion: Decimal;
  translation: Translation;
  // Only present after the reply proposal is approved and implemented.
  replyToId?: UUID | null;
}
export interface ImageMessage extends MessageIdentity {
  state: 'active';
  kind: 'image';
  originalText: null;
  attachment: ImageAttachment;
  targetLanguage: null;
  settingsVersion: null;
  translation: null;
  replyToId?: UUID | null;
}
export type ActiveMessage = TextMessage | ImageMessage;
// Proposal P07/O02: redacted tombstone; not an implemented operation.
export interface ProposedRevokedMessage extends MessageIdentity {
  state: 'revoked';
  kind: 'text' | 'image';
  revokedAt: UtcTimestamp;
  originalText: null;
  attachment: null;
  targetLanguage: null;
  settingsVersion: null;
  translation: null;
}
export type Message = ActiveMessage | ProposedRevokedMessage;
export interface MessagePage {
  items: Message[];
  nextBeforeSequence: Decimal | null;
  hasMore: boolean;
}
export interface Receipt {
  conversationId: UUID;
  userId: UUID;
  receivedThroughSequence: Decimal;
  readThroughSequence: Decimal;
  updatedAt: UtcTimestamp;
}
export interface UpdateReceiptRequest {
  receivedThroughSequence: Decimal;
  readThroughSequence: Decimal;
}
export interface UploadInitRequest {
  mimeType: string;
  byteSize: Decimal;
}
export interface UploadGrant {
  attachmentId: UUID;
  uploadUrl: string;
  method: 'PUT';
  headers: Record<string, string>;
  expiresAt: UtcTimestamp;
}
export interface FinalizeImageRequest {
  attachmentId: UUID;
  clientMessageId: UUID;
}
export interface DownloadGrant {
  url: string;
  expiresAt: UtcTimestamp;
}

export interface EventBase<T extends string, D> {
  contractVersion: 1;
  eventId: UUID;
  type: T;
  occurredAt: UtcTimestamp;
  data: D;
}
export type MessageCreated = EventBase<'message.created', ActiveMessage>;
export type TranslationUpdated = EventBase<'translation.updated', TextMessage>;
export type ReceiptUpdated = EventBase<'receipt.updated', Receipt>;
export type SettingsUpdated = EventBase<'settings.updated', UserSettings>;
export type ConversationChanged = EventBase<'conversation.changed', { conversationId: UUID }>;
export type ProposedMessageRevoked = EventBase<'message.revoked', ProposedRevokedMessage>;
export type ProposedMessageHidden = EventBase<'message.hidden', { conversationId: UUID; messageId: UUID }>;
export type SyncEvent = MessageCreated | TranslationUpdated | ReceiptUpdated | SettingsUpdated | ConversationChanged
  | ProposedMessageRevoked | ProposedMessageHidden;
export interface SyncBootstrap { cursor: Cursor }
export interface SyncPage { events: SyncEvent[]; nextCursor: Cursor; hasMore: boolean }
