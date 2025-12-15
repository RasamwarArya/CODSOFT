# CODSOFT Internship Projects

A collection of three full-stack web development projects showcasing modern technologies and best practices.

## 📋 Table of Contents

- [Overview](#overview)
- [Projects](#projects)
- [Prerequisites](#prerequisites)
- [MongoDB Setup](#mongodb-setup)
- [Installation & Setup](#installation--setup)
- [Running the Projects](#running-the-projects)
- [Project Details](#project-details)
- [Technologies Used](#technologies-used)

## 🎯 Overview

This repository contains three progressive levels of web development projects:

- **LEVEL1**: Personal Portfolio Website (Static HTML/CSS/JS)
- **LEVEL2**: Job Board Application (Full-stack with MongoDB)
- **LEVEL3**: Project Management Tool (Full-stack with MongoDB)

## 📁 Projects

### LEVEL 1: Personal Portfolio Website
A responsive, modern portfolio website showcasing skills, projects, and contact information.

**Location**: `LEVEL1/portfolio/`

**Features**:
- Responsive design
- Smooth scrolling navigation
- Project showcase with modals
- Skills section with progress bars
- Contact form
- Downloadable resume

**Tech Stack**: HTML5, CSS3, JavaScript (Vanilla)

---

### LEVEL 2: Job Board Application
A full-stack job board platform where employers can post jobs and candidates can apply.

**Location**: `LEVEL2/job-board/`

**Features**:
- User authentication (Employer & Candidate roles)
- Job posting and management
- Job search and filtering
- Application tracking
- Resume upload
- Email notifications

**Tech Stack**: 
- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB Atlas

**Port**: Backend runs on `5000`, Frontend on `5173`

---

### LEVEL 3: Project Management Tool
A collaborative project management application for teams to manage projects and tasks.

**Location**: `LEVEL3/project-management/`

**Features**:
- User authentication
- Project creation and management
- Task assignment and tracking
- Team collaboration
- Dashboard with project overview
- Task status management

**Tech Stack**:
- Frontend: React, Vite, Tailwind CSS
- Backend: Node.js, Express.js
- Database: MongoDB Atlas

**Port**: Backend runs on `5001`, Frontend on `5173`

---

## 🔧 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** (comes with Node.js) or **yarn**
- **MongoDB Atlas Account** (Free tier available) - [Sign Up](https://www.mongodb.com/cloud/atlas/register)
- **Git** (optional, for version control)

---

## 🗄️ MongoDB Setup

All backend projects use **MongoDB Atlas** (cloud database). Follow these steps to set up:

### Step 1: Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account
3. Create a new cluster (Free tier: M0)

### Step 2: Configure Database Access
1. Go to **Database Access** → Add New Database User
2. Create a username and password (save these!)
3. Set user privileges to **Read and write to any database**

### Step 3: Configure Network Access
1. Go to **Network Access** → Add IP Address
2. For development: Click **"Add Current IP Address"**
3. For production: Add `0.0.0.0/0` (allows all IPs - use carefully)

### Step 4: Get Connection String
1. Go to **Clusters** → Click **"Connect"**
2. Choose **"Connect your application"**
3. Copy the connection string
4. Replace `<password>` with your database user password
5. Replace `<dbname>` with your database name

### Step 5: Update .env Files

**LEVEL 2** (`LEVEL2/job-board/backend/.env`):
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/jobboard?retryWrites=true&w=majority
PORT=5000
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

**LEVEL 3** (`LEVEL3/project-management/backend/.env`):
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/projectmanagement?retryWrites=true&w=majority
PORT=5001
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=development
```

> **Note**: You can use the same MongoDB Atlas cluster for both projects, but they use different databases (`jobboard` and `projectmanagement`).

### Cluster Pause/Resume
- **Free tier clusters** pause after inactivity
- **No need to change .env** when resuming - just resume the cluster in Atlas
- The connection string remains the same
- Simply resume the cluster and restart your backend servers

---

## 🚀 Installation & Setup

### LEVEL 1: Portfolio Website

No installation required! Just open the HTML file:

```bash
cd LEVEL1/portfolio
# Open index.html in your browser
# Or use a local server:
# npx serve .
# or
# python -m http.server 8000
```

---

### LEVEL 2: Job Board Application

#### Backend Setup:
```bash
cd LEVEL2/job-board/backend
npm install
# Create .env file (see MongoDB Setup section above)
npm start          # Production mode
# or
npm run dev        # Development mode with nodemon
```

#### Frontend Setup:
```bash
cd LEVEL2/job-board/frontend
npm install
# Create .env file with:
# VITE_API_URL=http://localhost:5000/api
npm run dev
```

---

### LEVEL 3: Project Management Tool

#### Backend Setup:
```bash
cd LEVEL3/project-management/backend
npm install
# Create .env file (see MongoDB Setup section above)
npm start          # Production mode
# or
npm run dev        # Development mode with nodemon
```

#### Frontend Setup:
```bash
cd LEVEL3/project-management/frontend
npm install
# Create .env file with:
# VITE_API_URL=http://localhost:5001/api
npm run dev
```

---

## ▶️ Running the Projects

### Quick Start Guide

1. **Start MongoDB Atlas Cluster** (if paused)
   - Log into MongoDB Atlas
   - Resume your cluster if it's paused

2. **Start LEVEL 2 Backend**:
   ```bash
   cd LEVEL2/job-board/backend
   npm start
   ```
   Server runs on: `http://localhost:5000`

3. **Start LEVEL 2 Frontend** (in a new terminal):
   ```bash
   cd LEVEL2/job-board/frontend
   npm run dev
   ```
   Frontend runs on: `http://localhost:5173`

4. **Start LEVEL 3 Backend** (in a new terminal):
   ```bash
   cd LEVEL3/project-management/backend
   npm start
   ```
   Server runs on: `http://localhost:5001`

5. **Start LEVEL 3 Frontend** (in a new terminal):
   ```bash
   cd LEVEL3/project-management/frontend
   npm run dev
   ```
   Frontend runs on: `http://localhost:5173` (will prompt for different port if 5173 is in use)

### Running All Projects Simultaneously

You can run all backends and frontends at the same time:
- LEVEL 2 Backend: Port `5000`
- LEVEL 3 Backend: Port `5001`
- LEVEL 2 Frontend: Port `5173`
- LEVEL 3 Frontend: Port `5174` (or next available)

---

## 📖 Project Details

### LEVEL 1: Portfolio Website

**File Structure**:
```
LEVEL1/portfolio/
├── index.html          # Main HTML file
├── style.css           # Stylesheet
├── script.js           # JavaScript functionality
└── assets/
    ├── resume.pdf     # Resume file
    └── Screenshot 2025-12-15 083620.png  # Profile image
```

**Sections**:
- Home (Hero section with profile)
- About Me
- Skills
- Projects
- Resume
- Contact

---

### LEVEL 2: Job Board Application

**Backend Structure**:
```
backend/
├── server.js                    # Entry point
├── src/
│   ├── controllers/            # Business logic
│   │   ├── authController.js
│   │   ├── jobController.js
│   │   └── applicationController.js
│   ├── models/                 # MongoDB schemas
│   │   ├── User.js
│   │   ├── Job.js
│   │   └── Application.js
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   └── applicationRoutes.js
│   └── middleware/
│       └── auth.js            # JWT authentication
```

**Frontend Structure**:
```
frontend/
├── src/
│   ├── pages/                  # Page components
│   │   ├── HomePage.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── JobListings.jsx
│   │   ├── JobDetail.jsx
│   │   ├── PostJob.jsx
│   │   ├── CandidateDashboard.jsx
│   │   ├── EmployerDashboard.jsx
│   │   └── JobApplications.jsx
│   ├── components/            # Reusable components
│   ├── context/               # React Context (Auth)
│   └── services/              # API calls
```

**API Endpoints**:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/jobs` - Get all jobs
- `POST /api/jobs` - Create job (Employer only)
- `GET /api/jobs/:id` - Get job details
- `POST /api/applications` - Apply for job
- `GET /api/applications` - Get applications

---

### LEVEL 3: Project Management Tool

**Backend Structure**:
```
backend/
├── server.js                    # Entry point
├── src/
│   ├── controllers/            # Business logic
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   └── taskController.js
│   ├── models/                 # MongoDB schemas
│   │   ├── User.js
│   │   ├── Project.js
│   │   └── Task.js
│   ├── routes/                 # API routes
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   └── taskRoutes.js
│   └── middleware/
│       └── auth.js            # JWT authentication
```

**Frontend Structure**:
```
frontend/
├── src/
│   ├── pages/                  # Page components
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── ProjectDetail.jsx
│   │   └── MyTasks.jsx
│   ├── components/            # Reusable components
│   ├── context/               # React Context (Auth)
│   └── services/              # API calls
```

**API Endpoints**:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/projects` - Get user's projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `POST /api/tasks` - Create task
- `GET /api/tasks` - Get tasks
- `PUT /api/tasks/:id` - Update task

---

## 🛠️ Technologies Used

### LEVEL 1
- **HTML5** - Structure
- **CSS3** - Styling (Custom CSS with animations)
- **JavaScript (ES6+)** - Interactivity
- **Font Awesome** - Icons

### LEVEL 2 & 3
**Frontend**:
- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Navigation
- **Axios** - HTTP client

**Backend**:
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

---

## 🔐 Environment Variables

### Backend (.env)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority
PORT=5000
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📝 Notes

- **MongoDB Atlas**: Free tier includes 512MB storage and shared clusters
- **Cluster Pause**: Free clusters pause after inactivity - just resume in Atlas dashboard
- **Port Conflicts**: If ports are in use, change them in `.env` files
- **CORS**: Backend CORS is configured to allow frontend origins
- **JWT Tokens**: Tokens expire after 7 days (configurable)

---

## 👤 Author

**Rasamwar Arya**
- Portfolio: [View Portfolio](LEVEL1/portfolio/index.html)
- LinkedIn: [Rasamwar Arya](https://www.linkedin.com/in/rasamwar-arya-652798320/)
- GitHub: [RasamwarArya](https://github.com/RasamwarArya)

---

## 📄 License

This project is part of the CODSOFT internship program.

---

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure cluster is running (not paused)
- Check network access IP whitelist
- Verify connection string in `.env`
- Check username/password are correct

### Port Already in Use
- Change port in `.env` file
- Or kill process using the port:
  ```bash
  # Windows
  netstat -ano | findstr :5000
  taskkill /PID <PID> /F
  
  # Mac/Linux
  lsof -ti:5000 | xargs kill
  ```

### Frontend Can't Connect to Backend
- Ensure backend is running
- Check `VITE_API_URL` in frontend `.env`
- Verify CORS settings in backend
- Check browser console for errors

---

## 🎓 Learning Outcomes

These projects demonstrate:
- ✅ Full-stack development (MERN stack)
- ✅ RESTful API design
- ✅ Authentication & Authorization
- ✅ Database design with MongoDB
- ✅ Responsive UI/UX design
- ✅ State management with React Context
- ✅ Modern JavaScript (ES6+)
- ✅ Version control best practices

---

**Happy Coding! 🚀**

