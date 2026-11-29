import os
import json
import secrets
import smtplib
import hashlib

from dotenv import load_dotenv
from email.message import EmailMessage
from datetime import datetime, timedelta
from functools import wraps

from flask import (
    Flask, request, jsonify, session,
    redirect, url_for, render_template, flash
)

from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS

from werkzeug.security import (
    generate_password_hash,
    check_password_hash
)

from werkzeug.utils import secure_filename


# ---------------- CONFIGURATION ----------------

BASE = os.path.abspath(os.path.dirname(__file__))
load_dotenv(os.path.join(BASE, '.env'))

app = Flask(__name__)

app.config['SECRET_KEY'] = os.environ.get(
    'SECRET_KEY',
    'change-this-secret-before-deployment'
)

# Session Cookie Settings for Vercel + Render
app.config['SESSION_COOKIE_SAMESITE'] = 'None'
app.config['SESSION_COOKIE_SECURE'] = True
app.config['SESSION_COOKIE_HTTPONLY'] = True

# Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get(
    'DATABASE_URL',
    'sqlite:///' + os.path.join(BASE, 'ak_electrical.db')
)

app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Upload Configuration
app.config['UPLOAD_FOLDER'] = os.path.join(
    BASE, 'static', 'uploads'
)

app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024

# Initialize Database
db = SQLAlchemy(app)

os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

# CORS Configuration for Vercel Frontend
CORS(
    app,
    supports_credentials=True,
    origins=[
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'https://ak-electrical-services-chi.vercel.app'
    ]
)



# ---------------- DATABASE MODELS ----------------

class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(
        db.String(80), unique=True, nullable=False
    )
    password_hash = db.Column(db.String(255), nullable=False)


class Product(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(160), nullable=False)
    category = db.Column(db.String(100), default='Electrical')
    description = db.Column(db.Text, default='')
    price = db.Column(db.Float, nullable=False, default=0)
    image = db.Column(db.String(255), default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Offer(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(160), nullable=False)
    description = db.Column(db.Text, default='')
    image = db.Column(db.String(255), default='')
    active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Material(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(160), nullable=False)
    unit = db.Column(db.String(40), default='Nos')
    price = db.Column(db.Float, default=0)
    notes = db.Column(db.String(255), default='')


class Bill(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    bill_no = db.Column(db.String(40), unique=True, nullable=False)
    customer = db.Column(db.String(160), nullable=False)
    phone = db.Column(db.String(30), default='')
    address = db.Column(db.Text, default='')
    items = db.Column(db.Text, nullable=False)
    subtotal = db.Column(db.Float, default=0)
    discount = db.Column(db.Float, default=0)
    total = db.Column(db.Float, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Contact(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120))
    email = db.Column(db.String(160))
    phone = db.Column(db.String(30))
    address = db.Column(db.Text)
    work_type = db.Column(db.String(100))
    subject = db.Column(db.String(160))
    message = db.Column(db.Text)
    status = db.Column(db.String(30), default='New')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), unique=True, nullable=False)
    phone = db.Column(db.String(30), default='')
    address = db.Column(db.Text, default='')
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class PasswordOTP(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey('user.id'),
        nullable=False
    )
    otp_hash = db.Column(db.String(64), nullable=False)
    expires_at = db.Column(db.DateTime, nullable=False)
    attempts = db.Column(db.Integer, default=0)
    verified_at = db.Column(db.DateTime)
    reset_token_hash = db.Column(db.String(64))
    reset_token_expires_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class Activity(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    actor = db.Column(
        db.String(40), nullable=False, default='Admin'
    )
    action = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, default='')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)


class ServiceRequest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(
        db.Integer,
        db.ForeignKey('user.id'),
        nullable=False
    )
    work_type = db.Column(db.String(120), nullable=False)
    address = db.Column(db.Text, nullable=False)
    details = db.Column(db.Text, default='')
    status = db.Column(db.String(30), default='New')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship(
        'User',
        backref='service_requests'
    )


# ---------------- HELPER FUNCTIONS ----------------

def log_activity(action, description, actor='Admin'):
    db.session.add(
        Activity(
            actor=actor,
            action=action,
            description=description
        )
    )


