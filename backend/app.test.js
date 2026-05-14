const request = require('supertest');
const app = require('./server'); 

describe('GET /countries Endpoints', () => {
  it('should return a 200 status code and array of country elements', async () => {
    const res = await request(app).get('/countries');
    expect(res.statusCode).toEqual(200);
    expect(Array.isArray(res.body)).toBe(true);
    if(res.body.length > 0) {
      expect(res.body[0]).toHaveProperty('name');
      expect(res.body[0]).toHaveProperty('flag');
    }
  });

  it('should return schema detail fields for an individual country lookup', async () => {
    const res = await request(app).get('/countries/name/Botswana');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toHaveProperty('capital');
    expect(res.body).toHaveProperty('population');
  });
});
