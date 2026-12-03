const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

exports.sendEmail = async ({ to, subject, html }) => {
  if (!process.env.SMTP_USER) {
    console.log(`[email skipped - no SMTP config] To: ${to} | Subject: ${subject}`);
    return;
  }
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html
  });
};

exports.otpEmailTemplate = (name, otp) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
    <h2 style="color:#0c831f">GreenCart</h2>
    <p>Hi ${name},</p>
    <p>Your verification code is:</p>
    <h1 style="letter-spacing:4px;color:#0c831f">${otp}</h1>
    <p>This code expires in 10 minutes. If you didn't request this, ignore this email.</p>
  </div>
`;

exports.resetEmailTemplate = (name, resetUrl) => `
  <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto">
    <h2 style="color:#0c831f">GreenCart</h2>
    <p>Hi ${name},</p>
    <p>You requested a password reset. Click the link below (valid for 30 minutes):</p>
    <a href="${resetUrl}" style="background:#0c831f;color:#fff;padding:10px 20px;border-radius:6px;text-decoration:none">Reset Password</a>
  </div>
`;