def _sha256(value):
    return hashlib.sha256(
        value.encode('utf-8')
    ).hexdigest()


def phone_digits(value):
    return ''.join(
        ch for ch in (value or '') if ch.isdigit()
    )


# ---------------- BREVO SMTP OTP FUNCTION ----------------

# ---------------- BREVO API OTP FUNCTION ----------------

def _send_password_otp(recipient, otp):
    import json
    import urllib.request
    import urllib.error

    api_key = os.environ.get(
        'BREVO_API_KEY', ''
    ).strip()

    sender = os.environ.get(
        'SMTP_SENDER_EMAIL', ''
    ).strip()

    sender_name = os.environ.get(
        'SMTP_SENDER_NAME',
        'AK Electrical Services'
    ).strip()

    if not api_key or not sender:
        raise RuntimeError(
            'Brevo API configuration is incomplete.'
        )

    payload = {
        "sender": {
            "name": sender_name,
            "email": sender
        },
        "to": [
            {"email": recipient}
        ],
        "subject": "AK Electrical Services - Password Reset OTP",
        "textContent": (
            f"Your AK Electrical Services password reset OTP is: {otp}\n\n"
            "This OTP expires in 5 minutes. "
            "Do not share it with anyone. "
            "If you did not request this, you can ignore this email."
        )
    }

    request = urllib.request.Request(
        "https://api.brevo.com/v3/smtp/email",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "accept": "application/json",
            "api-key": api_key,
            "content-type": "application/json"
        },
        method="POST"
    )

    try:
        with urllib.request.urlopen(
            request,
            timeout=30
        ) as response:

            app.logger.info(
                "Brevo API accepted OTP email. Status: %s",
                response.status
            )

    except urllib.error.HTTPError as error:
        error_body = error.read().decode(
            "utf-8",
            errors="replace"
        )

        app.logger.error(
            "Brevo API email failed: %s",
            error_body
        )

        raise RuntimeError(
            "Brevo API email sending failed."
        ) from error

    except Exception:
        app.logger.exception(
            "Brevo API connection failed."
        )
        raise

# ---------------- AUTHENTICATION DECORATORS ----------------

def admin_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not session.get('admin_id'):
            if request.path.startswith('/api/'):
                return jsonify({
                    'error': 'Admin login required'
                }), 401

            return redirect(url_for('login'))

        return fn(*args, **kwargs)

    return wrapped


def user_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not session.get('user_id'):
            return jsonify({
                'error': 'Please login first.'
            }), 401

        return fn(*args, **kwargs)

    return wrapped


def admin_api_required(fn):
    @wraps(fn)
    def wrapped(*args, **kwargs):
        if not session.get('admin_id'):
            return jsonify({
                'error': 'Admin login required.'
            }), 401

        return fn(*args, **kwargs)

    return wrapped


# ---------------- IMAGE UPLOAD ----------------

def save_image(file):
    if not file or not file.filename:
        return ''

    ext = os.path.splitext(
        secure_filename(file.filename)
    )[1].lower()

    if ext not in {
        '.png', '.jpg', '.jpeg', '.webp', '.gif'
    }:
        raise ValueError(
            'Only PNG, JPG, WEBP or GIF images are allowed.'
        )

    filename = secrets.token_hex(8) + ext

    file.save(
        os.path.join(
            app.config['UPLOAD_FOLDER'],
            filename
        )
    )

    return '/static/uploads/' + filename


# ---------------- WEB PAGES ----------------

@app.get('/')
def index():
    return redirect('/admin')


@app.route('/setup', methods=['GET', 'POST'])
def setup():
    if Admin.query.first():
        return redirect(url_for('login'))

    if request.method == 'POST':
        username = request.form.get(
            'username', ''
        ).strip()

        password = request.form.get('password', '')

        if len(username) < 3 or len(password) < 8:
            flash(
                'Username must be 3+ characters and password 8+ characters.',
                'error'
            )
        else:
            admin = Admin(
                username=username,
                password_hash=generate_password_hash(password)
            )

            db.session.add(admin)
            db.session.commit()

            flash(
                'Admin created. Please login.',
                'success'
            )

            return redirect(url_for('login'))

    return render_template('setup.html')


