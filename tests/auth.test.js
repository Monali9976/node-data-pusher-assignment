
const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
beforeAll(async ()=>{ await mongoose.connect(process.env.MONGO_URI); });
afterAll(async ()=>{ await mongoose.connection.dropDatabase(); await mongoose.connection.close(); });
describe('Auth', ()=>{
  it('signup and login', async ()=>{
    const email = 'tuser@example.com';
    await request(app).post('/auth/signup').send({ email, password: 'password123' }).expect(200);
    const res = await request(app).post('/auth/login').send({ email, password: 'password123' }).expect(200);
    expect(res.body.token).toBeDefined();
  }, 20000);
});
