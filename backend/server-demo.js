require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const { body, validationResult } = require('express-validator')
const crypto = require('crypto')

const app = express()
const PORT = process.env.PORT || 3001

// In-memory storage for demo (replace with database in production)
let visitors = []
let visits = []
let emailNotifications = []
let nextId = 1

// Security middleware
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
})
app.use(limiter)

app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Utility functions
const generateQRToken = () => {
  return crypto.randomBytes(32).toString('hex')
}

const logEmail = (to, subject, type, visitorId, visitId) => {
  const emailLog = {
    id: emailNotifications.length + 1,
    visitorId,
    visitId,
    to,
    subject,
    type,
    status: 'sent',
    sentAt: new Date()
  }
  emailNotifications.push(emailLog)
  console.log(`📧 Email logged: ${type} to ${to}`)
  console.log(`📧 Subject: ${subject}`)
  return emailLog
}

const getEmailTemplate = (type, data) => {
  switch (type) {
    case 'welcome_builder':
      return `Welcome ${data.firstName}! As a ${data.role.replace('_', ' ')}, you have access to our design resources.`
    case 'appointment_confirmation':
      return `Appointment confirmed for ${data.firstName} ${data.lastName}. Type: ${data.appointmentType || 'General'}`
    case 'internal_notification':
      return `Repeat visitor: ${data.firstName} ${data.lastName} (${data.role}) has signed in.`
    default:
      return `Thank you ${data.firstName} for visiting CPP!`
  }
}

// API Routes