@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get(
            'username', ''
        ).strip()

        password = request.form.get('password', '')

        admin = Admin.query.filter_by(
            username=username
        ).first()

        if admin and check_password_hash(
            admin.password_hash,
            password
        ):
            session.clear()
            session['admin_id'] = admin.id
            session['admin_username'] = admin.username

            return redirect('/admin')

        flash(
            'Invalid username or password.',
            'error'
        )

    return render_template('login.html')


@app.get('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))


@app.get('/admin')
@admin_required
def dashboard():
    return render_template(
        'dashboard.html',
        products=Product.query.order_by(
            Product.id.desc()
        ).all(),
        offers=Offer.query.order_by(
            Offer.id.desc()
        ).all(),
        materials=Material.query.order_by(
            Material.id.desc()
        ).all(),
        bills=Bill.query.order_by(
            Bill.id.desc()
        ).limit(20).all(),
        contacts=Contact.query.order_by(
            Contact.id.desc()
        ).all(),
        username=session.get('admin_username')
    )


# ---------------- PRODUCTS ----------------

@app.post('/admin/products')
@admin_required
def add_product():
    try:
        image = save_image(
            request.files.get('image')
        )

        product = Product(
            name=request.form.get(
                'name', ''
            ).strip(),
            category=request.form.get(
                'category', 'Electrical'
            ),
            description=request.form.get(
                'description', ''
            ),
            price=float(
                request.form.get('price') or 0
            ),
            image=image
        )

        if not product.name:
            raise ValueError(
                'Product name is required.'
            )

        db.session.add(product)
        db.session.commit()

        flash('Product added.', 'success')

    except Exception as e:
        db.session.rollback()
        flash(str(e), 'error')

    return redirect('/admin#products')


@app.post('/admin/products/<int:id>/delete')
@admin_required
def delete_product(id):
    product = db.session.get(Product, id)

    if product:
        db.session.delete(product)
        db.session.commit()

    return redirect('/admin#products')


# ---------------- OFFERS ----------------

@app.post('/admin/offers')
@admin_required
def add_offer():
    try:
        offer = Offer(
            title=request.form.get(
                'title', ''
            ).strip(),
            description=request.form.get(
                'description', ''
            ),
            image=save_image(
                request.files.get('image')
            )
        )

        if not offer.title:
            raise ValueError(
                'Offer title is required.'
            )

        db.session.add(offer)
        db.session.commit()

        flash('Offer uploaded.', 'success')

    except Exception as e:
        db.session.rollback()
        flash(str(e), 'error')

    return redirect('/admin#offers')


@app.post('/admin/offers/<int:id>/delete')
@admin_required
def delete_offer(id):
    offer = db.session.get(Offer, id)

    if offer:
        db.session.delete(offer)
        db.session.commit()

    return redirect('/admin#offers')


# ---------------- MATERIALS ----------------

@app.post('/admin/materials')
@admin_required
def add_material():
    try:
        material = Material(
            name=request.form.get(
                'name', ''
            ).strip(),
            unit=request.form.get(
                'unit', 'Nos'
            ),
            price=float(
                request.form.get('price') or 0
            ),
            notes=request.form.get(
                'notes', ''
            )
        )

        if not material.name:
            raise ValueError(
                'Material name is required.'
            )

        db.session.add(material)
        db.session.commit()

        flash('Material added.', 'success')

    except Exception as e:
        db.session.rollback()
        flash(str(e), 'error')

    return redirect('/admin#materials')


@app.post('/admin/materials/<int:id>/delete')
@admin_required
def delete_material(id):
    material = db.session.get(Material, id)

    if material:
        db.session.delete(material)
        db.session.commit()

    return redirect('/admin#materials')


# ---------------- BILLS (NO GST) ----------------

@app.post('/admin/bills')
@admin_required
def create_bill():
    try:
        customer = request.form.get(
            'customer', ''
        ).strip()

        phone = request.form.get(
            'phone', ''
        ).strip()

        address = request.form.get(
            'address', ''
        )

        digits = phone_digits(phone)

        if len(digits) != 10 or digits[0] not in '6789':
            raise ValueError(
                'Enter a valid 10-digit Indian mobile number.'
            )

        names = request.form.getlist('item_name[]')
        quantities = request.form.getlist('qty[]')
        rates = request.form.getlist('rate[]')

        rows = []
        subtotal = 0

        for name, qty, rate in zip(
            names, quantities, rates
        ):
            if not name.strip():
                continue

            quantity = float(qty)
            item_rate = float(rate)

            if quantity <= 0 or item_rate < 0:
                raise ValueError(
                    'Quantity must be positive and rate cannot be negative.'
                )

            amount = quantity * item_rate
            subtotal += amount

            rows.append({
                'name': name.strip(),
                'qty': quantity,
                'rate': item_rate,
                'amount': amount
            })

        discount = max(
            0,
            float(request.form.get('discount') or 0)
        )

        total = max(0, subtotal - discount)

        if not customer or not rows:
            raise ValueError(
                'Customer name and at least one bill item are required.'
            )

        bill = Bill(
            bill_no='AK-' + datetime.now().strftime(
                '%y%m%d%H%M%S'
            ),
            customer=customer,
            phone=phone,
            address=address,
            items=json.dumps(rows),
            subtotal=subtotal,
            discount=discount,
            total=total
        )

        db.session.add(bill)
        db.session.flush()

        log_activity(
            'Bill created',
            f'{bill.bill_no} created for {bill.customer}'
        )

        db.session.commit()

        return redirect(
            url_for('print_bill', id=bill.id)
        )

    except Exception as e:
        db.session.rollback()
        flash(str(e), 'error')

        return redirect('/admin#billing')


@app.get('/admin/bills/<int:id>/print')
@admin_required
def print_bill(id):
    bill = db.session.get(Bill, id)

    if not bill:
        return 'Bill not found', 404

    return render_template(
        'bill.html',
        bill=bill,
        items=json.loads(bill.items)
    )


# ---------------- CONTACT AND PUBLIC APIs ----------------

@app.post('/api/contacts')
def api_contact():
    data = request.get_json(silent=True) or {}

    required = [
        'name', 'phone', 'subject', 'message'
    ]

    if any(
        not str(data.get(key, '')).strip()
        for key in required
    ):
        return jsonify({
            'error': 'Name, phone, subject and message are required.'
        }), 400

    contact = Contact(
        name=data.get('name'),
        email=data.get('email'),
        phone=data.get('phone'),
        address=data.get('address'),
        work_type=data.get('workType'),
        subject=data.get('subject'),
        message=data.get('message')
    )

    db.session.add(contact)
    db.session.commit()

    return jsonify({
        'message': 'Contact saved',
        'id': contact.id
    }), 201


@app.get('/api/products')
def api_products():
    products = Product.query.order_by(
        Product.id.desc()
    ).all()

    return jsonify([
        {
            'id': p.id,
            'name': p.name,
            'category': p.category,
            'description': p.description,
            'price': p.price,
            'image': p.image
        }
        for p in products
    ])


@app.get('/api/offers')
def api_offers():
    offers = Offer.query.filter_by(
        active=True
    ).all()

    return jsonify([
        {
            'id': o.id,
            'title': o.title,
            'description': o.description,
            'image': o.image
        }
        for o in offers
    ])


@app.get('/api/materials')
def api_materials():
    materials = Material.query.all()

    return jsonify([
        {
            'id': m.id,
            'name': m.name,
            'unit': m.unit,
            'price': m.price,
            'notes': m.notes
        }
        for m in materials
    ])


@app.get('/api/contacts')
@admin_required
def api_contacts():
    contacts = Contact.query.order_by(
        Contact.id.desc()
    ).all()

    return jsonify([
        {
            'id': c.id,
            'name': c.name,
            'email': c.email,
            'phone': c.phone,
            'address': c.address,
            'workType': c.work_type,
            'subject': c.subject,
            'message': c.message,
            'status': c.status,
            'created_at': c.created_at.isoformat()
        }
        for c in contacts
    ])



# ---------------- ADMIN AUTHENTICATION APIs ----------------

@app.post('/api/admin/login')
def api_admin_login():
    data = request.get_json(silent=True) or {}

    admin = Admin.query.filter_by(
        username=str(data.get('username', '')).strip()
    ).first()

    if not admin or not check_password_hash(
        admin.password_hash,
        str(data.get('password', ''))
    ):
        return jsonify({
            'error': 'Invalid admin username or password.'
        }), 401

    session.clear()
    session['admin_id'] = admin.id
    session['admin_username'] = admin.username

    return jsonify({
        'message': 'Admin login successful.',
        'username': admin.username
    })


@app.get('/api/admin/me')
@admin_api_required
def api_admin_me():
    return jsonify({
        'username': session.get('admin_username')
    })


@app.post('/api/admin/change-credentials')
@admin_api_required
def api_admin_change_credentials():
    data = request.get_json(silent=True) or {}

    admin = db.session.get(
        Admin,
        session['admin_id']
    )

    current = str(data.get('currentPassword', ''))
    username = str(data.get('username', '')).strip()
    new_password = str(data.get('newPassword', ''))

    if not check_password_hash(
        admin.password_hash,
        current
    ):
        return jsonify({
            'error': 'Current password is incorrect.'
        }), 400

    if len(username) < 3 or len(new_password) < 8:
        return jsonify({
            'error': 'Username must be 3+ characters and password 8+ characters.'
        }), 400

    other = Admin.query.filter(
        Admin.username == username,
        Admin.id != admin.id
    ).first()

    if other:
        return jsonify({
            'error': 'Username is already in use.'
        }), 409

    admin.username = username
    admin.password_hash = generate_password_hash(
        new_password
    )

    session['admin_username'] = username
    db.session.commit()

    return jsonify({
        'message': 'Admin credentials updated.'
    })


@app.post('/api/admin/logout')
def api_admin_logout():
    session.clear()

    return jsonify({
        'message': 'Logged out.'
    })


@app.post('/api/admin/setup')
def api_admin_setup():
    if Admin.query.first():
        return jsonify({
            'error': 'Admin is already configured. Use the existing admin login.'
        }), 409

    data = request.get_json(silent=True) or {}

    username = str(
        data.get('username', '')
    ).strip()

    password = str(
        data.get('password', '')
    )

    if len(username) < 3 or len(password) < 8:
        return jsonify({
            'error': 'Username must be 3+ characters and password 8+ characters.'
        }), 400

    admin = Admin(
        username=username,
        password_hash=generate_password_hash(password)
    )

    db.session.add(admin)
    db.session.commit()

    return jsonify({
        'message': 'Admin account created. You can login now.'
    }), 201


# ---------------- USER REGISTRATION ----------------

@app.post('/api/auth/register')
def api_register():
    data = request.get_json(silent=True) or {}

    name = str(data.get('name', '')).strip()
    email = str(data.get('email', '')).strip().lower()
    phone = str(data.get('phone', '')).strip()
    address = str(data.get('address', '')).strip()
    password = str(data.get('password', ''))

    digits = phone_digits(phone)

    if not name or not email or len(password) < 8:
        return jsonify({
            'error': 'Name, email and password (8+ characters) are required.'
        }), 400

    if '@' not in email:
        return jsonify({
            'error': 'Enter a valid email address.'
        }), 400

    if len(digits) != 10 or digits[0] not in '6789':
        return jsonify({
            'error': 'Enter a valid 10-digit Indian mobile number.'
        }), 400

    if User.query.filter_by(email=email).first():
        return jsonify({
            'error': 'An account with this email already exists.'
        }), 409

    if User.query.filter_by(phone=phone).first():
        return jsonify({
            'error': 'This mobile number is already linked to another account.'
        }), 409

    if not address:
        return jsonify({
            'error': 'Enter your full address.'
        }), 400

    user = User(
        name=name,
        email=email,
        phone=phone,
        address=address,
        password_hash=generate_password_hash(password)
    )

    db.session.add(user)
    db.session.commit()

    session.clear()
    session['user_id'] = user.id
    session['user_name'] = user.name

    return jsonify({
        'message': 'Registration successful.',
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email
        }
    }), 201


