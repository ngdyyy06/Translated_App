import assert from 'node:assert/strict';

export async function seedTestDatabase(source, database) {
  assert.equal(process.env.NODE_ENV, 'test');
  assert.match(database, /^translated_app_test_[a-f0-9]{24}$/);
  const [actual] = await source.query('SELECT current_database() AS name');
  assert.equal(actual.name, database);
  return source.transaction(async manager => {
    const users = await manager.query(
      'INSERT INTO users(username,display_name) VALUES ($1,$2),($3,$4),($5,$6) RETURNING id,username',
      ['demo_vi','Người dùng thử','demo_ja','テストユーザー','demo_en','Test user']
    );
    const [a,b,c] = users.map(row => row.id);
    await manager.query(
      "INSERT INTO user_settings(user_id,receive_language,interface_language) VALUES ($1,'vi','vi'),($2,'ja','ja'),($3,'en','en')",
      [a,b,c]
    );
    const [conversation] = await manager.query(
      'INSERT INTO conversations(user_low,user_high) VALUES (least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid)) RETURNING id',
      [a,b]
    );
    const [message] = await manager.query(
      "INSERT INTO messages(conversation_id,sender_id,recipient_id,client_message_id,kind,original_text) VALUES($1,$2,$3,gen_random_uuid(),'text',$4) RETURNING id,target_language,settings_version",
      [conversation.id,a,b,'Xin chào 👋']
    );
    await manager.query(
      'INSERT INTO message_translations(message_id,recipient_id,target_language,settings_version) VALUES($1,$2,$3,$4)',
      [message.id,b,message.target_language,message.settings_version]
    );
    await manager.query('INSERT INTO translation_jobs(message_id) VALUES($1)',[message.id]);
    await manager.query("INSERT INTO outbox_events(event_type,conversation_id,message_id) VALUES('message.created',$1,$2)",[conversation.id,message.id]);
    return {a,b,c, conversation:conversation.id, message:message.id};
  });
}
