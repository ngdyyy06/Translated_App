import type { SendTextRequest, TextMessage, UserSettings, UpdateReceiptRequest } from './types.ts';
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
