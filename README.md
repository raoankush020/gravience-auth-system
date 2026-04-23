<<<<<<< HEAD
# 🎓 Student Grievance Management System
## MERN Stack | AI-Driven Full Stack Development (AI308B)

---

## 📁 Project Structure

```
grievance-system/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect middleware
│   ├── models/
│   │   ├── Student.js          # User schema (bcrypt hashed password)
│   │   └── Grievance.js        # Grievance schema
│   ├── routes/
│   │   ├── authRoutes.js       # POST /api/register, POST /api/login
│   │   └── grievanceRoutes.js  # All grievance CRUD routes
│   ├── .env                    # Environment variables
│   ├── package.json
│   ├── render.yaml             # Render deployment config
│   └── server.js               # Express app entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── context/
        │   └── AuthContext.js  # Global auth state + axios config
        ├── pages/
        │   ├── Register.js     # Registration form
        │   ├── Login.js        # Login form
        │   └── Dashboard.js    # Full dashboard with all features
        ├── App.js              # Router + protected routes
        ├── App.css             # Advanced dark theme UI
        └── index.js
```

---

## 🚀 Setup & Run Locally

### Step 1 - Backend Setup

```bash
cd backend
npm install
```

Edit `.env` file:
```
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

Run backend:
```bash
npm run dev
```

### Step 2 - Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend runs at: http://localhost:3000  
Backend runs at: http://localhost:5000

---

## 📡 API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/register | ❌ | Register student |
| POST | /api/login | ❌ | Login student |
| POST | /api/grievances | ✅ JWT | Submit grievance |
| GET | /api/grievances | ✅ JWT | Get all grievances |
| GET | /api/grievances/:id | ✅ JWT | Get grievance by ID |
| PUT | /api/grievances/:id | ✅ JWT | Update grievance |
| DELETE | /api/grievances/:id | ✅ JWT | Delete grievance |
| GET | /api/grievances/search?title=xyz | ✅ JWT | Search by title |

---

## 🌐 Deploy on GitHub & Render

### GitHub:
```bash
git init
git add .
git commit -m "Initial commit - SGMS MERN Stack"
git remote add origin https://github.com/yourusername/grievance-system.git
git push -u origin main
```

### Render (Backend):
1. Go to https://render.com
2. New → Web Service → Connect GitHub repo
3. Root directory: `backend`
4. Build command: `npm install`
5. Start command: `npm start`
6. Add environment variables: MONGO_URI, JWT_SECRET, FRONTEND_URL

### Render (Frontend):
1. New → Static Site → Connect GitHub repo
2. Root directory: `frontend`
3. Build command: `npm run build`
4. Publish directory: `build`
5. Add env var: `REACT_APP_API_URL=https://your-backend.onrender.com/api`

---

## 🛠 Technologies Used

- **Frontend**: React 18, React Router v6, Axios, React Hot Toast
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose ODM)
- **Auth**: JWT (JSON Web Tokens), bcryptjs
- **Deployment**: GitHub, Render

---

## 👨‍💻 Student Info
- Subject: AI Driven Full Stack Development (AI308B)
- Semester: B.Tech 4th Semester
- Examination: MSE-2 (Blended), Even Sem 2025-26
=======
# project15
>>>>>>> f1675a05b05e7d47026ece4455b5ab1ed5204e09
