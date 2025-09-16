require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const { body, validationResult } = require('express-validator')
const mysql = require('mysql2/promise')
const bcrypt = require('bcrypt')
const crypto = require('crypto')
const QRCode = require('qrcode')
const nodemailer = require('nodemailer')

const app = express()
const PORT = process.env.PORT || 3001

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

// Database connection
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'cpp_visitor_form',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
}

const pool = mysql.createPool(dbConfig)

// Email configuration
const transporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
})

// Utility functions
const generateQRToken = () => {
  return crypto.randomBytes(32).toString('hex')
}

const hashPassword = async (password) => {
  return await bcrypt.hash(password, 10)
}

const sendEmail = async (to, subject, html, type, visitorId, visitId) => {
  try {
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@cpp.com',
      to,
      subject,
      html
    }

    const result = await transporter.sendMail(mailOptions)

    // Log email notification
    await pool.execute(
      'INSERT INTO email_notifications (visitor_id, visit_id, email_type, status) VALUES (?, ?, ?, ?)',
      [visitorId, visitId, type, 'sent']
    )

    return result
  } catch (error) {
    // Log failed email
    await pool.execute(
      'INSERT INTO email_notifications (visitor_id, visit_id, email_type, status, error_message) VALUES (?, ?, ?, ?, ?)',
      [visitorId, visitId, type, 'failed', error.message]
    )
    throw error
  }
}

