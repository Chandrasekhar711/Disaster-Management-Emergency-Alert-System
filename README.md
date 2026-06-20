# 🚨 Disaster Management & Emergency Alert System (DM-EAS)

A production-ready MERN stack web application for real-time disaster management, emergency response coordination, and incident tracking with geospatial capabilities.

## 🌟 Features

### Core Functionality
- **Real-time Incident Reporting** - Citizens can report disasters with photos/videos and geolocation
- **Geospatial Tracking** - MongoDB geospatial queries to find incidents within radius
- **Live Dashboard** - Real-time incident updates via WebSocket
- **Authority Management** - Police, Fire, Medical, Rescue coordinated response
- **SOS Alerts** - Critical emergency triggers with broadcast notifications
- **Analytics Dashboard** - Incident statistics and trend analysis with Recharts
- **Interactive Map** - Leaflet-based live incident visualization
- **Role-Based Access Control** - Citizen, Authority, Admin privileges
- **Media Upload** - Support for incident photos and videos

### Security Features
- JWT authentication with 7-day tokens
- Dual login support: Email or User ID
- Unique user ID field (4-20 chars, alphanumeric + underscore)
- Password hashing with bcryptjs (salt factor 10)
- Input validation with express-validator (frontend + backend)
- CORS configuration
- Protected API routes with RBAC
- Secure error handling with proper messages
- Case-insensitive user identification
- Rate limiting ready

### UI/UX Features
- Modern glassmorphism design
- Smooth Framer Motion animations
- Tailwind CSS responsive layouts
- Dark/Light mode ready
- Tailored cards and components
- Loading skeletons
- Toast notifications
- Responsive mobile design

## 🏗️ Architecture

### Tech Stack
```
Frontend:
- React 18 with Vite
- Zustand for state management
- Socket.IO for real-time updates
- Framer Motion for animations
- Recharts for analytics
- Leaflet for maps
- Tailwind CSS for styling

Backend:
- Node.js + Express.js
- MongoDB with geospatial indexing
- Socket.IO for real-time broadcasting
- JWT for authentication
- Bcrypt for password hashing
```

### Project Structure
```
IMSD/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── incidentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── incidentRoutes.js
│   ├── models/
│   │   ├── User.js
│   │   └── Incident.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── validation.js
│   ├── services/
│   │   ├── authService.js
│   │   └── incidentService.js
│   ├── utils/
│   │   ├── tokenUtils.js
│   │   └── responseHandler.js
│   ├── config/
│   │   ├── database.js
│   │   └── socket.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── common.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   ├── Navbar.jsx
    │   │   └── IncidentCard.jsx
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── RegisterPage.jsx
    │   │   ├── DashboardPage.jsx
    │   │   ├── ReportIncidentPage.jsx
    │   │   ├── AnalyticsPage.jsx
    │   │   ├── MapPage.jsx
    │   │   └── ErrorPage.jsx
    │   ├── services/
    │   │   ├── apiClient.js
    │   │   ├── api.js
    │   │   └── socket.js
    │   ├── context/
    │   │   └── store.js
    │   ├── utils/
    │   │   └── auth.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── package.json
    └── .env.example
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB (v4.4+)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env file**
   ```bash
   cp .env.example .env
   ```

4. **Configure environment variables**
   ```
   MONGODB_URI=mongodb://localhost:27017/dm-eas
   JWT_SECRET=your_jwt_secret_key_here_minimum_32_characters
   PORT=5000
   NODE_ENV=development
   FRONTEND_URL=http://localhost:5173
   ```

5. **Start MongoDB**
   ```bash
   mongod
   ```

6. **Run backend server**
   ```bash
   npm run dev
   ```
   Server runs on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create .env.local file**
   ```bash
   cp .env.example .env.local
   ```

4. **Configure environment variables**
   ```
   VITE_API_URL=http://localhost:5000/api
   VITE_SOCKET_URL=http://localhost:5000
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```
   Application runs on `http://localhost:5173`

6. **Build for production**
   ```bash
   npm run build
   ```

## 📝 API Documentation

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "userId": "john_doe",
  "email": "user@example.com",
  "phone": "9876543210",
  "password": "password123",
  "role": "citizen",
  "department": null
}
```
**Note**: `userId` is required, must be 4-20 characters, alphanumeric + underscore only.

#### Login with Email or User ID
```http
POST /api/auth/login
Content-Type: application/json