# ---------------- FORGOT PASSWORD: REQUEST OTP ----------------

@app.post('/api/auth/forgot-password/request')
def api_forgot_password_request():
    data = request.get_json(silent=True) or {}

    email = str(
        data.get('email', '')
    ).strip().lower()

    if not email or '@' not in email:
        return jsonify({
            'error': 'Enter a valid registered email address.'
        }), 400

    user = User.query.filter_by(
        email=email
    ).first()

    app.logger.info(
        'Forgot password request. Registered account found: %s',
        bool(user)
    )

    # Same response for existing and non-existing emails.
    if user:
        recent = PasswordOTP.query.filter_by(
            user_id=user.id
        ).filter(
            PasswordOTP.created_at >=
            datetime.utcnow() - timedelta(minutes=1)
        ).first()

        if recent:
            return jsonify({
                'message': 'Please wait one minute before requesting another OTP.'
            })

        otp = f'{secrets.randbelow(1000000):06d}'

        record = PasswordOTP(
            user_id=user.id,
            otp_hash=_sha256(otp),
            expires_at=datetime.utcnow() + timedelta(minutes=5)
        )

        db.session.add(record)
        db.session.commit()

        try:
            _send_password_otp(user.email, otp)

        except Exception:
            db.session.delete(record)
            db.session.commit()

            app.logger.exception(
                'Brevo email send failed'
            )

            return jsonify({
                'error': 'Unable to send OTP. Check SMTP settings and verified sender email.'
            }), 503

    return jsonify({
        'message': 'If this email is registered, an OTP has been sent. Check inbox and spam folder.'
    })


