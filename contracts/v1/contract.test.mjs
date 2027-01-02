import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { examples, ids } from './examples.ts';
import { errorResponse } from '../../apps/api/src/common/error-response.ts';

const root = new URL('../../', import.meta.url);
const read = name => new TextDecoder('utf-8', { fatal: true }).decode(fs.readFileSync(new URL(name,root)));
const api = read('docs/API_CONTRACT.md');
const realtime = read('docs/REALTIME_CONTRACT.md');
const ddl = read('apps/api/src/database/migrations/1798675200000-InitialChatSchema.ts');
const MAX = 9223372036854775807n;
const statuses = new Set(['pending','processing','translated','not_needed','failed','quota_exceeded']);
const languages = new Set(['vi','en','ja']);
function uuid(value) {
  assert.match(value,/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
}
function utc(value) {
  assert.match(value,/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
  assert.equal(new Date(value).toISOString(), value);
}
function decimal(value, positive = false) {
  assert.equal(typeof value,'string');
  assert.match(value,/^(0|[1-9]\d{0,18})$/);
  const n=BigInt(value);
  assert.ok(n<=MAX && (!positive || n>0n));
  return n;
}
function receipt(r, highest) {
  uuid(r.conversationId);uuid(r.userId);utc(r.updatedAt);
  const read=decimal(r.readThroughSequence);
  const received=decimal(r.receivedThroughSequence);
  assert.ok(read<=received && received<=highest);
}
function message(m) {
  for (const key of ['id','conversationId','senderId','recipientId','clientMessageId']) uuid(m[key]);
  assert.notEqual(m.senderId,m.recipientId);
  decimal(m.sequence,true);decimal(m.messageVersion,true);utc(m.createdAt);
  if (m.state==='revoked') {
    utc(m.revokedAt);assert.ok(Date.parse(m.revokedAt)>=Date.parse(m.createdAt));
    for(const field of ['originalText','attachment','targetLanguage','settingsVersion','translation']) assert.equal(m[field],null);
    return;
  }
  assert.equal(m.state,'active');
  if(m.kind==='text'){
    assert.equal(typeof m.originalText,'string');assert.ok(m.originalText.length>0);
    assert.equal(m.attachment,null);assert.ok(languages.has(m.targetLanguage));decimal(m.settingsVersion,true);
    assert.ok(statuses.has(m.translation.status));utc(m.translation.updatedAt);
    if(m.translation.status!=='translated')assert.equal(m.translation.translatedText,null);
    if(m.translation.sourceLanguage!==null)assert.equal(typeof m.translation.sourceLanguage,'string');
  } else {
    assert.equal(m.kind,'image');assert.equal(m.originalText,null);uuid(m.attachment.id);
    assert.match(m.attachment.mimeType,/^image\//);decimal(m.attachment.byteSize,true);
    for(const field of ['targetLanguage','settingsVersion','translation'])assert.equal(m[field],null);
  }
}
function assertAllExamples() {
  const seen = new Set();
  for(const doc of [api,realtime]) {
    const marked = [...doc.matchAll(/<!-- fixture: (\w+) -->\s*\x60\x60\x60json\s*([\s\S]*?)\x60\x60\x60/g)];
    assert.equal(marked.length,[...doc.matchAll(/<!-- fixture: (\w+) -->/g)].length);
    for(const [,name,payload] of marked) {
      assert.ok(Object.hasOwn(examples,name));
      assert.ok(!seen.has(name),'fixture appears more than once: '+name);
      assert.deepEqual(JSON.parse(payload),examples[name],name);seen.add(name);
    }
  }
  assert.deepEqual([...seen].sort(),Object.keys(examples).sort());
}
test('all documented JSON examples exactly match type-checked fixtures',assertAllExamples);
test('canonical UUID, UTC and int64 decimal boundary',()=>{
  for(const id of Object.values(ids))uuid(id);
  assert.equal(decimal('9007199254740993',true),9007199254740993n);
  assert.equal(decimal('9223372036854775807'),MAX);
  for(const n of [23,'-1','01','1.0','9223372036854775808','1e2'])assert.throws(()=>decimal(n));
  assert.throws(()=>decimal('0',true));
});
test('immutable identity, text snapshot, image no-translation constraints',()=>{
  const pending=examples.sendTextSuccess.data;
  const translated=examples.translationUpdated.data;
  message(pending);message(translated);message(examples.messagePage.items[0]);
  assert.equal(pending.originalText,examples.sendText.originalText);
  assert.equal(pending.clientMessageId,examples.sendText.clientMessageId);
  for(const key of ['id','conversationId','senderId','recipientId','clientMessageId','sequence','createdAt','originalText','targetLanguage','settingsVersion']) {
    assert.equal(translated[key],pending[key],key);
  }
  assert.ok(decimal(translated.messageVersion)>decimal(pending.messageVersion));
  assert.ok(translated.translation.translatedText);
  assert.equal(examples.messagePage.items[0].attachment.id,examples.finalizeImage.attachmentId);
  assert.equal(examples.messagePage.items[0].clientMessageId,examples.finalizeImage.clientMessageId);
  assert.notEqual(examples.finalizeImage.clientMessageId,examples.sendText.clientMessageId);
});
test('settings snapshot is not rewritten after changing receive language',()=>{
  const old=examples.messageCreated.data;
  const changed=examples.settings;
  assert.ok(languages.has(changed.receiveLanguage));assert.ok(languages.has(changed.interfaceLanguage));
  assert.equal(examples.updateSettings.expectedSettingsVersion,old.settingsVersion);
  assert.equal(decimal(changed.settingsVersion),decimal(old.settingsVersion)+1n);
  assert.notEqual(changed.receiveLanguage,old.targetLanguage);
  assert.equal(examples.translationUpdated.data.targetLanguage,old.targetLanguage);
  assert.equal(examples.translationUpdated.data.settingsVersion,old.settingsVersion);
});
test('history sorted by sequence and exclusive page cursor',()=>{
  const page=examples.messagePage;
  for(const m of page.items)message(m);
  for(let i=1;i<page.items.length;i++)assert.ok(decimal(page.items[i-1].sequence)>decimal(page.items[i].sequence));
  assert.equal(page.hasMore,page.nextBeforeSequence!==null);
  assert.equal(page.nextBeforeSequence,page.items.at(-1).sequence);
});
test('receipt actor and monotonic bounds match database constraints',()=>{
  const r=examples.receipt;
  receipt(r,decimal(examples.messagePage.items[0].sequence));
  assert.equal(r.userId,examples.messageCreated.data.recipientId);
  assert.equal(r.conversationId,examples.messageCreated.data.conversationId);
  assert.equal(r.receivedThroughSequence,examples.updateReceipt.receivedThroughSequence);
  assert.equal(r.readThroughSequence,examples.updateReceipt.readThroughSequence);
  assert.throws(()=>receipt({...r,readThroughSequence:'43'},43n));
  assert.throws(()=>receipt({...r,receivedThroughSequence:'44'},43n));
});
test('realtime envelope and scoped feed examples use stable IDs/version',()=>{
  const ev=examples.syncPage.events;
  assert.equal(new Set(ev.map(e=>e.eventId)).size,ev.length);
  for(const e of ev) {
    uuid(e.eventId);utc(e.occurredAt);assert.equal(e.contractVersion,1);
    assert.deepEqual(Object.keys(e).sort(),['contractVersion','data','eventId','occurredAt','type'].sort());
    if(e.type==='message.created'||e.type==='translation.updated')message(e.data);
    assert.ok(realtime.includes(e.type));
  }
  assert.deepEqual(ev[0],examples.messageCreated);
  assert.deepEqual(ev[1],examples.translationUpdated);
  assert.equal(ev[0].data.id,ev[1].data.id);
  assert.notEqual(examples.syncBootstrap.cursor,examples.syncPage.nextCursor);
  assert.ok(!Object.hasOwn(ev[0],'cursor'));
});
test('proposal revoke redacts all content and wins over older message version',()=>{
  const tombstone=examples.messageRevoked.data;
  message(tombstone);assert.equal(tombstone.id,examples.messageCreated.data.id);
  assert.equal(tombstone.sequence,examples.messageCreated.data.sequence);
  assert.ok(decimal(tombstone.messageVersion)>decimal(examples.translationUpdated.data.messageVersion));
  assert.ok(realtime.includes('PROPOSAL P07/O02/O04'));
});
test('safe API error envelope aligns existing foundation and domain code proposal',()=>{
  const actual=errorResponse(409,ids.request);
  assert.deepEqual(Object.keys(examples.conflict).sort(),Object.keys(actual).sort());
  assert.deepEqual(Object.keys(examples.conflict.error).sort(),Object.keys(actual.error).sort());
  assert.equal(actual.error.code,'HTTP_ERROR');
  assert.equal(examples.conflict.error.statusCode,409);
  assert.equal(examples.conflict.error.code,'CLIENT_MESSAGE_CONFLICT');
  uuid(examples.conflict.requestId);utc(examples.conflict.timestamp);
  uuid(examples.sendTextSuccess.requestId);utc(examples.sendTextSuccess.timestamp);
  assert.equal(examples.sendTextSuccess.success,true);
  const profile=examples.profile;
  assert.deepEqual(Object.keys(profile).sort(),['id','username','displayName','bio','avatarAvailable'].sort());
});
test('contract matches initial database constraints and identifies actual gaps',()=>{
  for(const phrase of [
    'UNIQUE (sender_id,client_message_id)','UNIQUE (conversation_id,sequence)',
    'CHECK (sender_id <> recipient_id)','CHECK (user_low < user_high)',
    'REFERENCES messages(id,recipient_id,target_language,settings_version)',
    "kind='image' AND original_text IS NULL AND attachment_id IS NOT NULL",
    'received_through_sequence >= read_through_sequence',
    'NEW.received_through_sequence > current_sequence'
  ]) assert.ok(ddl.includes(phrase),phrase);
  assert.ok(!/\bmessage_version\b/.test(ddl),'base migration intentionally has no message version');
  const acceptance=read('apps/api/src/database/migrations/1798772400000-MessageAcceptance.ts');
  for(const field of ['message_version','contact_request_version','accepted_at','payload jsonb'])assert.ok(acceptance.includes(field));
  assert.ok(api.includes('09 đã bổ sung message_version'));
  assert.ok(realtime.includes('account sync cursor'));
  for(const name of ['users','user_settings','auth_identities','user_sessions','follows','blocks','conversations','conversation_members','messages','attachments','message_translations','message_receipts','translation_jobs','outbox_events','device_tokens','usage_counters','reports'])assert.ok(ddl.includes('CREATE TABLE '+name+' ('));
});
test('contract routes unique and cross-document links resolve',()=>{
  const routes=[...api.matchAll(/^\| (GET|POST|PUT|PATCH|DELETE) (\/[^|]+?)\s*\|/gm)].map(m=>m[1]+' '+m[2].trim());
  assert.ok(routes.length>=40);
  assert.equal(new Set(routes).size,routes.length);
  for(const file of ['docs/API_CONTRACT.md','docs/REALTIME_CONTRACT.md']){
    const content=read(file);
    for(const m of content.matchAll(/\[[^\]\n]+\]\(([^)\s]+\.md)\)/g)){
      assert.ok(fs.existsSync(new URL(m[1],new URL(file,root))),m[1]);
    }
  }
});
