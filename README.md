# Painting & Surface Finishing Platform

Full-stack marketplace for painting and surface finishing services, built with React frontend and Django REST backend.

## Features

- JWT authentication using email login
- Role-based users: Admin, Seller, User
- Seller application workflow (apply, approve with merchant ID, decline with reason)
- Service marketplace with seller CRUD and image upload
- PayPal multi-merchant checkout for service availing
- Subscription tiers (3/5/10 usage) with PayPal subscription flow
- AI chatbot limited by active subscription usage
- Admin pages for users, seller applications, and subscriptions
- User profile with order history

## Tech Stack

- Frontend: React, Redux Toolkit, React Router, Axios, React Bootstrap, Bootswatch, PayPal React SDK
- Backend: Django, Django REST Framework, SimpleJWT, django-cors-headers
- Database: SQLite (local)

## Project Structure

```text
QUIZ-6/
├─ backend/
│  ├─ manage.py
│  ├─ backend/
│  ├─ users/
│  ├─ applications/
│  ├─ services/
│  ├─ orders/
│  ├─ subscription/
│  └─ chat/
├─ frontend/
│  ├─ src/
│  │  ├─ app/
│  │  ├─ api/
│  │  ├─ components/
│  │  ├─ features/
│  │  └─ screens/
├─ .env.sample
└─ README.md
```

## Environment Variables

Use `.env.sample` as reference for backend variables.

```env
SECRET_KEY=
DEBUG=True
DATABASE_URL=sqlite:///backend/db.sqlite3
JWT_SECRET=
PAYPAL_CLIENT_ID=
PAYPAL_SECRET=
OPENAI_API_KEY=
```

For frontend PayPal setup, create `frontend/.env` locally (not committed):

```env
REACT_APP_PAYPAL_CLIENT_ID=
REACT_APP_PAYPAL_PLAN_ID=
```

## Local Setup

### Backend

```bash
cd backend
..\myvenv\Scripts\python manage.py migrate
..\myvenv\Scripts\python manage.py createsuperuser
..\myvenv\Scripts\python manage.py runserver
```

Backend URL: `http://127.0.0.1:8000`

### Frontend

```bash
cd frontend
npm install
npm start
```

Frontend URL: `http://localhost:3000`

Axios base URL: `http://127.0.0.1:8000/api/v1`

## Dummy Data

Seed demo users, services, seller applications, and subscription tiers:

```bash
cd backend
..\myvenv\Scripts\python manage.py seed_dummy_data
```

Demo accounts created by seed command:

- Admin: `admin.demo@paintfinish.com` / `AdminDemo123!`
- Seller: `seller.demo@paintfinish.com` / `SellerDemo123!`
- User: `user.demo@paintfinish.com` / `UserDemo123!`

## API Summary (`/api/v1`)

### Users (`/users/`)
- `POST login/`
- `POST register/`
- `GET profile/`
- `GET admin/users/`
- `PATCH/DELETE admin/users/<pk>/`

### Applications (`/applications/`)
- `GET/POST apply/`
- `GET list/`
- `POST <pk>/approve/`
- `POST <pk>/decline/`

### Services (`/services/`)
- `GET list/`
- `GET <pk>/`
- `GET/POST manage/`
- `GET/PUT/DELETE manage/<pk>/`

### Orders (`/orders/`)
- `POST create/`
- `GET history/`

### Subscription (`/subscription/`)
- `GET tiers/`
- `POST subscribe/`
- `GET my/`
- `GET admin/list/`

### Chat (`/chat/`)
- `POST ask/`

## Notes

- Chatbot requires an active subscription and deducts one usage per user message.
- Service checkout uses PayPal multi-merchant (`payee.merchant_id` set to seller merchant ID).
- Subscription screen uses PayPal Subscription API (`createSubscription`) and requires valid PayPal plan IDs in frontend `.env`.