# ---------------- VERIFY OTP ----------------

@app.post('/api/auth/forgot-password/verify')
def api_forgot_password_verify():
    data = request.get_json(silent=True) or {}

    email = str(
        data.get('email', '')
    ).strip().lower()

    otp = str(
        data.get('otp', '')
    ).strip()

    user = User.query.filter_by(
        email=email
    ).first()

    record = (
        PasswordOTP.query
        .filter_by(user_id=user.id)
        .order_by(PasswordOTP.created_at.desc())
        .first()
        if user else None
    )

    now = datetime.utcnow()

    if (
        not record
        or record.verified_at
        or record.expires_at < now
        or record.attempts >= 5
    ):
        return jsonify({
            'error': 'OTP is invalid or expired. Request a new code.'
        }), 400

    record.attempts += 1

    if not secrets.compare_digest(
        record.otp_hash,
        _sha256(otp)
    ):
        db.session.commit()

        return jsonify({
            'error': 'Incorrect OTP. Please try again.'
        }), 400

    reset_token = secrets.token_urlsafe(32)

    record.verified_at = now
    record.reset_token_hash = _sha256(reset_token)
    record.reset_token_expires_at = (
        now + timedelta(minutes=10)
    )

    db.session.commit()

    return jsonify({
        'message': 'Email verified. Set your new password.',
        'reset_token': reset_token
    })


