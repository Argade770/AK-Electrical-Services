# AK Electrical Services - Full Stack

React + Vite frontend and Python Flask + SQLite backend. Existing product/category/offer pages and GST-free admin bill generation are retained.

## Requirements
- Node.js 18+
- Python 3.10+

## Start backend (Terminal 1)
```bash
cd backend
python -m venv venv
# Windows: venv\\Scripts\\activate
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python app.py
```
Backend: http://127.0.0.1:5000

## First-time Admin Setup
With backend running, open http://127.0.0.1:5000/setup. Create a username (3+ chars) and password (8+ chars). Then use **Admin** in the website navbar to login. Admin credentials are stored as password hashes in SQLite, not localStorage.

## Start frontend (Terminal 2)
```bash
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually http://localhost:5173).

## Features
- User registration and login (passwords hashed by Flask)
- User dashboard: own service requests and current status
- Service booking form
- Admin login and protected dashboard
- Admin can view registered users, update/delete service requests, and manage contact message statuses
- Admin credential change
- Existing products, offers, materials and GST-free bill generation retained

## Important
This is a local development setup. Before public deployment, configure a strong `SECRET_KEY`, HTTPS, production CORS origins, secure cookie settings and a production database. Never use Flask debug mode in production.


## Role-based login and responsive layout
- `/login` is the shared login page with User/Admin role selection.
- User login uses the registered email and redirects to `/my-requests`.
- Admin login uses the admin username and redirects to `/admin-dashboard`.
- User registration remains available from the shared login page.
- `/admin` also opens the same role-selection login page.
- The header uses a mobile hamburger menu; product, forms and dashboard tables adapt to smaller screens.
