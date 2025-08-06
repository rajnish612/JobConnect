const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: `"JobConnect Platform" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    };

    const result = await transporter.sendMail(mailOptions);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const getOTPEmailTemplate = (name, otp, purpose = 'verification') => {
  const purposeText = {
    'verification': 'verify your account',
    'password-reset': 'reset your password',
    'email-change': 'change your email address'
  };

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>JobConnect - OTP Verification</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .otp-box { background: #f8fafc; border: 2px dashed #3b82f6; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0; }
        .otp-code { font-size: 32px; font-weight: bold; color: #3b82f6; letter-spacing: 5px; margin: 10px 0; }
        .warning { background: #fef3cd; border-left: 4px solid #f59e0b; padding: 15px; margin: 20px 0; border-radius: 5px; }
        .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 14px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 10px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 JobConnect Security</h1>
          <p>One-Time Password (OTP) Verification</p>
        </div>
        
        <div class="content">
          <h2>Hello ${name || 'User'},</h2>
          <p>You requested to <strong>${purposeText[purpose] || 'verify your account'}</strong> on JobConnect platform.</p>
          
          <div class="otp-box">
            <p>Your verification code is:</p>
            <div class="otp-code">${otp}</div>
            <p><strong>Valid for 10 minutes</strong></p>
          </div>
          
          <div class="warning">
            <strong>⚠️ Security Notice:</strong>
            <ul style="margin: 10px 0; padding-left: 20px;">
              <li>Never share this code with anyone</li>
              <li>JobConnect will never ask for your OTP via phone or email</li>
              <li>This code expires in 10 minutes</li>
              <li>If you didn't request this, please ignore this email</li>
            </ul>
          </div>
          
          <p>If you have any questions or concerns, please contact our support team.</p>
          
          <p>Best regards,<br><strong>JobConnect Team</strong></p>
        </div>
        
        <div class="footer">
          <p>This is an automated email. Please do not reply to this message.</p>
          <p>© 2024 JobConnect Platform. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

const sendOTPEmail = async (email, name, otp, purpose = 'verification') => {
  const subject = `JobConnect - Your OTP Code: ${otp}`;
  const html = getOTPEmailTemplate(name, otp, purpose);
  
  return await sendEmail(email, subject, html);
};

const sendWelcomeEmail = async (email, name) => {
  const subject = 'Welcome to JobConnect! 🎉';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Welcome to JobConnect</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
        .feature { display: flex; align-items: center; margin: 15px 0; }
        .feature-icon { margin-right: 15px; font-size: 24px; }
        .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Welcome to JobConnect!</h1>
          <p>Your account has been successfully verified</p>
        </div>
        
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>Congratulations! Your JobConnect account is now active and ready to use.</p>
          
          <h3>🚀 What's Next?</h3>
          <div class="feature">
            <span class="feature-icon">👤</span>
            <span><strong>Complete Your Profile:</strong> Add your skills, experience, and bio</span>
          </div>
          <div class="feature">
            <span class="feature-icon">💼</span>
            <span><strong>Showcase Projects:</strong> Upload your best work and GitHub repos</span>
          </div>
          <div class="feature">
            <span class="feature-icon">🔍</span>
            <span><strong>Get Discovered:</strong> Let recruiters find you based on your skills</span>
          </div>
          
          <div style="text-align: center;">
            <a href="${process.env.CLIENT_URL || 'http://localhost:5175'}" class="button">Complete Your Profile</a>
          </div>
          
          <p>If you have any questions, feel free to reach out to our support team.</p>
          
          <p>Happy job hunting!<br><strong>The JobConnect Team</strong></p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return await sendEmail(email, subject, html);
};

module.exports = {
  sendEmail,
  generateOTP,
  sendOTPEmail,
  sendWelcomeEmail
};