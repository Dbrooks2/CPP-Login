# CPP Visitor Form System

A comprehensive visitor management system for CPP with role-based notifications, QR code generation, and email automation.

## Features

### 🎯 Core Functionality
- **Single Page Sign-in**: Clean, open form design with CPP branding
- **Role-based Processing**: Different workflows for Sales Reps, Homeowners, Contractors, Architects, and Interior Designers
- **Repeat Visitor Support**: QR code scanning and quick sign-in for returning visitors
- **Email Automation**: Automated notifications based on visitor role and status
- **Privacy Compliant**: Clear privacy disclaimer and secure data handling

### 🔄 Visitor Flow & Notifications

#### New Visitors
- **Architects/Interior Designers**: Receive welcome email with design resources
- **Homeowners (with appointment)**: Get appointment confirmation with details
- **Sales Reps**: No email (internal tracking only)
- **All Others**: Standard processing

#### Repeat Visitors
- **Contractors (GC/Subcontractor)**: Internal team notification sent
- **QR Code Users**: Instant sign-in with code scanning
- **Quick Form**: Email + last name verification

### 📱 Technical Features
- **Responsive Design**: Mobile-friendly interface
- **Auto-address Lookup**: ZIP code to city/state conversion
- **Form Validation**: Client and server-side validation
- **Rate Limiting**: API protection against abuse
- **Database Logging**: Complete audit trail
- **Error Handling**: Graceful error management

## Project Structure

```
cpp-visitor-form/
├── backend/                 # Node.js API server
│   ├── server.js           # Main server file
│   ├── schema.sql          # Database schema
│   ├── package.json        # Backend dependencies
│   └── .env.example        # Environment variables template
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── VisitorForm.jsx
│   │   │   ├── RepeatVisitorSection.jsx
│   │   │   └── SuccessMessage.jsx
│   │   ├── App.jsx         # Main app component
│   │   ├── main.jsx        # App entry point
│   │   ├── index.css       # Styles
│   │   └── App.css         # Component styles
│   ├── index.html          # HTML template
│   ├── package.json        # Frontend dependencies
│   ├── vite.config.js      # Vite configuration
│   ├── tailwind.config.js  # Tailwind CSS config
│   └── postcss.config.js   # PostCSS config
├── tests/                  # Test files
│   └── api.test.js         # API tests
└── docs/                   # Documentation
    └── README.md           # This file
```

## Installation & Setup

### Prerequisites
- Node.js 16+
- MySQL 8.0+
- SMTP email service (Gmail, etc.)

### Backend Setup

1. **Install Dependencies**
```bash
cd backend
npm install
```

2. **Database Setup**
```bash
# Create database and tables
mysql -u root -p < schema.sql
```

3. **Environment Configuration**
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configurations
nano .env
```

4. **Start Backend Server**
```bash
npm run dev
# Server runs on http://localhost:3001
```

### Frontend Setup

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Start Development Server**
```bash
npm run dev
# Frontend runs on http://localhost:5173
```

### Production Build

1. **Build Frontend**
```bash
cd frontend
npm run build
```

2. **Start Production Server**
```bash
cd backend
npm start
```

## Configuration

### Environment Variables (.env)

```bash
# Server
PORT=3001
NODE_ENV=production
FRONTEND_URL=https://your-domain.com

# Database
DB_HOST=localhost
DB_USER=cpp_user
DB_PASSWORD=secure_password
DB_NAME=cpp_visitor_form

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
FROM_EMAIL=noreply@cpp.com
INTERNAL_EMAIL=team@cpp.com

# Security
JWT_SECRET=your-secure-secret-min-32-chars
RATE_LIMIT_MAX=100
```

### Database Schema

The system uses 4 main tables:
- `visitors`: Store visitor information and QR tokens
- `visits`: Track individual visit instances
- `email_notifications`: Log all email communications
- `settings`: Application configuration

## API Endpoints

### Visitor Management
- `POST /api/visitors` - Create new visitor
- `POST /api/visitors/quick-signin` - Quick sign-in for returning visitors
- `GET /api/visitors/qr/:token` - Get visitor by QR token
- `POST /api/visits` - Create visit record (QR scan)

### Administration
- `GET /api/admin/stats` - Get visitor statistics
- `GET /api/health` - Health check

### Request Examples

**Create New Visitor:**
```json
POST /api/visitors
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "role": "homeowner",
  "zipCode": "12345",
  "appointmentBooked": "true",
  "appointmentType": "consultation"
}
```

**Quick Sign-in:**
```json
POST /api/visitors/quick-signin
{
  "email": "john@example.com",
  "lastName": "Doe"
}
```

## Email Templates

The system includes responsive HTML email templates for:

1. **Welcome Builder Email** - For new architects/designers
2. **Appointment Confirmation** - For homeowners booking appointments
3. **Internal Notification** - For team alerts about repeat contractors

All templates are mobile-responsive and include CPP branding.

## Security Features

- **Input Validation**: Server-side validation with express-validator
- **Rate Limiting**: Protects against abuse (100 requests/15 minutes)
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Input sanitization and escaping
- **CORS Configuration**: Controlled cross-origin requests
- **Helmet Security**: Security headers for protection

## Testing

### Run API Tests
```bash
cd backend
npm test
```

### Run Frontend Tests
```bash
cd frontend
npm test
```

### Manual Testing Checklist

**Form Submission:**
- [ ] All roles process correctly
- [ ] Email validation works
- [ ] ZIP code auto-populates address
- [ ] Appointment booking for homeowners
- [ ] Error handling displays properly

**Repeat Visitors:**
- [ ] QR code scanning works
- [ ] Quick form validates email/name
- [ ] Duplicate detection prevents multiple QR tokens

**Email Notifications:**
- [ ] Welcome emails sent to designers
- [ ] Appointment confirmations sent to homeowners
- [ ] Internal notifications for repeat contractors
- [ ] Email delivery logs properly

## Deployment

### Production Checklist

1. **Security**
   - [ ] Change all default passwords
   - [ ] Set secure JWT secret
   - [ ] Configure HTTPS
   - [ ] Set up firewall rules

2. **Database**
   - [ ] Regular backups configured
   - [ ] Performance optimization
   - [ ] User permissions restricted

3. **Email**
   - [ ] SMTP service configured
   - [ ] SPF/DKIM records set
   - [ ] Bounce handling implemented

4. **Monitoring**
   - [ ] Error logging configured
   - [ ] Performance monitoring
   - [ ] Uptime monitoring

### Docker Deployment (Optional)

```dockerfile
# Example Dockerfile for backend
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

## Troubleshooting

### Common Issues

**Database Connection Errors:**
- Check MySQL is running
- Verify credentials in .env
- Ensure database exists

**Email Not Sending:**
- Verify SMTP credentials
- Check spam folders
- Review email logs in database

**Frontend Not Loading:**
- Check backend is running on port 3001
- Verify proxy configuration in vite.config.js
- Check browser console for errors

**QR Codes Not Working:**
- Verify QR token generation
- Check database for token storage
- Test QR endpoint directly

### Debug Mode

Enable debug logging:
```bash
NODE_ENV=development DEBUG=* npm run dev
```

## Support

For technical support:
- Check GitHub issues
- Review API logs
- Contact: support@cpp.com

## License

Copyright © 2024 CPP. All rights reserved.