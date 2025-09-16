-- CPP Visitor Form Database Schema
CREATE DATABASE cpp_visitor_form;
USE cpp_visitor_form;

-- Visitors table for storing visitor information
CREATE TABLE visitors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    address TEXT,
    zip_code VARCHAR(20),
    role ENUM('sales_rep', 'homeowner', 'gc', 'subcontractor', 'architect', 'interior_designer') NOT NULL,
    qr_token VARCHAR(64) UNIQUE,
    is_repeat_visitor BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_qr_token (qr_token),
    INDEX idx_role (role)
);

-- Visits table for tracking each visit instance
CREATE TABLE visits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    visit_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    appointment_booked BOOLEAN DEFAULT FALSE,
    appointment_type ENUM('showroom', 'consultation', 'other') NULL,
    notes TEXT,
    FOREIGN KEY (visitor_id) REFERENCES visitors(id) ON DELETE CASCADE,
    INDEX idx_visitor_id (visitor_id),
    INDEX idx_visit_date (visit_date)
);

-- Email notifications log
CREATE TABLE email_notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    visit_id INT NOT NULL,
    email_type ENUM('welcome_builder', 'appointment_confirmation', 'internal_notification') NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('sent', 'failed', 'pending') DEFAULT 'pending',
    error_message TEXT NULL,
    FOREIGN KEY (visitor_id) REFERENCES visitors(id) ON DELETE CASCADE,
    FOREIGN KEY (visit_id) REFERENCES visits(id) ON DELETE CASCADE,
    INDEX idx_visitor_id (visitor_id),
    INDEX idx_email_type (email_type)
);

-- Settings table for application configuration
CREATE TABLE settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default settings
INSERT INTO settings (setting_key, setting_value, description) VALUES
('company_name', 'CPP', 'Company name for branding'),
('notification_email', 'team@cpp.com', 'Internal team notification email'),
('privacy_policy_text', 'We respect your privacy. We do not share your information with third parties. We do not sell your information. This information is collected only to stay organized and keep track of visitors. We do not keep your business card.', 'Privacy disclaimer text');