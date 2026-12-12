const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const connectDB = require('../config/db');

let token;
let serviceId;

beforeAll(async () => {
  await connectDB();
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('DevOpsFlow API Integration Tests', () => {
  const testUser = {
    name: 'Test Engineer',
    email: `test_${Date.now()}@devopsflow.io`,
    password: 'Password123!'
  };

  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('OK');
  });

  it('POST /api/auth/register creates user and returns JWT', async () => {
    const res = await request(app).post('/api/auth/register').send(testUser);
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('token');
    token = res.body.token;
  });

  it('POST /api/services creates a monitored cloud service', async () => {
    const res = await request(app)
      .post('/api/services')
      .set('Authorization', `Bearer ${token}`)
      .send({
        name: 'auth-gateway',
        provider: 'AWS',
        environment: 'production',
        healthUrl: 'https://httpbin.org/status/200',
        endpointUrl: 'https://httpbin.org/status/200',
        version: 'v1.0.0'
      });
    expect(res.statusCode).toBe(201);
    const created = res.body.service || res.body;
    serviceId = created._id;
    expect(serviceId).toBeDefined();
  });

  it('GET /api/services retrieves user services', async () => {
    const res = await request(app)
      .get('/api/services')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    const list = Array.isArray(res.body) ? res.body : res.body.services;
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);
  });

  it('DELETE /api/services/:id removes the service', async () => {
    const res = await request(app)
      .delete(`/api/services/${serviceId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
  });
});