{
  "emailOrUserId": "john_doe",
  "password": "password123"
}
```
**Or with email:**
```json
{
  "emailOrUserId": "user@example.com",
  "password": "password123"
}
```
**Note**: System automatically detects email (contains @) or user ID (4-20 chars)

#### Get Profile
```http
GET /api/auth/profile
Authorization: Bearer <token>
```

### Incident Endpoints

#### Create Incident
```http
POST /api/incidents
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Building Fire",
  "description": "Large fire reported at commercial building",
  "type": "fire",
  "severity": "critical",
  "location": {
    "coordinates": [77.1025, 28.7041],
    "address": "123 Main Street, Delhi"
  },
  "media": []
}
```

#### Get All Incidents
```http
GET /api/incidents?page=1&limit=10&type=fire&status=reported&severity=high
```

#### Get Nearby Incidents
```http
GET /api/incidents/nearby?longitude=77.1025&latitude=28.7041&radius=5000
```

#### Get Incident Details
```http
GET /api/incidents/:id
```

#### Update Incident Status
```http
PUT /api/incidents/:id/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "responding"
}
```

#### Assign Responder
```http
POST /api/incidents/:id/assign
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "objectId",
  "department": "fire"
}
```

#### Trigger SOS
```http
POST /api/incidents/:id/sos
Authorization: Bearer <token>
```

#### Get Statistics
```http
GET /api/incidents/stats
```

## 🔌 WebSocket Events

### Server → Client Events
```javascript
// New incident created
socket.on('new-incident', (incident) => {
  // Handle new incident
});

// Existing incident updated
socket.on('incident-update', (incident) => {
  // Handle incident update
});

// SOS alert triggered
socket.on('sos-alert', (data) => {
  // Handle SOS alert
});

// General notification
socket.on('notification', (data) => {
  // Handle notification
});
```

### Client → Server Events
```javascript
// Join incident updates room
socket.emit('join-incident-updates');

// Join SOS alerts room
socket.emit('join-sos-alerts');

// Join live map room
socket.emit('join-live-map');

// Join global notifications room
socket.emit('join-global-notifications');

// Subscribe to user-specific updates
socket.emit('subscribe-user', userId);

