# 💰 Ledger — Expense Tracker Management System

A full-stack expense tracker built with React.js, Node.js + Express.js, and MongoDB. Designed with a refined, editorial aesthetic for real-world SaaS usage.

---

## ✨ Features

### Frontend
- 🎨 Custom design system with DM Serif Display + DM Sans typography
- 🌙 Full dark/light mode with CSS variables
- 📊 Interactive charts: area, bar, pie, line (Recharts)
- 📱 Fully responsive (mobile, tablet, desktop)
- 🔄 Loading skeletons, empty states, error states
- ⌨️ Debounced search, pagination, bulk select/delete

### Auth
- JWT-based authentication with persistent sessions
- bcrypt password hashing
- Protected routes
- Auto-redirect on token expiry

### Expenses (Full CRUD)
- Add, edit, delete single or bulk expenses
- Real-time search (title + description)
- Filter by category, date range
- Sort by amount or date (asc/desc)
- Paginated table with bulk selection

### Dashboard
- Total & monthly expense stats
- Month-over-month comparison badge
- Category breakdown pie chart
- 6-month area trend chart
- Category bar chart
- Recent 5 transactions

### Analytics
- Monthly spending line chart
- Distribution pie chart
- Category bar chart with colored bars
- Category detail table with progress bars

---

## 📁 Folder Structure

```
expense-tracker/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register, login, me, updateProfile
│   │   ├── expenseController.js  # CRUD + bulk delete
│   │   └── dashboardController.js# Stats & aggregations
│   ├── middleware/
│   │   ├── auth.js               # JWT protect middleware
│   │   ├── errorHandler.js       # Global error handler
│   │   └── validate.js           # express-validator rules
│   ├── models/
│   │   ├── User.js               # User schema with bcrypt hooks
│   │   └── Expense.js            # Expense schema with categories
│   ├── routes/
│   │   ├── auth.js               # /api/auth
│   │   ├── expenses.js           # /api/expenses
│   │   └── dashboard.js          # /api/dashboard
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
└── frontend/
    ├── public/
    │   └── index.html            # Google Fonts, meta tags
    └── src/
        ├── components/
        │   ├── auth/
        │   │   └── ProtectedRoute.js
        │   ├── expenses/
        │   │   ├── ExpenseModal.js   # Add/edit modal
        │   │   └── DeleteModal.js    # Confirm delete
        │   └── layout/
        │       ├── AppShell.js       # Main layout wrapper
        │       ├── Sidebar.js        # Navigation sidebar
        │       └── Topbar.js         # Top header
        ├── context/
        │   ├── AuthContext.js        # Auth state + actions
        │   └── ThemeContext.js       # Dark/light mode
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── Expenses.js
        │   └── Analytics.js
        ├── services/
        │   └── api.js               # Axios instance + interceptors
        ├── utils/
        │   └── helpers.js           # Formatters, categories, colors
        ├── App.js
        ├── index.js
        └── index.css                # Full design system CSS
```

---

## 🗄️ MongoDB Schemas

### User
| Field    | Type   | Constraints                    |
|----------|--------|--------------------------------|
| name     | String | required, max 50               |
| email    | String | required, unique, valid email  |
| password | String | required, min 6, bcrypt hashed |
| currency | String | default "USD"                  |

### Expense
| Field       | Type     | Constraints                            |
|-------------|----------|----------------------------------------|
| user        | ObjectId | ref User, required, indexed            |
| title       | String   | required, max 100                      |
| amount      | Number   | required, min 0.01                     |
| category    | String   | required, enum of 12 categories        |
| date        | Date     | required, default now                  |
| description | String   | optional, max 500                      |

**Categories:** Food & Dining, Transportation, Shopping, Entertainment, Bills & Utilities, Healthcare, Travel, Education, Personal Care, Home, Investments, Other

---

## 🔌 API Endpoints

### Auth — `/api/auth`
| Method | Endpoint    | Auth | Description         |
|--------|-------------|------|---------------------|
| POST   | /register   | No   | Register new user   |
| POST   | /login      | No   | Login, get token    |
| GET    | /me         | Yes  | Get current user    |
| PUT    | /profile    | Yes  | Update name/currency|

### Expenses — `/api/expenses`
| Method | Endpoint    | Auth | Description             |
|--------|-------------|------|-------------------------|
| GET    | /           | Yes  | List with filters/sort  |
| POST   | /           | Yes  | Create expense          |
| GET    | /:id        | Yes  | Get single expense      |
| PUT    | /:id        | Yes  | Update expense          |
| DELETE | /:id        | Yes  | Delete single           |
| DELETE | /           | Yes  | Bulk delete (body: ids) |

**GET /expenses query params:**
- `search` — search title/description
- `category` — filter by category
- `startDate`, `endDate` — date range (ISO 8601)
- `sortBy` — `date` | `amount` | `title`
- `sortOrder` — `asc` | `desc`
- `page`, `limit` — pagination

### Dashboard — `/api/dashboard`
| Method | Endpoint | Auth | Description       |
|--------|----------|------|-------------------|
| GET    | /stats   | Yes  | All dashboard data|

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### 1. Clone & Install

```bash
# Backend
cd expense-tracker/backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2. Configure Environment

**backend/.env**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/expense-tracker
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

**frontend/.env**
```
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Run

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm start
```

App opens at **http://localhost:3000**  
API runs at **http://localhost:5000**

### 4. Production Build

```bash
# Frontend
cd frontend
npm run build

# Backend (serve static)
cd backend
NODE_ENV=production npm start
```

---

## 🛡️ Security Features

- Passwords hashed with bcrypt (salt rounds: 10)
- JWT tokens expire after 7 days
- All expense routes scoped to `req.user.id` — users can't access others' data
- `express-validator` validates all inputs
- Global error handler prevents stack traces leaking to clients
- CORS configured for specific origins

---

## 🧩 Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Frontend   | React 18, React Router 6      |
| Charts     | Recharts                      |
| HTTP       | Axios                         |
| Backend    | Node.js, Express.js           |
| Database   | MongoDB, Mongoose             |
| Auth       | JWT, bcryptjs                 |
| Validation | express-validator             |
| Logging    | Morgan                        |
| Fonts      | DM Serif Display, DM Sans     |

---

## 📝 License

MIT — use freely for personal or commercial projects.
