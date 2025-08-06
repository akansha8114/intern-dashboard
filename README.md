# 🚀 Intern Portal - Full Stack Application

A comprehensive full-stack web application for managing intern fundraising activities, tracking donations, and gamifying the experience with achievements and leaderboards.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)
- [Contributing](#contributing)

## ✨ Features

### 🔐 Authentication & Authorization
- User registration and login
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Password reset functionality

### 📊 Dashboard & Analytics
- Personalized user dashboard
- Real-time donation tracking
- Performance metrics and trends
- Progress towards goals
- Recent activity feed

### 🏆 Gamification System
- Achievement system with milestones
- Dynamic leaderboard
- Referral code generation
- Reward unlocking mechanism
- Social sharing features

### 📱 Modern UI/UX
- Responsive design for all devices
- Smooth animations with Framer Motion
- Dark/Light theme support
- Interactive components
- Toast notifications

### 🔧 Developer Experience
- Hot reload in development
- ESLint and Prettier configuration
- Comprehensive error handling
- API rate limiting
- Logging and monitoring

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern React with hooks and context
- **Vite** - Fast build tool and development server
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Framer Motion** - Smooth animations
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Hook Form** - Form handling

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **Winston** - Logging library

### DevOps & Tools
- **Docker** - Containerization
- **GitHub Actions** - CI/CD pipeline
- **ESLint** - Code linting
- **Jest** - Testing framework
- **Nodemon** - Development server

## 📁 Project Structure

```
intern-portal/
├── frontend/                   # React frontend application
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── pages/             # Page components
│   │   ├── hooks/             # Custom React hooks
│   │   ├── services/          # API services
│   │   ├── context/           # React context providers
│   │   ├── utils/             # Utility functions
│   │   └── styles/            # CSS and styling
│   └── package.json
├── backend/                    # Node.js backend API
│   ├── src/
│   │   ├── controllers/       # Route handlers
│   │   ├── models/            # Database models
│   │   ├── routes/            # API routes
│   │   ├── middleware/        # Custom middleware
│   │   ├── services/          # Business logic
│   │   ├── utils/             # Utility functions
│   │   └── config/            # Configuration files
│   └── package.json
├── shared/                     # Shared utilities
├── docs/                       # Documentation
├── scripts/                    # Build and deployment scripts
└── docker/                     # Docker configuration
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- MongoDB (local or cloud)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/intern-portal.git
cd intern-portal
```

### 2. Install Dependencies
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Setup
Create `.env` files in both frontend and backend directories:

**Backend `.env`:**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/intern-portal
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:3000

# Email configuration (optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

**Frontend `.env`:**
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=Intern Portal
```

### 4. Database Setup
```bash
# Start MongoDB (if running locally)
mongod

# Seed the database with sample data (optional)
cd backend
npm run seed
```

### 5. Start Development Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Documentation: http://localhost:5000/api-docs

## 📚 Installation

### Production Setup

1. **Clone and Install**
```bash
git clone https://github.com/yourusername/intern-portal.git
cd intern-portal
npm install
```

2. **Build Applications**
```bash
# Build frontend
cd frontend
npm run build

# The build files will be in frontend/dist/
```

3. **Configure Production Environment**
```bash
# Set production environment variables
export NODE_ENV=production
export MONGODB_URI=your-mongodb-connection-string
export JWT_SECRET=your-production-jwt-secret
```

4. **Start Production Server**
```bash
cd backend
npm start
```

### Docker Setup

1. **Using Docker Compose**
```bash
# Build and start all services
docker-compose up --build

# Run in background
docker-compose up -d
```

2. **Individual Services**
```bash
# Build backend
docker build -f docker/Dockerfile.backend -t intern-portal-backend .

# Build frontend
docker build -f docker/Dockerfile.frontend -t intern-portal-frontend .

# Run backend
docker run -p 5000:5000 intern-portal-backend

# Run frontend
docker run -p 3000:3000 intern-portal-frontend
```

## 📖 API Documentation

### Authentication Endpoints
```
POST /api/auth/register     # Register new user
POST /api/auth/login        # User login
POST /api/auth/logout       # User logout
GET  /api/auth/me          # Get current user
PUT  /api/auth/updatepassword # Update password
POST /api/auth/forgotpassword # Forgot password
```

### User Endpoints
```
GET    /api/users/profile   # Get user profile
PUT    /api/users/profile   # Update user profile
GET    /api/users/stats     # Get user statistics
GET    /api/users/activities # Get recent activities
```

### Donation Endpoints
```
GET    /api/donations       # Get user donations
POST   /api/donations       # Record new donation
PUT    /api/donations/:id   # Update donation
DELETE /api/donations/:id   # Delete donation
```

### Leaderboard Endpoints
```
GET    /api/leaderboard     # Get leaderboard
GET    /api/leaderboard/top # Get top performers
```

### Example API Usage
```javascript
// Login user
const response = await fetch('/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'password123'
  })
});

const data = await response.json();
console.log(data.user); // User object
console.log(data.token); // JWT token
```

## 🚀 Deployment

### Heroku Deployment

1. **Prepare for Heroku**
```bash
# Create Procfile in root
echo "web: node backend/server.js" > Procfile

# Install Heroku CLI and login
heroku login
```

2. **Create and Configure App**
```bash
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your-mongodb-uri
heroku config:set JWT_SECRET=your-jwt-secret
```

3. **Deploy**
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### Vercel Deployment (Frontend)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Deploy Frontend**
```bash
cd frontend
vercel --prod
```

### DigitalOcean/AWS Deployment

1. **Server Setup**
```bash
# Install Node.js, MongoDB, and PM2
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs mongodb
sudo npm install -g pm2
```

2. **Application Setup**
```bash
# Clone and install
git clone https://github.com/yourusername/intern-portal.git
cd intern-portal
npm install

# Build frontend
cd frontend
npm run build
cd ..

# Start with PM2
pm2 start ecosystem.config.js
```

## 🧪 Testing

### Run Tests
```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test

# Run tests with coverage
npm run test:coverage
```

### Test Structure
```
backend/tests/
├── unit/
│   ├── controllers/
│   ├── models/
│   └── services/
└── integration/
    ├── auth.test.js
    ├── users.test.js
    └── donations.test.js
```

## 🔧 Development

### Code Style
```bash
# Lint code
npm run lint

# Fix linting issues
npm run lint:fix

# Format code
npm run format
```

### Database Seeding
```bash
# Seed database with sample data
cd backend
npm run seed

# Reset database
npm run db:reset
```

### Debugging
```bash
# Start backend in debug mode
npm run debug

# View logs
pm2 logs
```

## 🤝 Contributing

1. **Fork the Repository**
2. **Create Feature Branch**
```bash
git checkout -b feature/amazing-feature
```

3. **Commit Changes**
```bash
git commit -m 'Add amazing feature'
```

4. **Push to Branch**
```bash
git push origin feature/amazing-feature
```

5. **Open Pull Request**

### Development Guidelines
- Follow ESLint configuration
- Write tests for new features
- Update documentation
- Use conventional commit messages
- Ensure mobile responsiveness

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- React team for the amazing framework
- Express.js community
- MongoDB team
- All contributors and testers

## 📞 Support

For support, email support@internportal.com or join our Slack channel.

---

Made with ❤️ by the Intern Portal Team