import type { SendTextRequest, TextMessage, UserSettings, UpdateReceiptRequest, OtpVerifyRequest, PhoneLinkVerifyRequest } from './types.ts';
import type { OnboardingRequest, UpdateProfileRequest } from './types.ts';
import type { ContactDecisionRequest, OpenContactRequest, ConversationSummary } from './types.ts';
import { examples } from './examples.ts';

// Negative compile-time checks: malformed fixtures must not type-check.
// @ts-expect-error server owns targetLanguage
const forgedSnapshot: SendTextRequest = { ...examples.sendText, targetLanguage: 'en' };
// @ts-expect-error server owns sequence
const forgedSequence: SendTextRequest = { ...examples.sendText, sequence: '1' };
// @ts-expect-error no unsupported target language
const badSettings: UserSettings = { ...examples.settings, receiveLanguage: 'fr' };
// @ts-expect-error bigint wire value must be string
const numericReceipt: UpdateReceiptRequest = { receivedThroughSequence: 42, readThroughSequence: '41' };
// @ts-expect-error image cannot be a text message
const badImage: TextMessage = examples.messagePage.items[0];
void [forgedSnapshot,forgedSequence,badSettings,numericReceipt,badImage];
// @ts-expect-error OTP must preserve leading zeroes as a string
const numericOtp: OtpVerifyRequest = { challengeId: 'test', code: 4321, deviceId: 'device' };
// @ts-expect-error phone ownership comes from the server-side challenge, never a verify request
const forgedPhoneLink: PhoneLinkVerifyRequest = { challengeId: 'test', code: 'test', phoneNumber: '+10000000000' };
void [numericOtp,forgedPhoneLink];
// @ts-expect-error username is immutable after onboarding
const renamedProfile: UpdateProfileRequest = { username: 'new_username' };
// @ts-expect-error account ownership is derived from session
const forgedOnboarding: OnboardingRequest = { username: 'example', displayName: 'Example', receiveLanguage: 'vi', interfaceLanguage: 'en', userId: 'forged' };
void [renamedProfile,forgedOnboarding];
// @ts-expect-error decisions must bind to the request version observed by the recipient
const blindAccept: ContactDecisionRequest = { decision: 'accepted' };
// @ts-expect-error clients do not choose their own direct-chat permission
const forgedContact: OpenContactRequest = { peerUserId: 'peer', canSendImage: true };
void [blindAccept,forgedContact];
// @ts-expect-error lastSequence must preserve bigint precision on the wire
const numericConversation: ConversationSummary['lastSequence']=9007199254740993;
// @ts-expect-error send requests cannot forge the reserved contact authority
const forgedGrant: SendTextRequest={...examples.sendText,requestVersion:'1'};
void [numericConversation,forgedGrant];
