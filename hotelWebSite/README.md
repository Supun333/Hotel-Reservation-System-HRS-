# Grand Luxe Hotel - Official Website

A modern, responsive hotel booking website built with React and Material-UI. This application provides a complete user experience for browsing rooms, making reservations, and managing bookings.

## ✨ Features

### User Features
- **Home Page**: Stunning carousel showcase, featured rooms, amenities, and customer reviews
- **Room Browsing**: Browse 6 luxury room types with detailed information
- **User Authentication**: Secure signup and login system
- **Room Booking**: Interactive booking flow with date selection and guest management
- **My Bookings**: View and manage all your reservations
- **Profile Management**: Update personal information and change password

### Design Highlights
- **Modern UI/UX**: Gradient backgrounds, glassmorphism effects, smooth animations
- **Responsive Design**: Fully optimized for mobile, tablet, and desktop
- **Material-UI Components**: Professional-grade UI components
- **Toast Notifications**: Real-time feedback for user actions
- **Protected Routes**: Secure authentication-required pages

## 🛠️ Tech Stack

- **Frontend Framework**: React 19.1.1
- **Build Tool**: Vite 7.1.7
- **UI Library**: Material-UI (MUI) v5
- **Routing**: React Router DOM v7
- **HTTP Client**: Axios
- **State Management**: React Context API
- **Animations**: Framer Motion
- **Notifications**: React Toastify
- **Date Handling**: date-fns
- **Carousel**: React Responsive Carousel

## 📋 Prerequisites

- Node.js (version 16 or higher)
- npm or yarn
- Backend API server running (see API Endpoints section)

## 🚀 Installation

1. **Clone the repository**
   ```bash
   cd h:\Github\HMS-ESOFT\HotelWebSite
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   - Copy `.env.example` to `.env`
   ```bash
   copy .env.example .env
   ```
   - Update `VITE_API_URL` with your backend API URL

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   - Navigate to `http://localhost:5173`

## 📁 Project Structure

```
HotelWebSite/
├── src/
│   ├── components/
│   │   └── Navbar.jsx          # Navigation bar with auth integration
│   ├── contexts/
│   │   └── AuthContext.jsx     # Authentication context provider
│   ├── pages/
│   │   ├── Home.jsx            # Landing page with carousel
│   │   ├── Login.jsx           # User login page
│   │   ├── Signup.jsx          # User registration page
│   │   ├── Rooms.jsx           # Room browsing and booking
│   │   ├── BookingPage.jsx     # Booking confirmation
│   │   ├── MyBookings.jsx      # User's booking history
│   │   └── Profile.jsx         # User profile management
│   ├── services/
│   │   └── api.js              # Axios configuration with interceptors
│   ├── App.jsx                 # Main app component with routing
│   └── main.jsx                # Application entry point
├── .env.example                # Environment variables template
├── package.json                # Project dependencies
└── README.md                   # This file
```

## 🔌 API Endpoints

The application expects the following backend API endpoints:

### Authentication
- `POST /api/auth/signup` - Register new user
  ```json
  { "name": "string", "email": "string", "phone": "string", "password": "string" }
  ```

- `POST /api/auth/login` - User login
  ```json
  { "email": "string", "password": "string" }
  ```

### Bookings
- `GET /api/bookings/my-bookings` - Get user's bookings (requires auth)
- `POST /api/bookings` - Create new booking (requires auth)
  ```json
  {
    "roomId": "string",
    "roomName": "string",
    "checkIn": "date",
    "checkOut": "date",
    "guests": "number",
    "specialRequests": "string",
    "totalPrice": "number",
    "nights": "number"
  }
  ```

### User Profile
- `GET /api/users/profile` - Get user profile (requires auth)
- `PUT /api/users/profile` - Update user profile (requires auth)
  ```json
  { "name": "string", "phone": "string" }
  ```

- `PUT /api/users/change-password` - Change password (requires auth)
  ```json
  { "currentPassword": "string", "newPassword": "string" }
  ```

## 🎨 Room Types

1. **Standard Room** - $149/night
   - 28 m² | 2 Guests | Queen Bed

2. **Deluxe Room** - $199/night
   - 35 m² | 2 Guests | King Bed | City View

3. **Family Suite** - $299/night
   - 50 m² | 4 Guests | 2 Queen Beds | Kitchenette

4. **Executive Suite** - $349/night
   - 65 m² | 3 Guests | Ocean View | Balcony

5. **Presidential Suite** - $599/night
   - 120 m² | 6 Guests | 2 King Beds | Private Pool | Butler Service

6. **Penthouse** - $799/night
   - 150 m² | 8 Guests | 3 King Beds | Rooftop Terrace | Concierge

## 🔐 Authentication Flow

1. User signs up or logs in
2. JWT token stored in localStorage
3. Token automatically included in API requests
4. Protected routes redirect to login if unauthenticated
5. Automatic logout on 401 responses

## 📱 Responsive Breakpoints

- **Mobile**: < 600px
- **Tablet**: 600px - 960px
- **Desktop**: > 960px

## 🎯 User Journey

1. **Browse**: View home page and explore rooms
2. **Select**: Choose a room and click "Book Now"
3. **Authenticate**: Sign up or log in (if not authenticated)
4. **Configure**: Select dates and number of guests
5. **Confirm**: Review booking details and special requests
6. **Complete**: Submit booking and receive confirmation
7. **Manage**: View bookings in "My Bookings" page

## 🛠️ Development Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

## 🌐 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:5000
```

For production, update with your production API URL.

## 🐛 Troubleshooting

### Issue: API connection failed
- **Solution**: Ensure backend server is running and `VITE_API_URL` is correct

### Issue: Authentication not persisting
- **Solution**: Check browser localStorage is enabled

### Issue: Build errors
- **Solution**: Delete `node_modules` and run `npm install` again

## 📄 License

This project is part of the HMS-ESOFT Hotel Management System.

## 👥 Support

For issues or questions, please contact the development team.

---

**Grand Luxe Hotel** - Experience Luxury Redefined 🏨
