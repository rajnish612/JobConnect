# JobConnect - Mini Hiring Platform

A full-stack MERN application that connects job seekers with recruiters. Job seekers can showcase their skills and projects, while recruiters can browse and filter candidates.

## 🚀 Features

### For Job Seekers
- User registration and authentication
- Create detailed profile with skills and experience
- Upload and manage projects with GitHub/demo links
- Professional portfolio showcase

### For Recruiters  
- Browse developers by skills and experience
- Advanced filtering by location, skills, and experience level
- Direct contact via email and social links
- Pagination support for large datasets

## 🛠️ Tech Stack

- **Frontend**: React.js + Tailwind CSS
- **Backend**: Node.js + Express.js  
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **Styling**: Tailwind CSS

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)

### Backend Setup
```bash
cd backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 🔧 Environment Variables

Create a `.env` file in the backend directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/jobconnect
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Profiles
- `POST /api/profiles` - Create profile
- `GET /api/profiles/me` - Get own profile
- `PUT /api/profiles` - Update profile
- `GET /api/profiles/search` - Search profiles (recruiters)

### Projects
- `POST /api/projects` - Create project
- `GET /api/projects/my-projects` - Get own projects
- `PUT /api/projects/:id` - Update project  
- `DELETE /api/projects/:id` - Delete project

## 🌐 Usage

1. **Register** as either a job seeker or recruiter
2. **Job Seekers**: Create your profile and add projects
3. **Recruiters**: Browse developers and filter by skills
4. **Connect**: Use direct contact links to reach out

## 📱 Screenshots

The application features a clean, responsive design with:
- Professional navigation and landing page
- Intuitive forms with validation
- Card-based layouts for profiles and projects
- Advanced search and filtering capabilities

## 🚀 Deployment

Ready for deployment on:
- **Frontend**: Vercel, Netlify
- **Backend**: Render, Railway, Heroku
- **Database**: MongoDB Atlas

## 👨‍💻 Author

Built as a demonstration of full-stack development skills using the MERN stack.

## 📄 License

MIT License - feel free to use this project for learning and portfolio purposes.