# ---------------- RESET PASSWORD ----------------

@app.post('/api/auth/forgot-password/reset')
def api_forgot_password_reset():
    data = request.get_json(silent=True) or {}

    email = str(
        data.get('email', '')
    ).strip().lower()

    token = str(
        data.get('reset_token', '')
    )

    password = str(
        data.get('new_password', '')
    )

    if len(password) < 8:
        return jsonify({
            'error': 'New password must be at least 8 characters.'
        }), 400

    user = User.query.filter_by(
        email=email
    ).first()

    record = (
        PasswordOTP.query
        .filter_by(user_id=user.id)
        .order_by(PasswordOTP.created_at.desc())
        .first()
        if user else None
    )

    if (
        not record
        or not record.reset_token_hash
        or not record.reset_token_expires_at
        or record.reset_token_expires_at < datetime.utcnow()
        or not secrets.compare_digest(
            record.reset_token_hash,
            _sha256(token)
        )
    ):
        return jsonify({
            'error': 'Password reset session expired. Please request a new OTP.'
        }), 400

    user.password_hash = generate_password_hash(password)

    record.reset_token_hash = None
    record.reset_token_expires_at = None

    db.session.commit()

    return jsonify({
        'message': 'Password reset successful. You can now login with your new password.'
    })


# ---------------- USER LOGIN ----------------

