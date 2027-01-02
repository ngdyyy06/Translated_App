import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { SignJWT } from 'jose';
import { createApplication } from '../../dist/application.js';
import { parseEnvironment } from '../../dist/config/environment.js';

export async function checkContacts(source,base) {
  const config=parseEnvironment({NODE_ENV:'test',DATABASE_URL:base.database.url,DATABASE_TIMEOUT_MS:'10000',AUTH_MODE:'fake',
    AUTH_SESSION_SECRET:randomBytes(32).toString('hex'),AUTH_FAKE_SECRET:randomBytes(32).toString('hex'),AUTH_ALLOW_REGISTRATION:'true'});
  const app=await createApplication(config,false);
  try {
    await app.listen(0,'127.0.0.1'); const origin=await app.getUrl();
    const request=async(path,body,session,method='GET')=>{
      const response=await fetch(origin+'/v1'+path,{method,headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(session?{Authorization:'Bearer '+session.accessToken}:{})},...(body===undefined?{}:{body:JSON.stringify(body)})});
      const value=await response.json(); if(response.ok) assert.equal(value.success,true);
      const serialized=JSON.stringify(value);
      for(const privateName of ['providerSubject','phoneNumber','avatarObjectKey','private/contact/avatar']) assert.ok(!serialized.includes(privateName));
      return {status:response.status,data:response.ok?value.data:value.error};
    };
    const login=async(subject,username)=>{
      const proof=await new SignJWT({}).setProtectedHeader({alg:'HS256'}).setSubject(subject).setIssuer('translated-app-development').setAudience('google-development').setIssuedAt().setExpirationTime('5m').sign(Buffer.from(config.auth.fakeSecret,'hex'));
      const session=(await request('/auth/google/exchange',{proof,deviceId:'contacts-test'},undefined,'POST')).data;
      if(username) assert.equal((await request('/me/onboarding',{username,displayName:'Hồ sơ 原文 '+username,receiveLanguage:'vi',interfaceLanguage:'ja'},session,'POST')).status,201);
      return session;
    };
    const a=await login('contacts-a','con_alpha');const b=await login('contacts-b','con_beta');const c=await login('contacts-c','con_gamma');
    const incomplete=await login('contacts-incomplete');
    assert.equal((await request('/users?q=con_')).status,401);
    assert.equal((await request('/users?q=con_',undefined,incomplete)).status,403);
    const page=await request('/users?q=CON_&limit=1',undefined,a);
    assert.equal(page.status,200);assert.equal(page.data.items.length,1);assert.equal(page.data.hasMore,true);
    assert.equal(page.data.items[0].username,'con_alpha');
    const next=await request('/users?q=con_&limit=1&cursor='+encodeURIComponent(page.data.nextCursor),undefined,a);
    assert.equal(next.data.items[0].username,'con_beta');
    assert.equal((await request('/users?q=con_&cursor='+encodeURIComponent(page.data.nextCursor),undefined,b)).status,400);
    assert.equal((await request('/users?q=con_g&cursor='+encodeURIComponent(page.data.nextCursor),undefined,a)).status,400);
    assert.equal((await request('/users/'+a.userId+'/following?cursor='+encodeURIComponent(page.data.nextCursor),undefined,a)).status,400);
    assert.equal((await request('/users?q=con_&cursor='+encodeURIComponent(a.accessToken),undefined,a)).status,400);
    assert.equal((await request('/users?q=con_',undefined,{accessToken:page.data.nextCursor})).status,401);
    const expired=await new SignJWT({scope:'search:con_',id:a.userId,name:'con_alpha'}).setProtectedHeader({alg:'HS256',typ:'contact-cursor+jwt'})
      .setSubject(a.userId).setIssuer('translated-app').setAudience('contact-pagination').setIssuedAt(1).setExpirationTime(2).sign(Buffer.from(config.auth.sessionSecret,'hex'));
    assert.equal((await request('/users?q=con_&cursor='+encodeURIComponent(expired),undefined,a)).status,400);
    assert.equal((await request('/users?q=con_&cursor='+encodeURIComponent(page.data.nextCursor+'x'),undefined,a)).status,400);
    assert.equal((await request('/users?q=con_&limit=101',undefined,a)).status,400);
    assert.equal((await request('/users?phoneNumber=123',undefined,a)).status,400);
    assert.equal((await request('/users/'+b.userId+'%0A',undefined,a)).status,400);
    assert.equal((await request('/users?q=%',undefined,a)).data.items.length,0);
    const [legacy]=await source.query("INSERT INTO users(username,display_name) VALUES('Con_École','Legacy 原文') RETURNING id");
    const [wildcard]=await source.query("INSERT INTO users(username,display_name) VALUES('conx_literal','Literal prefix') RETURNING id");
    await source.query("INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES($1,'vi','en'),($2,'ja','en')",[legacy.id,wildcard.id]);
    assert.equal((await request('/users?q='+encodeURIComponent('CON_E\u0301'),undefined,a)).data.items[0].id,legacy.id);
    assert.ok((await request('/users?q=con_',undefined,a)).data.items.every(x=>x.id!==wildcard.id));
    assert.equal((await request('/users/'+incomplete.userId,undefined,a)).status,404);
    await source.query('UPDATE users SET avatar_object_key=$1 WHERE id=$2',['private/contact/avatar',b.userId]);
    assert.equal((await request('/users/'+b.userId,undefined,a)).data.avatarAvailable,true);
    assert.equal((await request('/me/following/'+a.userId,{},a,'PUT')).status,422);
    assert.equal((await request('/me/blocks/'+a.userId,{},a,'PUT')).status,422);
    const followRace=await Promise.all([request('/me/following/'+b.userId,{},a,'PUT'),request('/me/following/'+b.userId,{},a,'PUT')]);
    assert.ok(followRace.every(x=>x.status===200));
    assert.equal((await source.query('SELECT count(*)::int AS n FROM follows WHERE follower_id=$1 AND followed_id=$2',[a.userId,b.userId]))[0].n,1);
    assert.equal((await request('/users/'+b.userId+'/followers',undefined,a)).data.items[0].id,a.userId);
    assert.equal((await request('/users/'+a.userId+'/following',undefined,a)).data.items[0].id,b.userId);
    assert.equal((await request('/me/following/'+a.userId,{},b,'PUT')).status,200);
    const open=await request('/me/message-requests',{peerUserId:c.userId},a,'POST');
    assert.equal(open.status,201); assert.equal(open.data.state,'pending');
    assert.equal(open.data.permissions.canSendImage,false); assert.equal(open.data.permissions.mode,'request');
    assert.equal((await request('/conversations/'+open.data.conversationId+'/request',{decision:'accepted',expectedRequestVersion:'1'},a,'PUT')).status,403);
    assert.equal((await request('/conversations/'+open.data.conversationId+'/request',{decision:'accepted',expectedRequestVersion:'1'},b,'PUT')).status,404);
    const incoming=await request('/me/message-requests',undefined,c);
    assert.equal(incoming.data.items.length,1);assert.equal(incoming.data.items[0].peer.id,a.userId);
    const accept=await request('/conversations/'+open.data.conversationId+'/request',{decision:'accepted',expectedRequestVersion:'1'},c,'PUT');
    assert.equal(accept.status,200);assert.equal(accept.data.permissions.mode,'direct');
    assert.equal((await request('/conversations/'+open.data.conversationId+'/request',{decision:'accepted',expectedRequestVersion:'1'},c,'PUT')).status,200);
    await request('/me/following/'+c.userId,{},a,'PUT');await request('/me/following/'+a.userId,{},c,'PUT');
    await request('/me/following/'+c.userId,undefined,a,'DELETE');
    assert.equal((await request('/me/message-requests',{peerUserId:c.userId},a,'POST')).data.permissions.mode,'direct');
    await request('/me/blocks/'+b.userId,{},a,'PUT');
    for(const [viewer,peer] of [[a,b],[b,a]]) {
      assert.equal((await request('/users/'+peer.userId,undefined,viewer)).status,404);
      assert.equal((await request('/me/following/'+peer.userId,{},viewer,'PUT')).status,404);
      assert.equal((await request('/me/message-requests',{peerUserId:peer.userId},viewer,'POST')).status,404);
      assert.ok((await request('/users?q=con_',undefined,viewer)).data.items.every(x=>x.id!==peer.userId));
    }
    assert.equal((await source.query('SELECT count(*)::int AS n FROM follows WHERE (follower_id=$1 AND followed_id=$2) OR (follower_id=$2 AND followed_id=$1)',[a.userId,b.userId]))[0].n,0);
    const blocks=(await request('/me/blocks',undefined,a)).data;
    await request('/me/following/'+c.userId,{},b,'PUT');
    assert.ok((await request('/users/'+c.userId+'/followers',undefined,a)).data.items.every(x=>x.id!==b.userId));
    assert.equal(blocks.items[0].userId,b.userId); assert.equal(blocks.items[0].profile,null);
    assert.equal((await request('/me/blocks/'+a.userId,{},b,'PUT')).status,200);
    await request('/me/blocks/'+b.userId,undefined,a,'DELETE');
    assert.equal((await request('/users/'+b.userId,undefined,a)).status,404);
    await request('/me/blocks/'+a.userId,undefined,b,'DELETE');
    assert.equal((await request('/users/'+b.userId,undefined,a)).status,200);
    assert.equal((await request('/users/'+a.userId+'/following',undefined,a)).data.items.some(x=>x.id===b.userId),false);
    const cReq=await request('/me/message-requests',{peerUserId:b.userId},c,'POST');
    assert.equal((await request('/conversations/'+cReq.data.conversationId+'/request',{decision:'declined',expectedRequestVersion:'1'},b,'PUT')).data.state,'declined');
    assert.equal((await request('/me/message-requests',{peerUserId:b.userId},c,'POST')).status,403);
    const declined=(await request('/me/message-requests?state=declined',undefined,b)).data;
    assert.equal(declined.items[0].peer.id,c.userId);
    assert.equal((await request('/conversations/'+cReq.data.conversationId+'/request',{decision:'accepted',expectedRequestVersion:declined.items[0].requestVersion},b,'PUT')).data.permissions.mode,'direct');
    const [pairBefore]=await source.query('SELECT count(*)::int AS n FROM conversations');
    const requests=await Promise.all([request('/me/message-requests',{peerUserId:b.userId},a,'POST'),request('/me/message-requests',{peerUserId:b.userId},a,'POST')]);
    assert.ok(requests.every(x=>x.status===201));assert.equal(requests[0].data.conversationId,requests[1].data.conversationId);
    assert.equal((await source.query('SELECT count(*)::int AS n FROM conversations'))[0].n,pairBefore.n+1);
  } catch(error) {
    const location=error.stack?.split('\n').find(line=>/at .*contacts\.mjs:\d+/.test(line));if(location)console.error(location.trim());throw error;
  } finally {await app.close();}
}
