# AK Electrical Services - Flask Backend

## Run

```bash
cd backend
python -m venv venv
# Windows: venv\\Scripts\\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py
```

Backend runs at http://127.0.0.1:5000. SQLite database is created automatically at `backend/ak_electrical.db`.

## First admin setup

Open http://127.0.0.1:5000/setup once and create the admin username/password (username 3+ chars, password 8+ chars). Then use the website Admin link to sign in.

## Security before deployment

Set a strong random `SECRET_KEY` environment variable, use HTTPS, configure production CORS origins, and use a production database. This development build uses Flask cookie sessions and password hashes. Do not expose Flask's development server to the public internet.

## Brevo Email OTP (Customer Password Reset)

1. Copy `.env.example` to `.env` in this `backend` folder.
2. Fill in your Brevo SMTP login and the newly generated SMTP key in `SMTP_PASSWORD`.
3. Set `SMTP_SENDER_EMAIL` to an email address verified/authorized in your Brevo account. Do not use the SMTP login as sender unless Brevo has authorized it.
4. Keep `.env` private; never commit it or share SMTP keys.
5. Install dependencies with `pip install -r requirements.txt`, then start the API with `python app.py`.

Customer login now includes **Forgot password?**. The flow sends a 6-digit OTP to the registered email, expires after 5 minutes, allows up to 5 attempts, and gives a 10-minute password-reset session after successful verification. OTP requests are throttled to one per minute per account.

Note: the current Admin model has no registered email field, and Admin login uses a username. Admin username/password recovery by email is therefore not enabled in this update. Add and verify an Admin email address before enabling Admin account recovery.