const getEmailTemplate = (type, data) => {
  const baseStyle = `
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
      .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
      .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
      .button { background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 10px 0; }
    </style>
  `

  switch (type) {
    case 'welcome_builder':
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>CPP</h1>
            <h2>Welcome, Design Professional!</h2>
          </div>
          <div class="content">
            <p>Dear ${data.firstName} ${data.lastName},</p>
            <p>Thank you for visiting CPP! We're excited to have you explore our facilities and resources.</p>
            <p>As a ${data.role.replace('_', ' ')}, you have access to our exclusive design resources and latest materials.</p>
            <p>Here's what you can expect during your visit:</p>
            <ul>
              <li>Latest product showcases and innovations</li>
              <li>Design inspiration and material samples</li>
              <li>Technical support and expert consultation</li>
              <li>Networking opportunities with industry professionals</li>
            </ul>
            <p>Feel free to reach out to our team if you have any questions or need assistance.</p>
            <p>Best regards,<br>The CPP Team</p>
          </div>
          <div class="footer">
            <p>© 2024 CPP. All rights reserved.</p>
          </div>
        </div>
      `

    case 'appointment_confirmation':
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>CPP</h1>
            <h2>Appointment Confirmed!</h2>
          </div>
          <div class="content">
            <p>Dear ${data.firstName} ${data.lastName},</p>
            <p>Your appointment has been confirmed for your visit to CPP.</p>
            <p><strong>Appointment Details:</strong></p>
            <ul>
              <li><strong>Type:</strong> ${data.appointmentType || 'General Visit'}</li>
              <li><strong>Date:</strong> ${new Date().toLocaleDateString()}</li>
              <li><strong>Time:</strong> ${new Date().toLocaleTimeString()}</li>
            </ul>
            <p><strong>What to Expect:</strong></p>
            <ul>
              <li>Personalized tour of our showroom</li>
              <li>Discussion of your specific needs and projects</li>
              <li>Product demonstrations and samples</li>
              <li>Expert advice and recommendations</li>
            </ul>
            <p><strong>What to Bring:</strong></p>
            <ul>
              <li>Any project plans or inspiration photos</li>
              <li>Measurements or specifications (if applicable)</li>
              <li>Questions about our products and services</li>
            </ul>
            <p>We look forward to meeting with you and helping bring your vision to life!</p>
            <p>Best regards,<br>The CPP Team</p>
          </div>
          <div class="footer">
            <p>© 2024 CPP. All rights reserved.</p>
          </div>
        </div>
      `

    case 'internal_notification':
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>CPP</h1>
            <h2>New Visitor Alert</h2>
          </div>
          <div class="content">
            <p>A repeat visitor has signed in:</p>
            <p><strong>Visitor Details:</strong></p>
            <ul>
              <li><strong>Name:</strong> ${data.firstName} ${data.lastName}</li>
              <li><strong>Email:</strong> ${data.email}</li>
              <li><strong>Role:</strong> ${data.role.replace('_', ' ')}</li>
              <li><strong>Address:</strong> ${data.address || 'Not provided'}</li>
              <li><strong>Visit Time:</strong> ${new Date().toLocaleString()}</li>
              <li><strong>Repeat Visitor:</strong> ${data.isRepeatVisitor ? 'Yes' : 'No'}</li>
            </ul>
            ${data.appointmentBooked === 'true' ? `
              <p><strong>Appointment Requested:</strong></p>
              <ul>
                <li><strong>Type:</strong> ${data.appointmentType || 'Not specified'}</li>
              </ul>
            ` : ''}
            <p>Please ensure appropriate follow-up and assistance is provided.</p>
          </div>
          <div class="footer">
            <p>© 2024 CPP Internal System</p>
          </div>
        </div>
      `

    default:
      return `
        ${baseStyle}
        <div class="container">
          <div class="header">
            <h1>CPP</h1>
            <h2>Thank You for Visiting!</h2>
          </div>
          <div class="content">
            <p>Dear ${data.firstName} ${data.lastName},</p>
            <p>Thank you for visiting CPP. We appreciate your time and interest in our services.</p>
            <p>Best regards,<br>The CPP Team</p>
          </div>
          <div class="footer">
            <p>© 2024 CPP. All rights reserved.</p>
          </div>
        </div>
      `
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
    const [existingVisitors] = await pool.execute(
      'SELECT * FROM visitors WHERE email = ?',
      [email]
    )

    let visitor
    let isRepeatVisitor = false

    if (existingVisitors.length > 0) {
      // Update existing visitor
      visitor = existingVisitors[0]
      isRepeatVisitor = true

      await pool.execute(
        'UPDATE visitors SET first_name = ?, last_name = ?, role = ?, zip_code = ?, address = ?, is_repeat_visitor = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [firstName, lastName, role, zipCode || null, address || null, visitor.id]
      )

      visitor = { ...visitor, firstName, lastName, role, zipCode, address, isRepeatVisitor: true }
    } else {
      // Create new visitor
      const qrToken = generateQRToken()

      const [result] = await pool.execute(
        'INSERT INTO visitors (first_name, last_name, email, role, zip_code, address, qr_token) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [firstName, lastName, email, role, zipCode || null, address || null, qrToken]
      )

      visitor = {
        id: result.insertId,
        firstName,
        lastName,
        email,
        role,
        zipCode,
        address,
        qrToken,
        isRepeatVisitor: false
      }
    }

    // Create visit record
    const [visitResult] = await pool.execute(
      'INSERT INTO visits (visitor_id, appointment_booked, appointment_type) VALUES (?, ?, ?)',
      [visitor.id, appointmentBooked === 'true', appointmentType || null]
    )

    const visitId = visitResult.insertId

    // Send appropriate emails based on role and status
    try {
      if (isRepeatVisitor && (role === 'gc' || role === 'subcontractor')) {
        // Send internal notification for repeat contractors
        await sendEmail(
          process.env.INTERNAL_EMAIL || 'team@cpp.com',
          'Repeat Visitor Alert - Professional',
          getEmailTemplate('internal_notification', visitor),
          'internal_notification',
          visitor.id,
          visitId
        )
      } else if (!isRepeatVisitor && (role === 'architect' || role === 'interior_designer')) {
        // Send welcome email to new design professionals
        await sendEmail(
          email,
          'Welcome to CPP - Design Professional Resources',
          getEmailTemplate('welcome_builder', visitor),
          'welcome_builder',
          visitor.id,
          visitId
        )
      } else if (role === 'homeowner' && appointmentBooked === 'true') {
        // Send appointment confirmation to homeowners who booked
        await sendEmail(
          email,
          'CPP Appointment Confirmation',
          getEmailTemplate('appointment_confirmation', { ...visitor, appointmentType }),
          'appointment_confirmation',
          visitor.id,
          visitId
        )
      }
    } catch (emailError) {
      console.error('Email sending failed:', emailError)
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
      visitId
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
    const [visitors] = await pool.execute(
      'SELECT * FROM visitors WHERE email = ? AND last_name = ?',
      [email, lastName]
    )

    if (visitors.length === 0) {
      return res.status(404).json({ message: 'Visitor not found. Please use the full registration form.' })
    }

    const visitor = visitors[0]

    // Create new visit record
    const [visitResult] = await pool.execute(
      'INSERT INTO visits (visitor_id) VALUES (?)',
      [visitor.id]
    )

    // Update visitor as repeat visitor
    await pool.execute(
      'UPDATE visitors SET is_repeat_visitor = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [visitor.id]
    )

    res.json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.first_name,
        lastName: visitor.last_name,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        isRepeatVisitor: true
      },
      qrToken: visitor.qr_token,
      visitId: visitResult.insertId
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

    const [visitors] = await pool.execute(
      'SELECT * FROM visitors WHERE qr_token = ?',
      [token]
    )

    if (visitors.length === 0) {
      return res.status(404).json({ message: 'Invalid QR code' })
    }

    const visitor = visitors[0]

    res.json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.first_name,
        lastName: visitor.last_name,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        qrToken: visitor.qr_token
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

    // Get visitor details
    const [visitors] = await pool.execute(
      'SELECT * FROM visitors WHERE id = ?',
      [visitorId]
    )

    if (visitors.length === 0) {
      return res.status(404).json({ message: 'Visitor not found' })
    }

    const visitor = visitors[0]

    // Create visit record
    const [visitResult] = await pool.execute(
      'INSERT INTO visits (visitor_id) VALUES (?)',
      [visitorId]
    )

    // Update visitor as repeat visitor if applicable
    if (isRepeatVisit) {
      await pool.execute(
        'UPDATE visitors SET is_repeat_visitor = TRUE, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [visitorId]
      )
    }

    res.status(201).json({
      success: true,
      visitor: {
        id: visitor.id,
        firstName: visitor.first_name,
        lastName: visitor.last_name,
        email: visitor.email,
        role: visitor.role,
        address: visitor.address,
        isRepeatVisitor: true
      },
      qrToken: visitor.qr_token,
      visitId: visitResult.insertId
    })

  } catch (error) {
    console.error('Error creating visit:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Get visitor statistics (admin endpoint)
app.get('/api/admin/stats', async (req, res) => {
  try {
    const [totalVisitors] = await pool.execute(
      'SELECT COUNT(*) as count FROM visitors'
    )

    const [totalVisits] = await pool.execute(
      'SELECT COUNT(*) as count FROM visits'
    )

    const [todayVisits] = await pool.execute(
      'SELECT COUNT(*) as count FROM visits WHERE DATE(visit_date) = CURDATE()'
    )

    const [roleStats] = await pool.execute(`
      SELECT role, COUNT(*) as count
      FROM visitors
      GROUP BY role
      ORDER BY count DESC
    `)

    const [recentVisits] = await pool.execute(`
      SELECT v.first_name, v.last_name, v.role, vi.visit_date
      FROM visits vi
      JOIN visitors v ON vi.visitor_id = v.id
      ORDER BY vi.visit_date DESC
      LIMIT 10
    `)

    res.json({
      totalVisitors: totalVisitors[0].count,
      totalVisits: totalVisits[0].count,
      todayVisits: todayVisits[0].count,
      roleDistribution: roleStats,
      recentVisits
    })

  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ message: 'Internal server error' })
  }
})

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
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
  console.log(`🚀 CPP Visitor Form API running on port ${PORT}`)
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`)
})

module.exports = app