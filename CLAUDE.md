# JobConnect - A Mini Hiring Platform

## Project Overview
A full-stack MERN application where job seekers can upload their resume, portfolio, and skills, and recruiters can browse candidates by skill.

## Tech Stack
- **Frontend**: React.js + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MongoDB (via Mongoose)
- **Auth**: JWT (JSON Web Token)

## Features
### For Job Seekers:
- Sign up / Login
- Add profile: name, bio, location, skills, resume link
- Upload projects (title, description, GitHub/demo link)

### For Recruiters:
- Browse developers by skill (React, Node, etc.)
- View full profile
- Contact via email/social

## Project Status

### ✅ Completed Tasks:
1. **Backend Setup**
   - ✅ Initialized Node.js project with dependencies
   - ✅ Created MongoDB models (User, Profile, Project)
   - ✅ Implemented JWT authentication system
   - ✅ Built REST API endpoints for auth, profiles, and projects
   - ✅ Created server.js with all routes

2. **Frontend Setup**
   - ✅ Created React app with Vite
   - ✅ Installed dependencies (React Router, Axios, Tailwind)
   - ✅ Configured Tailwind CSS
   - ✅ Created AuthContext for state management
   - ✅ Built Navbar component with role-based navigation
   - ✅ Created Home page with feature descriptions

3. **Authentication & User Management**
   - ✅ Login page with form validation
   - ✅ Register page with role selection
   - ✅ Protected and public route components
   - ✅ JWT token management in AuthContext

4. **Job Seeker Features**
   - ✅ Profile creation/editing form
   - ✅ Skills, experience, and social links management
   - ✅ Projects page with CRUD operations
   - ✅ Project management (add, edit, delete, featured)

5. **Recruiter Features**
   - ✅ Browse developers page with search and filtering
   - ✅ Filter by skills, location, and experience
   - ✅ Pagination support
   - ✅ Direct contact links (email, GitHub, LinkedIn)

6. **UI/UX**
   - ✅ Responsive design with Tailwind CSS
   - ✅ Clean, professional styling
   - ✅ Error handling and loading states
   - ✅ Success messages and form validation

### 📋 Remaining Tasks (Optional Enhancements):
1. **Advanced Features**
   - Individual profile view page with projects
   - Project image upload functionality
   - Email notifications for recruiter contacts
   - Advanced search with multiple filters

2. **Polish & Optimization**
   - Add dark mode toggle (bonus)
   - Improve mobile responsiveness
   - Add loading skeletons
   - Add unit tests

3. **Deployment**
   - Deploy frontend to Vercel
   - Deploy backend to Render/Railway
   - Connect to MongoDB Atlas
   - Set up environment variables for production

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user

### Profiles
- POST `/api/profiles` - Create profile (job seekers only)
- GET `/api/profiles/me` - Get own profile
- PUT `/api/profiles` - Update profile
- GET `/api/profiles/search` - Search profiles (recruiters only)
- GET `/api/profiles/:id` - Get profile by ID

### Projects
- POST `/api/projects` - Create project
- GET `/api/projects/my-projects` - Get own projects
- GET `/api/projects/user/:userId` - Get user's projects
- PUT `/api/projects/:id` - Update project
- DELETE `/api/projects/:id` - Delete project

## Environment Variables
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobconnect
JWT_SECRET=your_jwt_secret_key_here_replace_in_production
NODE_ENV=development
```

## How to Run
1. **Backend**: `cd backend && npm run dev`
2. **Frontend**: `cd frontend && npm run dev`
3. Make sure MongoDB is running locally or use MongoDB Atlas

## Current File Structure
```
jobconnect/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Profile.js
│   │   └── Project.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── profiles.js
│   │   └── projects.js
│   ├── .env
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Browse.jsx
    │   │   └── Projects.jsx
    │   ├── utils/
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── tailwind.config.js
    ├── postcss.config.js
    └── package.json
├── CLAUDE.md
```

## How to Test the Application

1. **Start MongoDB**: Make sure MongoDB is running locally or use MongoDB Atlas
2. **Start Backend**: 
   ```bash
   cd backend
   npm run dev
   ```
3. **Start Frontend**: 
   ```bash
   cd frontend  
   npm run dev
   ```
4. **Test the Flow**:
   - Register as a job seeker and create your profile
   - Add some projects with different technologies
   - Register as a recruiter (use different email)
   - Browse developers and filter by skills
   - Test all the contact links and functionality

## 🎉 Project Status: **COMPLETE** 
The JobConnect hiring platform is now fully functional with all core features implemented!