@app.post('/api/auth/login')
def api_user_login():
    data = request.get_json(silent=True) or {}

    email = str(
        data.get('email', '')
    ).strip().lower()

    password = str(
        data.get('password', '')
    )

    user = User.query.filter_by(
        email=email
    ).first()

    if not user or not check_password_hash(
        user.password_hash,
        password
    ):
        return jsonify({
            'error': 'Invalid email or password.'
        }), 401

    session.clear()
    session['user_id'] = user.id
    session['user_name'] = user.name

    return jsonify({
        'message': 'Login successful.',
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email
        }
    })


@app.get('/api/auth/me')
@user_required
def api_user_me():
    user = db.session.get(
        User,
        session['user_id']
    )

    if not user:
        session.clear()
        return jsonify({
            'error': 'User not found.'
        }), 404

    return jsonify({
        'id': user.id,
        'name': user.name,
        'email': user.email,
        'phone': user.phone
    })


@app.post('/api/auth/logout')
def api_user_logout():
    session.clear()

    return jsonify({
        'message': 'Logged out.'
    })


# ---------------- CUSTOMER SERVICE REQUESTS ----------------

@app.post('/api/requests')
@user_required
def api_create_request():
    data = request.get_json(silent=True) or {}

    work = str(
        data.get('workType', '')
    ).strip()

    address = str(
        data.get('address', '')
    ).strip()

    details = str(
        data.get('details', '')
    ).strip()

    if not work or not address:
        return jsonify({
            'error': 'Work type and address are required.'
        }), 400

    item = ServiceRequest(
        user_id=session['user_id'],
        work_type=work,
        address=address,
        details=details
    )

    db.session.add(item)
    db.session.commit()

    return jsonify({
        'message': 'Service request submitted.',
        'id': item.id
    }), 201


@app.get('/api/requests/mine')
@user_required
def api_my_requests():
    rows = ServiceRequest.query.filter_by(
        user_id=session['user_id']
    ).order_by(
        ServiceRequest.id.desc()
    ).all()

    return jsonify([
        {
            'id': x.id,
            'workType': x.work_type,
            'address': x.address,
            'details': x.details,
            'status': x.status,
            'createdAt': x.created_at.isoformat()
        }
        for x in rows
    ])


# ---------------- CUSTOMER BILLS ----------------

@app.get('/api/bills/mine')
@user_required
def api_my_bills():
    user = db.session.get(
        User,
        session['user_id']
    )

    registered_phone = phone_digits(
        user.phone if user else ''
    )

    if not registered_phone:
        return jsonify([])

    bills = Bill.query.order_by(
        Bill.id.desc()
    ).all()

    matched = []

    for bill in bills:
        if phone_digits(bill.phone) == registered_phone:
            matched.append({
                'id': bill.id,
                'billNo': bill.bill_no,
                'customer': bill.customer,
                'phone': bill.phone,
                'address': bill.address,
                'subtotal': bill.subtotal,
                'discount': bill.discount,
                'total': bill.total,
                'createdAt': bill.created_at.isoformat()
            })

    return jsonify(matched)


@app.get('/api/bills/mine/<int:bill_id>')
@user_required
def api_my_bill_detail(bill_id):
    user = db.session.get(
        User,
        session['user_id']
    )

    registered_phone = phone_digits(
        user.phone if user else ''
    )

    bill = db.session.get(Bill, bill_id)

    if (
        not bill
        or not registered_phone
        or phone_digits(bill.phone) != registered_phone
    ):
        return jsonify({
            'error': 'Bill not found.'
        }), 404

    return jsonify({
        'id': bill.id,
        'billNo': bill.bill_no,
        'customer': bill.customer,
        'phone': bill.phone,
        'address': bill.address,
        'items': json.loads(bill.items),
        'subtotal': bill.subtotal,
        'discount': bill.discount,
        'total': bill.total,
        'createdAt': bill.created_at.isoformat()
    })


# ---------------- ADMIN REQUEST MANAGEMENT ----------------

@app.get('/api/admin/requests')
@admin_api_required
def api_all_requests():
    rows = ServiceRequest.query.order_by(
        ServiceRequest.id.desc()
    ).all()

    return jsonify([
        {
            'id': x.id,
            'user': x.user.name,
            'email': x.user.email,
            'phone': x.user.phone,
            'workType': x.work_type,
            'address': x.address,
            'details': x.details,
            'status': x.status,
            'createdAt': x.created_at.isoformat()
        }
        for x in rows
    ])


