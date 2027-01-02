import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseEnvironment } from '../../src/config/environment.ts';
import { pagination,searchQuery,requestVersion } from '../../src/contacts/contact-validation.ts';

test('pending text limit cannot exceed the approved maximum through environment configuration',()=>{
  const base={DATABASE_URL:'postgresql://test:test@localhost/test'};
  assert.equal(parseEnvironment(base).contacts.pendingTextLimit,1);
  for(const value of ['0','2','1.5','invalid']) assert.throws(()=>parseEnvironment({...base,CONTACT_PENDING_TEXT_LIMIT:value}),/CONTACT_PENDING_TEXT_LIMIT/);
});
test('contact pagination rejects unknown fields, arrays and unbounded limits',()=>{
  assert.deepEqual(pagination({}),{limit:20,cursor:undefined});
  for(const q of [{limit:'0'},{limit:'101'},{limit:'2.5'},{cursor:[]},{phoneNumber:'not-searched'}])assert.throws(()=>pagination(q));
});
test('search validates UTF8 input while preserving literal prefix characters and query case',()=>{
  assert.equal(searchQuery('CON_'),'CON_');
  for(const q of ['',null,[],'  ','\ud800','x\u0000'])assert.throws(()=>searchQuery(q));
});
test('request decision versions are positive int64 decimal strings',()=>{
  assert.equal(requestVersion('9223372036854775807'),'9223372036854775807');
  for(const v of [1,'0','01','-1','9223372036854775808'])assert.throws(()=>requestVersion(v));
});