// Create new visitor
app.post('/api/visitors', [
  body('firstName').isLength({ min: 2 }).trim().escape(),
  body('lastName').isLength({ min: 2 }).trim().escape(),
  body('email').isEmail().normalizeEmail(),
  body('role').isIn(['sales_rep', 'homeowner', 'gc', 'subcontractor', 'architect', 'interior_designer']),
  body('zipCode').optional().isLength({ min: 5, max: 5 }).isNumeric(),
  body('address').optional().trim().escape(),
  body('appointmentBooked').optional().isIn(['true', 'false']),
  body('appointmentType').optional().isIn(['showroom', 'consultation', 'other'])
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const {
      firstName,
      lastName,
      email,
      role,
      zipCode,
      address,
      appointmentBooked,
      appointmentType
    } = req.body

    // Check if visitor already exists
    let existingVisitor = visitors.find(v => v.email === email)
    let visitor
    let isRepeatVisitor = false

    if (existingVisitor) {
      // Update existing visitor
      existingVisitor.firstName = firstName
      existingVisitor.lastName = lastName
      existingVisitor.role = role
      existingVisitor.zipCode = zipCode
      existingVisitor.address = address
      existingVisitor.isRepeatVisitor = true
      existingVisitor.updatedAt = new Date()
      visitor = existingVisitor
      isRepeatVisitor = true
    } else {
      // Create new visitor
      const qrToken = generateQRToken()
      visitor = {
        id: nextId++,
        firstName,
        lastName,
        email,
        role,
        zipCode,
        address,
        qrToken,
        isRepeatVisitor: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }
      visitors.push(visitor)
    }

    // Create visit record
    const visit = {
      id: visits.length + 1,
      visitorId: visitor.id,
      visitDate: new Date(),
      appointmentBooked: appointmentBooked === 'true',
      appointmentType: appointmentType || null
    }
    visits.push(visit)

    // Send appropriate emails based on role and status
    try {
      if (isRepeatVisitor && (role === 'gc' || role === 'subcontractor')) {
        // Log internal notification for repeat contractors
        logEmail(
          process.env.INTERNAL_EMAIL || 'team@cpp.com',
          'Repeat Visitor Alert - Professional',
          'internal_notification',
          visitor.id,
          visit.id
        )
      } else if (!isRepeatVisitor && (role === 'architect' || role === 'interior_designer')) {
        // Log welcome email to new design professionals
        logEmail(
          email,
          'Welcome to CPP - Design Professional Resources',
          'welcome_builder',
          visitor.id,
          visit.id
        )
      } else if (role === 'homeowner' && appointmentBooked === 'true') {
        // Log appointment confirmation to homeowners who booked
        logEmail(
          email,
          'CPP Appointment Confirmation',
          'appointment_confirmation',
          visitor.id,
          visit.id
        )
      }
    } catch (emailError) {
      console.error('Email logging failed:', emailError)
      // Don't fail the request if email fails
    }

    res.status(201).json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.firstName,
        lastName: visitor.lastName,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        isRepeatVisitor: visitor.isRepeatVisitor,
        appointmentBooked,
        appointmentType
      },
      qrToken: visitor.qrToken,
      visitId: visit.id
    })

  } catch (error) {
    console.error('Error creating visitor:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Quick sign-in for returning visitors
app.post('/api/visitors/quick-signin', [
  body('email').isEmail().normalizeEmail(),
  body('lastName').isLength({ min: 1 }).trim().escape()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { email, lastName } = req.body

    // Find visitor by email and last name
    const visitor = visitors.find(v => v.email === email && v.lastName === lastName)

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found. Please use the full registration form.' })
    }

    // Create new visit record
    const visit = {
      id: visits.length + 1,
      visitorId: visitor.id,
      visitDate: new Date()
    }
    visits.push(visit)

    // Update visitor as repeat visitor
    visitor.isRepeatVisitor = true
    visitor.updatedAt = new Date()

    res.json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.firstName,
        lastName: visitor.lastName,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        isRepeatVisitor: true
      },
      qrToken: visitor.qrToken,
      visitId: visit.id
    })

  } catch (error) {
    console.error('Error with quick sign-in:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get visitor by QR token
app.get('/api/visitors/qr/:token', async (req, res) => {
  try {
    const { token } = req.params

    const visitor = visitors.find(v => v.qrToken === token)

    if (!visitor) {
      return res.status(404).json({ message: 'Invalid QR code' })
    }

    res.json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.firstName,
        lastName: visitor.lastName,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        qrToken: visitor.qrToken
      }
    })

  } catch (error) {
    console.error('Error fetching visitor by QR:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Create visit for existing visitor (QR scan)
app.post('/api/visits', [
  body('visitorId').isInt({ min: 1 }),
  body('isRepeatVisit').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { visitorId, isRepeatVisit } = req.body

    const visitor = visitors.find(v => v.id === visitorId)

    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' })
    }

    // Create visit record
    const visit = {
      id: visits.length + 1,
      visitorId: visitorId,
      visitDate: new Date()
    }
    visits.push(visit)

    // Update visitor as repeat visitor if applicable
    if (isRepeatVisit) {
      visitor.isRepeatVisitor = true
      visitor.updatedAt = new Date()
    }

    res.status(201).json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.firstName,
        lastName: visitor.lastName,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        isRepeatVisitor: true
      },
      qrToken: visitor.qrToken,
      visitId: visit.id
    })

  } catch (error) {
    console.error('Error creating visit:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get visitor statistics (admin endpoint)
app.get('/api/admin/stats', async (req, res) => {
  try {
    const totalVisitors = visitors.length
    const totalVisits = visits.length
    const today = new Date().toDateString()
    const todayVisits = visits.filter(v => v.visitDate.toDateString() === today).length

    const roleStats = visitors.reduce((acc, visitor) => {
      acc[visitor.role] = (acc[visitor.role] || 0) + 1
      return acc
    }, {})

    const recentVisits = visits
      .sort((a, b) => b.visitDate - a.visitDate)
      .slice(0, 10)
      .map(visit => {
        const visitor = visitors.find(v => v.id === visit.visitorId)
        return {
          firstName: visitor.firstName,
          lastName: visitor.lastName,
          role: visitor.role,
          visitDate: visit.visitDate
        }
      })

    res.json({
      totalVisitors,
      totalVisits,
      todayVisits,
      roleDistribution: Object.entries(roleStats).map(([role, count]) => ({ role, count })),
      recentVisits
    })

  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    mode: 'demo',
    visitors: visitors.length,
    visits: visits.length
  })
})

// Demo data endpoint
app.get('/api/demo/data', (req, res) => {
  res.json({
    visitors,
    visits,
    emailNotifications
  })
})

// QR Code quick access endpoint
app.get('/quick-access', (req, res) => {
  // Redirect to the main form with a query parameter indicating QR access
  res.redirect('/?qr=true')
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error)
  res.status(500).json({ message: 'Internal server error' })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 CPP Visitor Form API (Demo Mode) running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
  console.log(`🔗 Frontend: http://localhost:5173`)
  console.log(`📧 Email notifications will be logged to console`)
})

module.exports = app