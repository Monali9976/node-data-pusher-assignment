
const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
let token, account, appToken, memberId;
beforeAll(async ()=>{ await mongoose.connect(process.env.MONGO_URI); });
afterAll(async ()=>{ await mongoose.connection.dropDatabase(); await mongoose.connection.close(); });

test('create account, destination, invite member, logs filter', async ()=>{
  const email = 'flow@example.com';
  const signup = await request(app).post('/auth/signup').send({ email, password: 'password123' });
  token = signup.body.token;
  const createAcc = await request(app).post('/accounts').set('Authorization', `Bearer ${token}`).send({ account_name: 'ACME' });
  account = createAcc.body.account;
  appToken = account.app_secret_token;
  const addDest = await request(app).post(`/destinations/${account.account_id}`).set('Authorization', `Bearer ${token}`).send({ url: 'https://webhook.site/', method: 'POST' });
  expect(addDest.body.success).toBe(true);
  const inviteRes = await request(app).post('/auth/invite').send({ email: 'member@example.com', account_id: account.account_id, role: 'user' });
  expect(inviteRes.body.success).toBe(true);
  memberId = inviteRes.body.member._id;
  // send incoming event
  const incoming = await request(app).post('/server/incoming_data').set('CL-X-TOKEN', appToken).set('CL-X-EVENT-ID','evt-flow-1').send({ foo: 'bar' }).expect(200);
  expect(incoming.body.success).toBe(true);
  // fetch logs as account member (use original token since creator is admin)
  const logs = await request(app).get(`/logs?account_id=${account.account_id}`).set('Authorization', `Bearer ${token}`).expect(200);
  expect(logs.body.success).toBe(true);
}, 40000);
