import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging
from app.config.settings import settings

logger = logging.getLogger("kisan_nursery.email")

def send_otp_email(recipient_email: str, otp_code: str) -> bool:
    """
    Sends a real-time verification OTP email via Gmail SMTP using credentials from .env
    """
    try:
        sender_email = settings.SMTP_FROM_EMAIL
        password = settings.SMTP_PASSWORD
        smtp_host = settings.SMTP_HOST
        smtp_port = settings.SMTP_PORT

        if not password or not sender_email:
            logger.warning("SMTP credentials missing, skipping real email dispatch.")
            return False

        message = MIMEMultipart("alternative")
        message["Subject"] = f"🌱 {otp_code} is your KrushiLink Verification Code"
        message["From"] = f"KrushiLink <{sender_email}>"
        message["To"] = recipient_email

        # Plain text alternative
        text_content = f"""
KrushiLink - कृषी लिंक
डिजिटल कृषी व प्रमाणित रोपवाटिका नेटवर्क

Your One-Time Password (OTP) for KrushiLink login is: {otp_code}

This code is valid for 10 minutes. Please do not share this code with anyone.

KrushiLink Farmer Helpline: 1800-KRUSHI / 1800-123-456
Empowering Indian Agriculture with 100% Certified Seedlings & Agrarian Network.
"""

        # Rich HTML email template
        html_content = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {{
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f2f9f4;
      margin: 0;
      padding: 24px;
      color: #1a2e22;
    }}
    .card {{
      max-width: 520px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid #d3e7da;
      box-shadow: 0 4px 20px rgba(16, 124, 65, 0.08);
      overflow: hidden;
    }}
    .header {{
      background: linear-gradient(135deg, #065f46 0%, #047857 100%);
      color: #ffffff;
      padding: 28px 24px;
      text-align: center;
    }}
    .header h1 {{
      margin: 0;
      font-size: 24px;
      letter-spacing: -0.5px;
    }}
    .header p {{
      margin: 6px 0 0;
      font-size: 13px;
      color: #a7f3d0;
    }}
    .content {{
      padding: 32px 24px;
      text-align: center;
    }}
    .otp-box {{
      background: #ecfdf5;
      border: 2px dashed #059669;
      border-radius: 12px;
      padding: 18px 24px;
      margin: 24px 0;
      display: inline-block;
    }}
    .otp-code {{
      font-size: 38px;
      font-weight: 800;
      letter-spacing: 8px;
      color: #065f46;
      font-family: monospace, Courier, monospace;
    }}
    .badge {{
      display: inline-block;
      background: #e0f2fe;
      color: #0369a1;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 12px;
    }}
    .notice {{
      font-size: 13px;
      color: #52796f;
      line-height: 1.5;
      margin-top: 16px;
    }}
    .footer {{
      background: #f8faf9;
      border-top: 1px solid #e5ede8;
      padding: 16px 24px;
      text-align: center;
      font-size: 12px;
      color: #718378;
    }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>🌱 KrushiLink / कृषी लिंक</h1>
      <p>कृषी समृद्धी आणि प्रमाणित रोपवाटिका डिजिटल नेटवर्क</p>
    </div>
    <div class="content">
      <div class="badge">🛡️ KrushiLink Certified Agrarian Network</div>
      <h2 style="margin: 0; color: #065f46;">Your Login Verification Code</h2>
      <p style="color: #4a5d4e; font-size: 15px; margin: 8px 0;">Use the 6-digit code below to securely log into KrushiLink:</p>
      
      <div class="otp-box">
        <div class="otp-code">{otp_code}</div>
      </div>

      <p class="notice">
        ⏱️ This code will expire in <strong>10 minutes</strong>.<br>
        For security, please never share this OTP with anyone, including nursery staff.
      </p>
    </div>
    <div class="footer">
      KrushiLink • Govt. of India Seed Act Compliant • 100% Kisan Secure Escrow<br>
      Toll-Free Helpline: <strong>1800-KRUSHI / 1800-123-456</strong>
    </div>
  </div>
</body>
</html>
"""
        part1 = MIMEText(text_content, "plain")
        part2 = MIMEText(html_content, "html")
        message.attach(part1)
        message.attach(part2)

        server = smtplib.SMTP(smtp_host, smtp_port, timeout=10)
        server.starttls()
        server.login(sender_email, password)
        server.sendmail(sender_email, recipient_email, message.as_string())
        server.quit()
        logger.info(f"Successfully sent OTP email to {recipient_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email to {recipient_email}: {str(e)}")
        return False

def send_password_reset_email(recipient_email: str, otp_code: str) -> bool:
    """
    Sends a password reset OTP verification code via Gmail SMTP
    """
    try:
        sender_email = settings.SMTP_FROM_EMAIL
        password = settings.SMTP_PASSWORD
        smtp_host = settings.SMTP_HOST
        smtp_port = settings.SMTP_PORT

        if not password or not sender_email:
            logger.warning("SMTP credentials missing, skipping password reset email dispatch.")
            return False

        message = MIMEMultipart("alternative")
        message["Subject"] = f"🌱 {otp_code} is your KrushiLink Password Reset Code"
        message["From"] = f"KrushiLink Agritech <{sender_email}>"
        message["To"] = recipient_email

        text_content = f"""
KrushiLink - पासवर्ड रीसेट पडताळणी / Password Reset Verification

Your 6-digit OTP code to reset your account password is: {otp_code}

This code is strictly valid for 10 minutes.
If you did not request a password reset, please ignore this email or report to 1800-KRUSHI.

KrushiLink Agritech Digital Infrastructure © 2026
"""

        html_content = f"""
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body {{
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background-color: #f2f9f4;
      margin: 0;
      padding: 24px;
      color: #1a2e22;
    }}
    .card {{
      max-width: 520px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      border: 1px solid #d3e7da;
      box-shadow: 0 4px 20px rgba(16, 124, 65, 0.08);
      overflow: hidden;
    }}
    .header {{
      background: linear-gradient(135deg, #065f46 0%, #047857 100%);
      color: #ffffff;
      padding: 28px 24px;
      text-align: center;
    }}
    .header h1 {{
      margin: 0;
      font-size: 24px;
      letter-spacing: -0.5px;
    }}
    .header p {{
      margin: 6px 0 0;
      font-size: 13px;
      color: #a7f3d0;
    }}
    .content {{
      padding: 32px 24px;
      text-align: center;
    }}
    .otp-box {{
      background: #ecfdf5;
      border: 2px dashed #059669;
      border-radius: 12px;
      padding: 18px 24px;
      margin: 24px 0;
      display: inline-block;
    }}
    .otp-code {{
      font-size: 38px;
      font-weight: 800;
      letter-spacing: 8px;
      color: #065f46;
      font-family: monospace, Courier, monospace;
    }}
    .badge {{
      display: inline-block;
      background: #fef3c7;
      color: #92400e;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 12px;
    }}
    .notice {{
      font-size: 13px;
      color: #475569;
      line-height: 1.5;
      margin-top: 16px;
    }}
    .footer {{
      background: #f8fafc;
      border-top: 1px solid #e2e8f0;
      padding: 16px 24px;
      text-align: center;
      font-size: 12px;
      color: #64748b;
    }}
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <h1>🌱 KrushiLink / कृषी लिंक</h1>
      <p>Password Reset Security Service • पासवर्ड रीसेट सुरक्षा</p>
    </div>
    <div class="content">
      <div class="badge">🔒 Identity Verification Request</div>
      <h2 style="margin: 0; color: #065f46;">Password Reset Verification Code</h2>
      <p style="color: #334155; font-size: 15px; margin: 8px 0;">
        We received a request to reset your password. Use the 6-digit code below to verify your identity:
      </p>
      
      <div class="otp-box">
        <div class="otp-code">{otp_code}</div>
      </div>

      <p class="notice">
        ⏱️ This code will expire in <strong>10 minutes</strong>.<br>
        If you did not request this code, no action is needed. Your account remains safe.
      </p>
    </div>
    <div class="footer">
      KrushiLink 256-bit SSL Protected • Kisan Agro Infrastructure<br>
      Toll-Free Kisan Helpline: <strong>1800-KRUSHI / 1800-425-1555</strong>
    </div>
  </div>
</body>
</html>
"""
        part1 = MIMEText(text_content, "plain")
        part2 = MIMEText(html_content, "html")
        message.attach(part1)
        message.attach(part2)

        server = smtplib.SMTP(smtp_host, smtp_port, timeout=10)
        server.starttls()
        server.login(sender_email, password)
        server.sendmail(sender_email, recipient_email, message.as_string())
        server.quit()
        logger.info(f"Successfully sent password reset email to {recipient_email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send password reset email to {recipient_email}: {str(e)}")
        return False
