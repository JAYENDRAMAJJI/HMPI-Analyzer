# HM Indices Server

A robust Node.js server built with Express and MongoDB Atlas integration for the HM Indices application.

## Features

- **Express.js** - Fast, unopinionated web framework
- **MongoDB Atlas** - Cloud database integration
- **JWT Authentication** - Secure user authentication
- **Input Validation** - Request validation with express-validator
- **Security** - Helmet, CORS, rate limiting
- **Error Handling** - Comprehensive error handling middleware
- **Logging** - Morgan HTTP request logger

## Quick Start

### 1. Install Dependencies

```bash
cd server
npm install
```

### 2. Environment Setup

Create a `.env` file in the server directory:

```env
# MongoDB Atlas Connection String
MONGODB_URI=your-mongodb-atlas-connection-string-here

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-here

# CORS Origin (your frontend URL)
CORS_ORIGIN=http://localhost:5174
```

### 3. Start the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Authentication Routes (`/api/auth`)

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (Protected)
- `PUT /api/auth/profile` - Update user profile (Protected)

### API Routes (`/api`)

- `GET /api/health` - Health check
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID (Protected)
- `PUT /api/users/:id/status` - Update user status (Admin only)
- `DELETE /api/users/:id` - Delete user (Admin only)

## Project Structure

```
server/
├── config/
│   └── database.js          # MongoDB connection
├── middleware/
│   ├── auth.js              # Authentication middleware
│   └── errorHandler.js      # Error handling middleware
├── models/
│   └── User.js              # User model
├── routes/
│   ├── auth.js              # Authentication routes
│   └── api.js               # API routes
├── .env.example             # Environment variables template
├── package.json             # Dependencies and scripts
├── server.js                # Main server file
└── README.md                # This file
```

## Security Features

- **Helmet** - Sets various HTTP headers
- **CORS** - Cross-origin resource sharing
- **Rate Limiting** - Prevents abuse
- **JWT** - Secure token-based authentication
- **Password Hashing** - bcryptjs for password security
- **Input Validation** - express-validator for request validation

## MongoDB Atlas Setup

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Create a database user
4. Get your connection string
5. Replace `<username>`, `<password>`, and `<cluster-name>` in your connection string
6. Add your connection string to the `.env` file

## Development

The server uses nodemon for development, which automatically restarts the server when files change.

```bash
npm run dev
```

## Error Handling

The server includes comprehensive error handling for:
- MongoDB validation errors
- JWT token errors
- Duplicate key errors
- Cast errors
- General server errors

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test your changes
5. Submit a pull request