@app.patch('/api/admin/requests/<int:request_id>')
@admin_api_required
def api_update_request(request_id):
    item = db.session.get(
        ServiceRequest,
        request_id
    )

    if not item:
        return jsonify({
            'error': 'Request not found.'
        }), 404

    status = str(
        (request.get_json(silent=True) or {}).get(
            'status', ''
        )
    ).strip()

    allowed_statuses = {
        'New',
        'Pending',
        'In Progress',
        'Completed',
        'Rejected'
    }

    if status not in allowed_statuses:
        return jsonify({
            'error': 'Invalid status.'
        }), 400

    old_status = item.status
    item.status = status

    log_activity(
        'Request status changed',
        f'Request #{item.id}: {old_status} -> {status}'
    )

    db.session.commit()

    return jsonify({
        'message': 'Status updated.'
    })


@app.delete('/api/admin/requests/<int:request_id>')
@admin_api_required
def api_delete_request(request_id):
    item = db.session.get(
        ServiceRequest,
        request_id
    )

    if not item:
        return jsonify({
            'error': 'Request not found.'
        }), 404

    db.session.delete(item)
    db.session.commit()

    return jsonify({
        'message': 'Request deleted.'
    })


# ---------------- ADMIN USERS ----------------

@app.get('/api/admin/users')
@admin_api_required
def api_admin_users():
    users = User.query.order_by(
        User.id.desc()
    ).all()

    return jsonify([
        {
            'id': u.id,
            'name': u.name,
            'email': u.email,
            'phone': u.phone,
            'address': u.address or '',
            'createdAt': u.created_at.isoformat()
        }
        for u in users
    ])


# ---------------- ADMIN CONTACT MANAGEMENT ----------------

@app.patch('/api/admin/contacts/<int:contact_id>')
@admin_api_required
def api_update_contact(contact_id):
    contact = db.session.get(
        Contact,
        contact_id
    )

    if not contact:
        return jsonify({
            'error': 'Contact not found.'
        }), 404

    data = request.get_json(silent=True) or {}

    fields = [
        ('name', 'name'),
        ('email', 'email'),
        ('phone', 'phone'),
        ('address', 'address'),
        ('workType', 'work_type'),
        ('subject', 'subject'),
        ('message', 'message'),
        ('status', 'status')
    ]

    for key, attr in fields:
        if key in data:
            setattr(contact, attr, data[key])

    db.session.commit()

    return jsonify({
        'message': 'Contact updated.'
    })


@app.delete('/api/admin/contacts/<int:contact_id>')
@admin_api_required
def api_delete_contact(contact_id):
    contact = db.session.get(
        Contact,
        contact_id
    )

    if not contact:
        return jsonify({
            'error': 'Contact not found.'
        }), 404

    db.session.delete(contact)
    db.session.commit()

    return jsonify({
        'message': 'Contact deleted.'
    })


# ---------------- ADMIN ACTIVITY LOGS ----------------

@app.get('/api/admin/activity')
@admin_api_required
def api_admin_activity():
    rows = Activity.query.order_by(
        Activity.id.desc()
    ).limit(200).all()

    return jsonify([
        {
            'id': x.id,
            'actor': x.actor,
            'action': x.action,
            'description': x.description,
            'createdAt': x.created_at.isoformat()
        }
        for x in rows
    ])


# ---------------- ERROR HANDLER ----------------

@app.errorhandler(413)
def too_large(error):
    return 'Image too large. Maximum size is 5 MB.', 413


# ---------------- DATABASE INITIALIZATION ----------------

with app.app_context():
    db.create_all()

    # Add address column to old SQLite database safely.
    try:
        columns = [
            row[1]
            for row in db.session.execute(
                db.text('PRAGMA table_info(user)')
            ).fetchall()
        ]

        if 'address' not in columns:
            db.session.execute(
                db.text(
                    "ALTER TABLE user ADD COLUMN address TEXT DEFAULT ''"
                )
            )
            db.session.commit()

    except Exception:
        db.session.rollback()


# ---------------- RUN SERVER ----------------

if __name__ == '__main__':
    app.run(
        host='127.0.0.1',
        port=5000,
        debug=True
    )