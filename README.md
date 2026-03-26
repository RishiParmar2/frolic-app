# Frolic - Event Management System

A full-stack MERN application for managing college events, institutes, departments, groups, participants, and winners.

---

## Project Folder Structure

```
frolic-app/
│
├── backend/                     <- Node.js + Express server
│   ├── middleware/
│   │   └── auth.js              <- JWT token checker
│   ├── models/
│   │   ├── User.js
│   │   ├── Institute.js
│   │   ├── Department.js
│   │   ├── Event.js
│   │   ├── Group.js
│   │   ├── Participant.js
│   │   └── Winner.js
│   ├── routes/
│   │   ├── auth.js              <- Login / Register
│   │   ├── users.js
│   │   ├── institutes.js
│   │   ├── departments.js
│   │   ├── events.js
│   │   ├── groups.js
│   │   ├── participants.js
│   │   └── winners.js
│   ├── .env                     <- Environment variables
│   ├── package.json
│   └── server.js                <- Main entry point
│
└── frontend/                    <- React app
    ├── public/
    │   └── index.html           <- Bootstrap CDN loaded here
    └── src/
        ├── components/
        │   └── Navbar.js
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── Institutes.js
        │   ├── Departments.js
        │   ├── Events.js
        │   ├── EventDetail.js
        │   ├── Groups.js
        │   ├── Participants.js
        │   ├── Winners.js
        │   └── Users.js
        ├── styles/
        │   └── global.css
        ├── api.js               <- Axios base setup
        ├── App.js               <- Routes
        └── index.js             <- Entry point
```

---

## Step-by-Step Setup

### Step 1: Install MongoDB

Option A - Install MongoDB locally:
- Go to https://www.mongodb.com/try/download/community
- Download and install MongoDB Community Server
- Start MongoDB service

Option B - Use MongoDB Atlas (cloud, free):
- Go to https://cloud.mongodb.com
- Create a free cluster
- Get your connection string
- Replace MONGO_URI in backend/.env with your Atlas URI

---

### Step 2: Setup the Backend

Open a terminal and run:

```bash
cd frolic-app/backend
npm install
```

This installs: express, mongoose, bcryptjs, jsonwebtoken, cors, dotenv, nodemon

Check your .env file looks like this:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/frolicdb
JWT_SECRET=frolic_secret_key_2024
```

Start the backend:
```bash
npm run dev
```

You should see:
- Server running on port 5000
- MongoDB connected successfully

Test it: Open browser and go to http://localhost:5000
You should see: {"message":"Frolic Event Management API is running!"}

---

### Step 3: Setup the Frontend

Open a NEW terminal (keep backend running) and run:

```bash
cd frolic-app/frontend
npm install
npm start
```

This will open the app at http://localhost:3000

---

### Step 4: Create Admin Account

1. Go to http://localhost:3000/register
2. Create an account
3. Open MongoDB Compass or use mongo shell to manually set isAdmin: true for your user:

Using MongoDB Compass:
- Connect to mongodb://localhost:27017
- Open database: frolicdb
- Open collection: users
- Find your user, edit isAdmin from false to true

Using mongo shell:
```
use frolicdb
db.users.updateOne({ emailAddress: "your@email.com" }, { $set: { isAdmin: true } })
```

4. Login with your account - you now have full admin access

---

## How to Run (Every Time) 

Terminal 1 - Backend:
```bash
cd frolic-app/backend
npm run dev
```

Terminal 2 - Frontend:
```bash
cd frolic-app/frontend
npm start
```

Then open: http://localhost:3000

---

## How the App Works

1. User visits the site and logs in with email + password
2. Backend checks the password (stored as bcrypt hash) and returns a JWT token
3. React stores this token in localStorage
4. Every API request from React automatically includes the token in the Authorization header
5. Backend checks the token on protected routes before allowing access
6. Admin users can do full CRUD (Create, Read, Update, Delete) on all data
7. Regular users can register groups and add participants

---

## Features by Page

| Page        | What it does                                          |
|-------------|-------------------------------------------------------|
| Login       | Sign in with email + password                         |
| Register    | Create a new account                                  |
| Dashboard   | Summary counts + recent events                        |
| Institutes  | Add, edit, delete institutes (admin only)             |
| Departments | Add, edit, delete departments linked to institutes    |
| Events      | Card grid of all events with search, full CRUD        |
| Event Detail| Full event info + register group + attendance/payment |
| Groups      | View groups per event, toggle payment/attendance      |
| Participants| Add/view/edit members of a group, mark group leader   |
| Winners     | Declare 1st/2nd/3rd place with podium display         |
| Users       | Admin can view all users and change roles             |

---

## Tech Stack

- Frontend: React 18, React Router v6, Axios, Bootstrap 5 (CDN), Bootstrap Icons
- Backend: Node.js, Express.js, Mongoose, bcryptjs, jsonwebtoken, cors
- Database: MongoDB
- Auth: JWT (JSON Web Token)
- Fonts: Syne + DM Sans (Google Fonts)

---

## Troubleshooting

Problem: "Cannot connect to MongoDB"
Solution: Make sure MongoDB service is running. On Windows: Start > Services > MongoDB

Problem: "CORS error in browser"
Solution: Make sure backend is running on port 5000 and cors() is enabled in server.js

Problem: "Token expired"
Solution: Logout and login again. Tokens expire after 7 days.

Problem: npm install fails
Solution: Try deleting node_modules folder and package-lock.json, then run npm install again
