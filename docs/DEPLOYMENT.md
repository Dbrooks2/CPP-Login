# CPP Visitor Form - Deployment Guide

## Quick Start Commands

### Development Setup
```bash
# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your database and email settings
npm run dev

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

### Production Build
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

## Environment Configuration

Create `backend/.env` with your settings:

```bash
# Required Settings
DB_HOST=localhost
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=cpp_visitor_form

# Email Settings (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
INTERNAL_EMAIL=team@cpp.com

# Security
JWT_SECRET=your-very-secure-secret-min-32-characters
```

## Database Setup

1. **Create Database:**
```sql
CREATE DATABASE cpp_visitor_form;
```

2. **Run Schema:**
```bash
mysql -u root -p cpp_visitor_form < backend/schema.sql
```

3. **Verify Tables:**
```sql
USE cpp_visitor_form;
SHOW TABLES;
```

## Testing the Application

### 1. API Health Check
```bash
curl http://localhost:3001/api/health
```

### 2. Test Form Submission
```bash
curl -X POST http://localhost:3001/api/visitors \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "User",
    "email": "test@example.com",
    "role": "homeowner"
  }'
```

### 3. Run Automated Tests
```bash
cd backend
npm test
```

## Features Overview

### ✅ Implemented Features

1. **Visitor Form**: Single-page sign-in with CPP branding
2. **Role-based Logic**: Different processing for each visitor type
3. **Email Notifications**: Automated emails based on role and status
4. **QR Code System**: Generated for repeat visitor quick access
5. **Repeat Visitor Support**: Quick sign-in and QR scanning
6. **Privacy Compliance**: Clear disclaimer and secure handling
7. **Responsive Design**: Works on all device sizes
8. **Database Tracking**: Complete audit trail of all visits
9. **Security**: Rate limiting, validation, and sanitization
10. **Admin Statistics**: Visitor analytics and reporting

### 🎯 Notification Logic

- **🔁 Repeat Contractor** → Internal team notification
- **🆕 New Designer** → Welcome email with resources
- **🏠 Homeowner + Appointment** → Confirmation email
- **🧑‍💻 Sales Rep** → No email (internal tracking only)

### 📱 QR Code Features

- Generated for each new visitor
- Enables one-tap sign-in for return visits
- Secure token-based system
- Displayed on success page for easy saving

## Production Deployment

### 1. Server Requirements
- Node.js 16+
- MySQL 8.0+
- 2GB RAM minimum
- SSL certificate for HTTPS

### 2. Security Checklist
- [ ] Change default database passwords
- [ ] Set secure JWT_SECRET (32+ characters)
- [ ] Configure HTTPS/SSL
- [ ] Set up firewall rules
- [ ] Enable database backups
- [ ] Configure email SPF/DKIM records

### 3. Environment Variables for Production
```bash
NODE_ENV=production
PORT=3001
FRONTEND_URL=https://your-domain.com
DB_HOST=your-production-db-host
# ... other production settings
```

### 4. Process Management (PM2)
```bash
npm install -g pm2
pm2 start backend/server.js --name cpp-visitor-api
pm2 startup
pm2 save
```

## Monitoring & Maintenance

### Health Monitoring
```bash
# Check API status
curl https://your-domain.com/api/health

# Check database connection
mysql -u user -p -e "SELECT COUNT(*) FROM cpp_visitor_form.visitors;"
```

### Log Monitoring
```bash
# PM2 logs
pm2 logs cpp-visitor-api

# Database logs
tail -f /var/log/mysql/error.log
```

### Database Maintenance
```sql
-- Clean old visit records (optional, older than 1 year)
DELETE FROM visits WHERE visit_date < DATE_SUB(NOW(), INTERVAL 1 YEAR);

-- Check email notification status
SELECT email_type, status, COUNT(*)
FROM email_notifications
GROUP BY email_type, status;
```

## Backup Strategy

### Database Backup
```bash
# Daily backup script
mysqldump -u user -p cpp_visitor_form > backup_$(date +%Y%m%d).sql

# Automated backup (add to crontab)
0 2 * * * /path/to/backup-script.sh
```

### Application Backup
```bash
# Backup application files
tar -czf cpp-visitor-form-$(date +%Y%m%d).tar.gz cpp-visitor-form/
```

## Troubleshooting

### Common Issues

**❌ "Cannot connect to database"**
```bash
# Check MySQL status
systemctl status mysql

# Test connection
mysql -u user -p -e "SELECT 1;"
```

**❌ "Emails not sending"**
```bash
# Check SMTP settings in .env
# Test email configuration
node -e "
const nodemailer = require('nodemailer');
const transporter = nodemailer.createTransporter({
  host: 'smtp.gmail.com',
  port: 587,
  auth: { user: 'your-email', pass: 'your-password' }
});
transporter.verify().then(console.log).catch(console.error);
"
```

**❌ "QR codes not working"**
```bash
# Check QR token generation
curl http://localhost:3001/api/visitors/qr/test-token

# Verify database has qr_token column
mysql -u user -p -e "DESCRIBE cpp_visitor_form.visitors;"
```

**❌ "Form validation errors"**
- Check browser console for JavaScript errors
- Verify API endpoints are accessible
- Test with curl to isolate frontend vs backend issues

### Performance Optimization

**Database Indexing:**
```sql
-- Ensure proper indexes exist
SHOW INDEX FROM visitors;
SHOW INDEX FROM visits;

-- Add additional indexes if needed
CREATE INDEX idx_visit_date ON visits(visit_date);
CREATE INDEX idx_email_status ON email_notifications(status);
```

**Frontend Optimization:**
```bash
# Optimize build
cd frontend
npm run build

# Check bundle size
du -sh dist/
```

## Support & Updates

### Getting Help
1. Check the logs first (`pm2 logs` or console output)
2. Test individual API endpoints with curl
3. Review database for data consistency
4. Check email delivery logs in `email_notifications` table

### Updating the Application
```bash
# Backup first
cp -r cpp-visitor-form cpp-visitor-form-backup

# Update code
git pull origin main

# Update dependencies
cd backend && npm install
cd frontend && npm install

# Rebuild frontend
cd frontend && npm run build

# Restart services
pm2 restart cpp-visitor-api
```

### Version Information
- **Backend**: Node.js with Express, MySQL
- **Frontend**: React with Vite, Tailwind CSS
- **Features**: Email automation, QR codes, role-based logic
- **Security**: Rate limiting, input validation, CORS protection