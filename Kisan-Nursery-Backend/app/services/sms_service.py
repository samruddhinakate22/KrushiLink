import logging

logger = logging.getLogger("kisan_nursery.sms")

def send_otp_sms(phone_number: str, otp_code: str) -> bool:
    """
    Simulates / handles SMS OTP dispatch to the 10-digit Indian phone number.
    Logs the OTP for seamless mobile testing and verification.
    """
    logger.info(f"[SMS DISPATCH] Sending 6-Digit OTP: {otp_code} to +91-{phone_number}")
    print("\n==========================================")
    print(f"[REALTIME SMS DISPATCH] Phone: +91 {phone_number}")
    print(f"OTP Code: {otp_code}")
    print(f"Valid for: 10 minutes")
    print("==========================================\n")
    return True
