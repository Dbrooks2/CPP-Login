const request = require('supertest')
const app = require('../backend/server')

describe('CPP Visitor Form API', () => {

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200)

      expect(response.body).toHaveProperty('status', 'OK')
      expect(response.body).toHaveProperty('timestamp')
    })
  })

  describe('POST /api/visitors', () => {
    it('should create a new visitor with valid data', async () => {
      const visitorData = {
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        role: 'homeowner',
        zipCode: '12345',
        address: 'New York, NY'
      }

      const response = await request(app)
        .post('/api/visitors')
        .send(visitorData)
        .expect(201)

      expect(response.body).toHaveProperty('success', true)
      expect(response.body).toHaveProperty('visitor')
      expect(response.body).toHaveProperty('qrToken')
      expect(response.body.visitor.firstName).toBe('John')
      expect(response.body.visitor.email).toBe('john.doe@example.com')
    })

    it('should return validation errors for invalid data', async () => {
      const invalidData = {
        firstName: 'J',
        lastName: '',
        email: 'invalid-email',
        role: 'invalid-role'
      }

      const response = await request(app)
        .post('/api/visitors')
        .send(invalidData)
        .expect(400)

      expect(response.body).toHaveProperty('errors')
      expect(Array.isArray(response.body.errors)).toBe(true)
    })

    it('should handle homeowner with appointment booking', async () => {
      const homeownerData = {
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        role: 'homeowner',
        appointmentBooked: 'true',
        appointmentType: 'consultation'
      }

      const response = await request(app)
        .post('/api/visitors')
        .send(homeownerData)
        .expect(201)

      expect(response.body.visitor.role).toBe('homeowner')
      expect(response.body.appointmentBooked).toBe('true')
      expect(response.body.appointmentType).toBe('consultation')
    })
  })

  describe('POST /api/visitors/quick-signin', () => {
    it('should return 404 for non-existent visitor', async () => {
      const quickSigninData = {
        email: 'nonexistent@example.com',
        lastName: 'NonExistent'
      }

      const response = await request(app)
        .post('/api/visitors/quick-signin')
        .send(quickSigninData)
        .expect(404)

      expect(response.body).toHaveProperty('message')
    })

    it('should validate email format', async () => {
      const invalidData = {
        email: 'invalid-email',
        lastName: 'Doe'
      }

      const response = await request(app)
        .post('/api/visitors/quick-signin')
        .send(invalidData)
        .expect(400)

      expect(response.body).toHaveProperty('errors')
    })
  })

  describe('GET /api/visitors/qr/:token', () => {
    it('should return 404 for invalid QR token', async () => {
      const response = await request(app)
        .get('/api/visitors/qr/invalid-token')
        .expect(404)

      expect(response.body).toHaveProperty('message', 'Invalid QR code')
    })
  })

  describe('POST /api/visits', () => {
    it('should validate visitor ID', async () => {
      const invalidData = {
        visitorId: 'not-a-number'
      }

      const response = await request(app)
        .post('/api/visits')
        .send(invalidData)
        .expect(400)

      expect(response.body).toHaveProperty('errors')
    })

    it('should return 404 for non-existent visitor ID', async () => {
      const nonExistentData = {
        visitorId: 99999
      }

      const response = await request(app)
        .post('/api/visits')
        .send(nonExistentData)
        .expect(404)

      expect(response.body).toHaveProperty('message', 'Visitor not found')
    })
  })

  describe('GET /api/admin/stats', () => {
    it('should return visitor statistics', async () => {
      const response = await request(app)
        .get('/api/admin/stats')
        .expect(200)

      expect(response.body).toHaveProperty('totalVisitors')
      expect(response.body).toHaveProperty('totalVisits')
      expect(response.body).toHaveProperty('todayVisits')
      expect(response.body).toHaveProperty('roleDistribution')
      expect(response.body).toHaveProperty('recentVisits')
    })
  })

  describe('404 handling', () => {
    it('should return 404 for non-existent routes', async () => {
      const response = await request(app)
        .get('/api/non-existent-route')
        .expect(404)

      expect(response.body).toHaveProperty('message', 'Route not found')
    })
  })
})