// Send notification
socket.emit('send-notification', { message: 'Alert!' });
```

## 🗄️ MongoDB Schema

### User Schema
```javascript
{
  name: String,
  userId: String (unique, 4-20 chars, alphanumeric + underscore),
  email: String (unique),
  phone: String,
  password: String (hashed with bcryptjs),
  role: 'citizen' | 'authority' | 'admin',
  department: 'police' | 'fire' | 'medical' | 'rescue' | 'civil_defense',
  location: { type: Point, coordinates: [longitude, latitude] },
  address: String,
  isVerified: Boolean,
  isActive: Boolean,
  profileImage: String,
  bio: String,
  incidentsReported: [ObjectId],
  incidentsAssigned: [ObjectId],
  createdAt: Date,
  updatedAt: Date
}
```

### Incident Schema
```javascript
{
  title: String,
  description: String,
  type: 'flood' | 'fire' | 'accident' | 'earthquake' | 'hazard' | 'other',
  status: 'reported' | 'verified' | 'responding' | 'resolved' | 'cancelled',
  severity: 'low' | 'medium' | 'high' | 'critical',
  location: {
    type: Point,
    coordinates: [longitude, latitude],
    address: String
  },
  media: [{
    url: String,
    type: 'image' | 'video',
    uploadedAt: Date
  }],
  reportedBy: ObjectId (User),
  verifiedBy: ObjectId (User),
  assignedTo: [{
    userId: ObjectId,
    department: String,
    assignedAt: Date
  }],
  responders: [ObjectId],
  comments: [{
    author: ObjectId,
    text: String,
    createdAt: Date
  }],
  isSOS: Boolean,
  sosTriggeredAt: Date,
  sosTriggeredBy: ObjectId,
  viewCount: Number,
  affectedPeople: Number,
  estimatedDamage: 'minimal' | 'moderate' | 'severe' | 'catastrophic',
  resolutionNotes: String,
  resolvedAt: Date,
  priority: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Role-Based Access Control

### Citizen Role
- Report incidents
- View public incidents
- Add comments to incidents
- Trigger SOS
- View personal profile

### Authority Role (Verified)
- All Citizen permissions
- Verify incidents
- Update incident status
- Assign responders
- View analytics
- Access protected endpoints

### Admin Role
- All permissions
- User management
- Authority verification
- System administration
- Full analytics access

## 🧪 Testing Demo Accounts

```
Citizen Account:
  User ID: demo_citizen
  Email: citizen@demo.com
  Password: password123

Authority Account:
  User ID: demo_officer
  Email: officer@demo.com
  Password: password123

Admin Account:
  User ID: admin_user
  Email: admin@demo.com
  Password: password123

Login Options:
- Use User ID (e.g., demo_citizen)
- Use Email (e.g., citizen@demo.com)
System automatically detects which format is being used
```

## 📊 Sample API Responses

### Create Incident Response
```json
{
  "success": true,
  "message": "Incident reported successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "title": "Building Fire",
    "description": "Large fire at commercial building",
    "type": "fire",
    "status": "reported",
    "severity": "critical",
    "location": {
      "type": "Point",
      "coordinates": [77.1025, 28.7041],
      "address": "123 Main Street, Delhi"
    },
    "reportedBy": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "createdAt": "2024-02-19T10:30:00Z"
  }
}
```

### Get Incidents Response
```json
{
  "success": true,
  "message": "Incidents retrieved successfully",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Building Fire",
      "description": "Large fire at commercial building",
      "type": "fire",
      "status": "verified",
      "severity": "critical",
      "isSOS": false,
      "location": {
        "coordinates": [77.1025, 28.7041],
        "address": "123 Main Street, Delhi"
      },
      "reportedBy": {
        "name": "John Doe"
      },
      "createdAt": "2024-02-19T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 45,
    "pages": 5,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## 🛠️ Development

### Backend Development
```bash
cd backend
npm run dev        # Start with nodemon
npm start         # Start production build
```

### Frontend Development
```bash
cd frontend
npm run dev       # Start Vite dev server
npm run build     # Build for production
npm run preview   # Preview production build
```

## 📦 Deployment

### Backend Deployment (Heroku/Railway)
1. Push code to Git repository
2. Set environment variables on host
3. Deploy to hosting platform
4. MongoDB Atlas connection string required

### Frontend Deployment (Vercel/Netlify)
1. Build: `npm run build`
2. Deploy `dist` folder
3. Configure environment variables
4. Set API_URL to production backend

## 🔄 Real-Time Features

### Live Updates
- Incident creation broadcast to all connected users
- Status updates propagated in real-time
- SOS alerts trigger critical broadcasts
- Comment additions update instantly

### Socket.IO Integration
- Automatic reconnection with exponential backoff
- Support for both WebSocket and polling transports
- Room-based event isolation
- User-specific subscriptions

## 🎨 Customization

### Color Scheme
Edit [tailwind.config.js](frontend/tailwind.config.js):
```javascript
colors: {
  primary: { /* Blue tones */ },
  alert: { /* Red/Alert tones */ }
}
```

### Map Styling
Modify map provider in [MapPage.jsx](frontend/src/pages/MapPage.jsx)

### API Base URL
Update in [apiClient.js](frontend/src/services/apiClient.js)

## 📚 Documentation

- **API Docs**: See [API Documentation](#📝-api-documentation) above
- **Database Schemas**: See [MongoDB Schema](#🗄️-mongodb-schema) above
- **WebSocket Events**: See [WebSocket Events](#🔌-websocket-events) above
- **Socket Configuration**: [backend/config/socket.js](backend/config/socket.js)

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB is running
mongod --version
# Verify connection string in .env
```

### WebSocket Connection Failed
- Ensure backend is running on correct port
- Check CORS origin configuration
- Verify firewall settings

### CORS Errors
- Update `FRONTEND_URL` in backend .env
- Verify CORS middleware configuration in [server.js](backend/server.js)

### Login Issues
- Clear browser cookies and localStorage
- Verify JWT_SECRET is set
- Check user exists in database

## 📝 Environment Variables

### Backend (.env)
```
MONGODB_URI=mongodb://localhost:27017/dm-eas
JWT_SECRET=<32+ character secret>
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
MAX_FILE_SIZE=5242880
```

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👥 Support

For support, email support@dm-eas.com or open an issue on GitHub.

## 🙏 Acknowledgments

- MongoDB for geospatial capabilities
- Socket.IO for real-time communication
- Recharts for beautiful analytics
- Leaflet for interactive maps
- Framer Motion for smooth animations
- Tailwind CSS for utility-first styling

---

**Built with ❤️ for emergency management and disaster response**

Last Updated: February 2024
