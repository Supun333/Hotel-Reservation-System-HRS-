# HMS-ESOFT - Hotel Management System

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-19.2.0-blue.svg)

A comprehensive Hotel Management System built with the MERN stack (MongoDB, Express.js, React, Node.js) featuring reservation management, billing, customer portals, staff management, and analytics.

---

## 📑 Table of Contents

- [System Overview](#system-overview)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Models](#database-models)
- [API Endpoints](#api-endpoints)
- [Installation & Setup](#installation--setup)
- [Environment Variables](#environment-variables)
- [User Roles & Permissions](#user-roles--permissions)
- [Frontend Architecture](#frontend-architecture)
- [Backend Architecture](#backend-architecture)
- [Security Features](#security-features)
- [Development Guide](#development-guide)
- [Deployment](#deployment)
- [Documentation](#documentation)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## 🎯 System Overview

HMS-ESOFT is an enterprise-grade hotel management solution designed to streamline hotel operations, from guest bookings to financial reporting. The system supports multiple user roles with dedicated portals for customers, front desk staff, and management.

### Key Capabilities

- **Multi-Portal Architecture**: Separate interfaces for Customers, Clerks, and Managers
- **Real-time Reservations**: Instant booking confirmation and availability checking
- **Integrated Billing**: Automated bill generation with payment tracking
- **Customer Portal**: Self-service reservation management and booking history
- **Analytics & Reports**: Comprehensive reporting on occupancy, revenue, and operations
- **Travel Company Integration**: B2B booking capabilities with commission tracking
- **Mobile Responsive**: Optimized for desktop, tablet, and mobile devices

---

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │   Customer  │  │    Clerk    │  │   Manager   │             │
│  │   Portal    │  │   Portal    │  │   Portal    │             │
│  │  (React)    │  │  (React)    │  │  (React)    │             │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘             │
│         │                │                │                      │
│         └────────────────┴────────────────┘                      │
│                          │                                       │
│                  React Router (v7.9.3)                          │
│                  React Query (v5.90.2)                          │
│                  Material-UI (v7.3.4)                           │
│                          │                                       │
└──────────────────────────┼───────────────────────────────────────┘
                           │
                    HTTPS/REST API
                           │
┌──────────────────────────┼───────────────────────────────────────┐
│                    APPLICATION LAYER                             │
├──────────────────────────┼───────────────────────────────────────┤
│                          │                                       │
│                   Express.js Server                             │
│                          │                                       │
│  ┌───────────────────────┴───────────────────────┐              │
│  │                                                 │              │
│  │  Authentication & Authorization (JWT)          │              │
│  │  ├─ Token Generation & Validation              │              │
│  │  ├─ Role-Based Access Control (RBAC)          │              │
│  │  └─ Session Management                        │              │
│  │                                                 │              │
│  └─────────────────────┬───────────────────────────┘              │
│                        │                                         │
│  ┌─────────────────────┴─────────────────────────┐              │
│  │              Route Handlers                    │              │
│  │  ┌──────────────────────────────────────────┐ │              │
│  │  │ /api/auth      - Authentication          │ │              │
│  │  │ /api/customers - Customer Management     │ │              │
│  │  │ /api/clerks    - Staff Management        │ │              │
│  │  │ /api/managers  - Manager Operations      │ │              │
│  │  │ /api/rooms     - Room Management         │ │              │
│  │  │ /api/reservations - Booking Management   │ │              │
│  │  │ /api/bookings  - Web Booking Submissions │ │              │
│  │  │ /api/billing   - Billing Operations      │ │              │
│  │  │ /api/bills     - Bill Management         │ │              │
│  │  │ /api/payments  - Payment Processing      │ │              │
│  │  │ /api/reports   - Report Generation       │ │              │
│  │  │ /api/analytics - Analytics Data          │ │              │
│  │  │ /api/travelCompanies - B2B Integration   │ │              │
│  │  └──────────────────────────────────────────┘ │              │
│  └───────────────────┬─────────────────────────────┘              │
│                      │                                           │
│  ┌───────────────────┴─────────────────────────┐                │
│  │           Business Logic Layer              │                │
│  │  ┌────────────────────────────────────────┐ │                │
│  │  │ Controllers                             │ │                │
│  │  │  ├─ Input Validation                   │ │                │
│  │  │  ├─ Business Rules                     │ │                │
│  │  │  ├─ Data Transformation                │ │                │
│  │  │  └─ Response Formatting                │ │                │
│  │  └────────────────────────────────────────┘ │                │
│  │                                              │                │
│  │  ┌────────────────────────────────────────┐ │                │
│  │  │ Services                                │ │                │
│  │  │  ├─ Email Service (Nodemailer)         │ │                │
│  │  │  ├─ Payment Service (Stripe)           │ │                │
│  │  │  ├─ PDF Generation (pdf-lib)           │ │                │
│  │  │  └─ Excel Export (xlsx)                │ │                │
│  │  └────────────────────────────────────────┘ │                │
│  └──────────────────────────────────────────────┘                │
│                                                                   │
└───────────────────────────┬───────────────────────────────────────┘
                            │
                     Mongoose ODM
                            │
┌───────────────────────────┼───────────────────────────────────────┐
│                      DATA LAYER                                   │
├───────────────────────────┼───────────────────────────────────────┤
│                                                                   │
│                    MongoDB Database                              │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Customers   │  │  Clerks      │  │  Managers    │          │
│  │  Collection  │  │  Collection  │  │  Collection  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Rooms       │  │ Reservations │  │  Billing     │          │
│  │  Collection  │  │  Collection  │  │  Collection  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  Bills       │  │  Reports     │  │ TravelCos    │          │
│  │  Collection  │  │  Collection  │  │  Collection  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│                                                                   │
│  Indexes: _id, email, reservationID, roomNumber, status, dates  │
│  Relationships: Referenced (ObjectId) with populate              │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERACTION FLOW                         │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND (React SPA)                                            │
│  ├─ User Action (Click, Submit, etc.)                           │
│  ├─ React Query Hook (useMutation/useQuery)                     │
│  ├─ Axios HTTP Client                                            │
│  └─ HTTP Request → API Endpoint                                 │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  MIDDLEWARE LAYER                                                │
│  ├─ CORS Check                                                   │
│  ├─ Rate Limiting                                                │
│  ├─ Body Parser                                                  │
│  ├─ JWT Authentication (protect middleware)                     │
│  ├─ Role Authorization (authorize middleware)                   │
│  └─ Request Validation                                           │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  CONTROLLER LAYER                                                │
│  ├─ Extract Request Data (req.body, req.params, req.query)      │
│  ├─ Validate Input                                               │
│  ├─ Execute Business Logic                                       │
│  ├─ Call Database Operations (Mongoose Models)                  │
│  ├─ Format Response                                              │
│  └─ Send HTTP Response                                           │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  DATABASE LAYER (MongoDB)                                        │
│  ├─ Query Execution                                              │
│  ├─ Data Validation (Schema)                                     │
│  ├─ Indexing for Performance                                     │
│  ├─ Transaction Support (where applicable)                      │
│  └─ Return Results                                               │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  RESPONSE PROCESSING                                             │
│  ├─ Error Handling (try/catch, asyncHandler)                    │
│  ├─ Success/Error Response Formatting                           │
│  ├─ HTTP Status Code Selection                                  │
│  └─ JSON Response                                                │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│  FRONTEND RESPONSE HANDLING                                      │
│  ├─ React Query Cache Update                                    │
│  ├─ UI State Update                                              │
│  ├─ Toast Notification                                           │
│  └─ Component Re-render                                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Technology Stack

### Frontend
- **React 19.2.0** - UI library
- **Material-UI 7.3.4** - Component library
- **React Router 7.9.3** - Client-side routing
- **React Query 5.90.2** - Server state management
- **Axios 1.12.2** - HTTP client
- **React Hook Form 7.63.0** - Form handling
- **Recharts 3.2.1** - Data visualization
- **date-fns 4.1.0** - Date manipulation
- **Stripe React** - Payment integration
- **React Toastify** - Notifications

### Backend
- **Node.js 16+** - Runtime environment
- **Express.js 4.18.2** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose 7.5.0** - ODM (Object Data Modeling)
- **JWT (jsonwebtoken 9.0.2)** - Authentication
- **bcryptjs 2.4.3** - Password hashing
- **Stripe 13.5.0** - Payment processing
- **Nodemailer 6.9.4** - Email service
- **pdf-lib 1.17.1** - PDF generation
- **xlsx 0.18.5** - Excel export
- **Helmet 7.0.0** - Security headers
- **Morgan 1.10.0** - HTTP logging
- **express-rate-limit 6.8.1** - Rate limiting
- **express-validator 7.0.1** - Input validation

### DevOps & Tools
- **Git** - Version control
- **npm** - Package management
- **nodemon** - Development server
- **dotenv** - Environment management
- **ESLint** - Code linting

---

## ✨ Features

### 1. Customer Portal
- ✅ Self-service booking management
- ✅ View reservation history (All, Confirmed, Checked-in, Checked-out, Cancelled)
- ✅ Cancel reservations with policy enforcement
- ✅ View detailed room information
- ✅ Track booking source (Web vs Direct)
- ✅ Secure authentication & session management
- ✅ Responsive mobile-first design

### 2. Clerk Portal (Front Desk)
- ✅ Create new reservations
- ✅ Check-in / Check-out guests
- ✅ Room availability calendar
- ✅ Customer search and management
- ✅ Reservation modification
- ✅ Payment collection
- ✅ Generate invoices
- ✅ Source tracking (Direct, Phone, Email, Walk-in)

### 3. Manager Portal
- ✅ **Dashboard Analytics**
  - Revenue overview with trends
  - Occupancy rates
  - Booking statistics
  - Real-time metrics
  
- ✅ **Reservation Management**
  - All reservation oversight
  - Status filtering
  - Source-based reporting
  - Bulk operations
  
- ✅ **Bill Management**
  - Bill creation and tracking
  - Payment recording
  - Status management (Pending, Active, Paid, Cancelled, Refunded)
  - Customer billing history
  - Statistics dashboard
  
- ✅ **Reports Center**
  - Generated reports list
  - Occupancy reports
  - Revenue reports
  - Customer analytics
  - Operational reports
  - Financial statements
  - Maintenance reports
  - Custom date ranges
  - Export to PDF/Excel/CSV
  
- ✅ **Team Management**
  - Clerk account creation
  - Staff performance tracking
  - Role management
  - Activity logs
  
- ✅ **Room Management**
  - Add/Edit/Delete rooms
  - Status management (Available, Occupied, Maintenance)
  - Pricing configuration
  - Room type categorization

### 4. Travel Company Integration
- ✅ B2B booking portal
- ✅ Commission tracking
- ✅ Bulk reservation management
- ✅ Custom pricing agreements
- ✅ Performance analytics

### 5. Billing & Payments
- ✅ Automated bill generation on checkout
- ✅ Multiple payment methods (Cash, Card, Bank Transfer, Corporate)
- ✅ Partial payments support
- ✅ Payment history tracking
- ✅ Invoice generation
- ✅ Tax calculation
- ✅ Discount management
- ✅ Stripe payment integration

### 6. Analytics & Reporting
- ✅ Real-time dashboard metrics
- ✅ Occupancy trends
- ✅ Revenue analysis
- ✅ Customer demographics
- ✅ Staff performance
- ✅ Financial summaries
- ✅ Maintenance tracking
- ✅ Custom report generation
- ✅ Date range filtering
- ✅ Export capabilities

---

## 📂 Project Structure

```
HMS-ESOFT/
│
├── backend/                      # Node.js/Express Backend
│   ├── src/
│   │   ├── controllers/          # Request handlers
│   │   │   ├── auth.js          # Authentication logic
│   │   │   ├── reservations.js  # Reservation CRUD
│   │   │   ├── rooms.js         # Room management
│   │   │   ├── billing.js       # Billing operations
│   │   │   ├── bills.js         # Bill management
│   │   │   ├── reports.js       # Report generation
│   │   │   ├── analytics.js     # Analytics data
│   │   │   ├── customers.js     # Customer operations
│   │   │   ├── clerks.js        # Clerk management
│   │   │   ├── managers.js      # Manager operations
│   │   │   └── travelCompanies.js # B2B integration
│   │   │
│   │   ├── models/               # Mongoose schemas
│   │   │   ├── Customer.js      # Customer model
│   │   │   ├── Clerk.js         # Clerk model
│   │   │   ├── Manager.js       # Manager model
│   │   │   ├── Room.js          # Room model
│   │   │   ├── Reservation.js   # Reservation model
│   │   │   ├── Billing.js       # Billing model
│   │   │   ├── Bill.js          # Bill model
│   │   │   ├── Report.js        # Report model
│   │   │   ├── TravelCompany.js # Travel company model
│   │   │   └── index.js         # Model exports
│   │   │
│   │   ├── routes/               # API routes
│   │   │   ├── auth.js          # /api/auth/*
│   │   │   ├── customers.js     # /api/customers/*
│   │   │   ├── clerks.js        # /api/clerks/*
│   │   │   ├── managers.js      # /api/managers/*
│   │   │   ├── rooms.js         # /api/rooms/*
│   │   │   ├── reservations.js  # /api/reservations/*
│   │   │   ├── bookings.js      # /api/bookings/*
│   │   │   ├── billing.js       # /api/billing/*
│   │   │   ├── bills.js         # /api/bills/*
│   │   │   ├── payments.js      # /api/payments/*
│   │   │   ├── reports.js       # /api/reports/*
│   │   │   ├── analytics.js     # /api/analytics/*
│   │   │   └── travelCompanies.js # /api/travelCompanies/*
│   │   │
│   │   ├── middleware/           # Custom middleware
│   │   │   ├── auth.js          # JWT verification, RBAC
│   │   │   ├── errorHandler.js  # Error handling
│   │   │   ├── notFound.js      # 404 handler
│   │   │   └── validator.js     # Input validation
│   │   │
│   │   ├── services/             # Business logic services
│   │   │   ├── emailService.js  # Email notifications
│   │   │   ├── paymentService.js # Payment processing
│   │   │   └── pdfService.js    # PDF generation
│   │   │
│   │   └── utils/                # Utility functions
│   │       ├── database.js      # MongoDB connection
│   │       ├── asyncHandler.js  # Async error wrapper
│   │       ├── generateToken.js # JWT generation
│   │       └── validators.js    # Validation helpers
│   │
│   ├── scripts/                  # Utility scripts
│   │   ├── seedDatabase.js      # Database seeding
│   │   └── createInitialManager.js # Initial setup
│   │
│   ├── .env                      # Environment variables
│   ├── .env.example             # Environment template
│   ├── server.js                # Application entry point
│   └── package.json             # Dependencies
│
├── frontend/                     # React Frontend
│   ├── public/
│   │   ├── index.html
│   │   └── favicon.ico
│   │
│   ├── src/
│   │   ├── components/          # Reusable components
│   │   │   ├── customer/        # Customer portal components
│   │   │   │   ├── MyReservations.js
│   │   │   │   └── CustomerDashboard.js
│   │   │   │
│   │   │   ├── clerk/           # Clerk portal components
│   │   │   │   ├── ReservationManagement.js
│   │   │   │   ├── CheckInOut.js
│   │   │   │   ├── RoomAvailability.js
│   │   │   │   └── ClerkDashboard.js
│   │   │   │
│   │   │   ├── manager/         # Manager portal components
│   │   │   │   ├── ManagerDashboard.js
│   │   │   │   ├── BillManagement.js
│   │   │   │   ├── ReportsCenter.js
│   │   │   │   ├── TeamManagement.js
│   │   │   │   ├── RoomManagement.js
│   │   │   │   └── Analytics.js
│   │   │   │
│   │   │   ├── PortalLayout.js  # Portal wrapper
│   │   │   ├── UnifiedNavigation.js # Navigation bar
│   │   │   ├── ProtectedRoute.js # Auth guard
│   │   │   └── AuthStatus.js    # Auth indicator
│   │   │
│   │   ├── contexts/            # React contexts
│   │   │   └── AuthContext.js   # Authentication state
│   │   │
│   │   ├── pages/               # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── CustomerPortal.js
│   │   │   ├── ClerkPortal.js
│   │   │   └── ManagerPortal.js
│   │   │
│   │   ├── utils/               # Utility functions
│   │   │   ├── api.js          # Axios instance
│   │   │   ├── auth.js         # Auth helpers
│   │   │   └── formatters.js   # Data formatters
│   │   │
│   │   ├── App.js              # Main App component
│   │   ├── App.css             # Global styles
│   │   ├── index.js            # React entry point
│   │   └── index.css           # Base styles
│   │
│   └── package.json            # Dependencies
│
├── HotelWebSite/               # Public-facing website
│   └── (Website files)
│
├── Documentation/              # Project documentation
│   ├── README.md              # This file
│   ├── BILL_MANAGEMENT_FIX.md
│   ├── REPORT_GENERATION_FIX.md
│   ├── CUSTOMER_PORTAL_GUIDE.md
│   ├── BILL_MANAGEMENT_GUIDE.md
│   └── (Other documentation)
│
└── .gitignore                 # Git ignore rules
```

---

## 🗄️ Database Models

### User Models

#### Customer
```javascript
{
  _id: ObjectId,
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String,
  address: String,
  dateOfBirth: Date,
  nationality: String,
  idType: String (Passport, NIC, Driver's License),
  idNumber: String,
  isActive: Boolean (default: true),
  loyaltyPoints: Number (default: 0),
  preferences: {
    roomType: String,
    bedType: String,
    smokingPreference: Boolean,
    floorPreference: String
  },
  createdAt: Date,
  updatedAt: Date
}
```

#### Clerk
```javascript
{
  _id: ObjectId,
  employeeID: String (required, unique),
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String,
  department: String (Front Desk, Reservations, etc.),
  shift: String (Morning, Evening, Night),
  salary: Number,
  dateJoined: Date,
  isActive: Boolean (default: true),
  permissions: [String],
  createdAt: Date,
  updatedAt: Date
}
```

#### Manager
```javascript
{
  _id: ObjectId,
  employeeID: String (required, unique),
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String,
  role: String (default: 'Manager'),
  department: String,
  accessLevel: String (Admin, Senior, Junior),
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

#### Travel Company
```javascript
{
  _id: ObjectId,
  companyID: String (required, unique),
  name: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String,
  address: String,
  commissionRate: Number (default: 10),
  contactPerson: {
    name: String,
    phone: String,
    email: String
  },
  isActive: Boolean (default: true),
  totalBookings: Number (default: 0),
  totalRevenue: Number (default: 0),
  createdAt: Date,
  updatedAt: Date
}
```

### Operational Models

#### Room
```javascript
{
  _id: ObjectId,
  roomNumber: String (required, unique),
  category: String (Standard, Deluxe, Suite, Presidential),
  floor: Number,
  capacity: Number,
  bedType: String (Single, Double, Queen, King),
  price: Number (required),
  amenities: [String] (WiFi, TV, AC, Mini-bar, etc.),
  status: String (Available, Occupied, Maintenance, Out of Service),
  images: [String],
  description: String,
  isActive: Boolean (default: true),
  createdAt: Date,
  updatedAt: Date
}
```

#### Reservation
```javascript
{
  _id: ObjectId,
  reservationID: String (required, unique, auto-generated),
  customer: ObjectId (ref: 'Customer'),
  room: ObjectId (ref: 'Room'),
  checkInDate: Date (required),
  checkOutDate: Date (required),
  numberOfGuests: Number (required),
  numberOfNights: Number (calculated),
  roomCharges: Number,
  additionalCharges: Number (default: 0),
  totalAmount: Number (calculated),
  status: String (Pending, Confirmed, Checked-in, Checked-out, Cancelled),
  bookingSource: String (Direct, Online, Phone, Walk-in, Travel Agent, Web),
  specialRequests: String,
  paymentStatus: String (Pending, Partial, Paid),
  assignedClerk: ObjectId (ref: 'Clerk'),
  checkInTime: Date,
  checkOutTime: Date,
  cancellationReason: String,
  cancelledAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Financial Models

#### Billing
```javascript
{
  _id: ObjectId,
  billingID: String (required, unique),
  customer: ObjectId (ref: 'Customer'),
  reservation: ObjectId (ref: 'Reservation'),
  roomCharges: Number (required),
  additionalCharges: [{
    description: String,
    amount: Number,
    date: Date
  }],
  taxes: Number (default: 0),
  discount: Number (default: 0),
  totalAmount: Number (calculated),
  status: String (Pending, Paid, Cancelled),
  paymentMethod: String,
  paidAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

#### Bill
```javascript
{
  _id: ObjectId,
  billID: String (required, unique, auto-generated),
  customer: ObjectId (ref: 'Customer'),
  reservation: ObjectId (ref: 'Reservation'),
  items: [{
    description: String,
    quantity: Number,
    unitPrice: Number,
    totalPrice: Number,
    category: String (Room, Food, Service, Other)
  }],
  subtotal: Number,
  taxRate: Number (default: 10),
  taxAmount: Number (calculated),
  discounts: [{
    type: String,
    amount: Number,
    reason: String
  }],
  totalDiscount: Number (calculated),
  grandTotal: Number (calculated),
  paymentDetails: {
    status: String (Unpaid, Partial, Paid, Overdue, Cancelled),
    paidAmount: Number (default: 0),
    dueAmount: Number (calculated),
    payments: [{
      amount: Number,
      method: String (Cash, Credit Card, Debit Card, Bank Transfer),
      transactionId: String,
      paidAt: Date,
      paidBy: ObjectId,
      notes: String
    }]
  },
  notes: String,
  createdBy: ObjectId,
  status: String (Pending, Active, Paid, Cancelled, Refunded),
  generatedAt: Date (default: now),
  paidAt: Date,
  cancelledAt: Date,
  refundedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Analytics Models

#### Report
```javascript
{
  _id: ObjectId,
  reportID: String (required, unique, auto-generated),
  type: String (Occupancy, Revenue, Financial, Customer Analytics, etc.),
  title: String (required),
  description: String,
  parameters: {
    dateRange: {
      startDate: Date (required),
      endDate: Date (required),
      period: String (Daily, Weekly, Monthly, Quarterly, Yearly, Custom)
    },
    filters: {
      roomTypes: [String],
      customerTypes: [String],
      paymentMethods: [String],
      status: [String]
    },
    groupBy: String (Day, Week, Month, Quarter, Year, Room Type, etc.)
  },
  data: {
    summary: {
      totalRecords: Number,
      totalRevenue: Number,
      averageValue: Number,
      percentageChange: Number
    },
    metrics: [{
      name: String,
      value: Mixed,
      unit: String,
      category: String,
      trend: {
        direction: String (up, down, stable),
        percentage: Number
      }
    }],
    charts: [{
      type: String (line, bar, pie, doughnut, area),
      title: String,
      data: {
        labels: [String],
        datasets: [Mixed]
      }
    }],
    tables: [Mixed],
    insights: [{
      type: String (positive, negative, neutral, warning),
      title: String,
      description: String,
      recommendation: String,
      priority: String (Low, Medium, High, Critical)
    }]
  },
  generatedBy: {
    user: ObjectId,
    userType: String (Manager, Clerk, System),
    userName: String
  },
  generationDetails: {
    generatedAt: Date (default: now),
    executionTime: Number,
    dataSource: String (Database, API, File, Manual),
    recordsProcessed: Number
  },
  status: String (Generating, Completed, Failed, Scheduled, Cancelled),
  access: {
    visibility: String (Public, Department, Management, Private),
    sharedWith: [Mixed],
    downloadCount: Number (default: 0),
    viewCount: Number (default: 0)
  },
  export: {
    formats: [{
      type: String (PDF, Excel, CSV, JSON),
      url: String,
      generatedAt: Date,
      fileSize: Number
    }]
  },
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🔌 API Endpoints

### Authentication
```
POST   /api/auth/register          - Register new user
POST   /api/auth/login             - User login
POST   /api/auth/logout            - User logout
GET    /api/auth/me                - Get current user
POST   /api/auth/refresh           - Refresh token
POST   /api/auth/forgot-password   - Password reset request
POST   /api/auth/reset-password    - Reset password
```

### Customers
```
GET    /api/customers              - Get all customers (Manager/Clerk)
GET    /api/customers/:id          - Get customer by ID
POST   /api/customers              - Create customer (Clerk/Manager)
PUT    /api/customers/:id          - Update customer
DELETE /api/customers/:id          - Delete customer (Manager)
GET    /api/customers/:id/reservations - Get customer reservations
```

### Clerks
```
GET    /api/clerks                 - Get all clerks (Manager)
GET    /api/clerks/:id             - Get clerk by ID
POST   /api/clerks                 - Create clerk (Manager)
PUT    /api/clerks/:id             - Update clerk (Manager)
DELETE /api/clerks/:id             - Delete clerk (Manager)
GET    /api/clerks/:id/performance - Get clerk performance stats
```

### Managers
```
GET    /api/managers               - Get all managers (Manager)
GET    /api/managers/:id           - Get manager by ID
POST   /api/managers               - Create manager (Admin)
PUT    /api/managers/:id           - Update manager
```

### Rooms
```
GET    /api/rooms                  - Get all rooms
GET    /api/rooms/:id              - Get room by ID
POST   /api/rooms                  - Create room (Manager)
PUT    /api/rooms/:id              - Update room (Manager)
DELETE /api/rooms/:id              - Delete room (Manager)
GET    /api/rooms/available        - Check room availability
PATCH  /api/rooms/:id/status       - Update room status
```

### Reservations
```
GET    /api/reservations           - Get all reservations
GET    /api/reservations/:id       - Get reservation by ID
POST   /api/reservations           - Create reservation
PUT    /api/reservations/:id       - Update reservation
DELETE /api/reservations/:id       - Cancel reservation
POST   /api/reservations/:id/checkin  - Check-in guest
POST   /api/reservations/:id/checkout - Check-out guest
GET    /api/reservations/customer/:customerId - Get customer reservations
```

### Bookings (Website Submissions)
```
POST   /api/bookings               - Submit website booking
GET    /api/bookings/:id           - Get booking details
```

### Billing
```
GET    /api/billing                - Get all billings
GET    /api/billing/:id            - Get billing by ID
POST   /api/billing                - Create billing
PUT    /api/billing/:id            - Update billing
DELETE /api/billing/:id            - Delete billing
POST   /api/billing/:id/pay        - Record payment
```

### Bills
```
GET    /api/bills                  - Get all bills (with filters)
GET    /api/bills/stats            - Get bill statistics
GET    /api/bills/:id              - Get bill by ID
GET    /api/bills/customer/:customerId - Get customer bills
POST   /api/bills                  - Create bill
PATCH  /api/bills/:id              - Update bill
PATCH  /api/bills/:id/payment      - Record payment
DELETE /api/bills/:id              - Delete bill
```

### Payments
```
POST   /api/payments/stripe        - Process Stripe payment
POST   /api/payments/cash          - Record cash payment
GET    /api/payments/:id           - Get payment details
GET    /api/payments/reservation/:reservationId - Get reservation payments
```

### Reports
```
GET    /api/reports                - Get reports data
POST   /api/reports/generate       - Generate report
GET    /api/reports/occupancy      - Get occupancy report
GET    /api/reports/revenue        - Get revenue report
GET    /api/reports/bill-revenue   - Get bill-based revenue report
GET    /api/reports/bill-payment-methods - Get payment method analysis
GET    /api/reports/bill-top-customers - Get top customers by billing
GET    /api/reports/bill-daily-summary - Get daily billing summary
GET    /api/reports/bill-monthly-summary - Get monthly billing summary
GET    /api/reports/bill-dashboard - Get bill dashboard metrics
```

### Analytics
```
GET    /api/analytics/dashboard    - Get dashboard analytics
GET    /api/analytics/revenue      - Get revenue analytics
GET    /api/analytics/occupancy    - Get occupancy analytics
GET    /api/analytics/customers    - Get customer analytics
```

### Travel Companies
```
GET    /api/travelCompanies        - Get all travel companies
GET    /api/travelCompanies/:id    - Get travel company by ID
POST   /api/travelCompanies        - Create travel company (Manager)
PUT    /api/travelCompanies/:id    - Update travel company
DELETE /api/travelCompanies/:id    - Delete travel company (Manager)
GET    /api/travelCompanies/:id/bookings - Get company bookings
GET    /api/travelCompanies/:id/stats - Get company statistics
```

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js >= 16.0.0
- MongoDB >= 4.4
- npm >= 7.0.0
- Git

### Backend Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/HMS-ESOFT.git
cd HMS-ESOFT
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Initialize System (Choose One Method)**

**Method 1: Quick Reset (For Testing/Demo)**
```bash
npm run reset:quick
# Creates default configuration with sample data
# Default login: admin@hotel.com / Admin@123
# 39 sample rooms across 10 floors
# Completes in ~10 seconds
```

**Method 2: Interactive Reset (For Production)**
```bash
npm run reset
# Interactive setup wizard
# Custom hotel configuration
# Custom administrator account
# 15 currency options
# Optional sample rooms
```

**Method 3: Manual Setup**
```bash
# Create initial manager account
npm run create-admin

# Seed database (optional)
npm run seed
```

5. **Start backend server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

Backend will run on `http://localhost:5000`

---

### 🔄 System Reset Scripts

The system includes two powerful reset scripts for different use cases:

#### Quick Reset (Development/Testing)
```bash
npm run reset:quick
```
- ⚡ One-command execution
- ⚡ Default configuration
- ⚡ 39 sample rooms
- ⚡ Ready in 10 seconds
- ⚡ Default admin: admin@hotel.com / Admin@123

#### Interactive Reset (Production)
```bash
npm run reset
```
- 🎯 Custom hotel configuration
- 🎯 Custom administrator account
- 🎯 15 currency options
- 🎯 Optional sample rooms
- 🎯 Production-ready setup

**📖 Documentation:**
- [Complete Reset Guide](./backend/SYSTEM_RESET_GUIDE.md)
- [Quick Reference](./backend/SYSTEM_RESET_QUICK_REFERENCE.md)
- [Scripts Documentation](./backend/scripts/README.md)
- [Summary](./backend/SYSTEM_RESET_SUMMARY.md)

**⚠️ Important:** Always backup your database before running reset scripts!

```bash
# Backup database
mongodump --uri="your_mongodb_uri" --out="./backup"

# Restore if needed
mongorestore --uri="your_mongodb_uri" --drop ./backup
```

### Frontend Setup

1. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

2. **Configure API endpoint**
Edit `src/utils/api.js` if needed to point to your backend URL.

3. **Start frontend development server**
```bash
npm start
```

Frontend will run on `http://localhost:3000`

### Full Stack Development

Open two terminal windows:
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

---

## 🔐 Environment Variables

### Backend (.env)

```bash
# Server Configuration
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/hotel-management
# Or MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hotel-management

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
JWT_COOKIE_EXPIRE=30

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Email Configuration (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=HMS-ESOFT <noreply@hms-esoft.com>

# Stripe Payment
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:3000

# File Upload
MAX_FILE_SIZE=10485760
FILE_UPLOAD_PATH=./uploads

# Session
SESSION_SECRET=your_session_secret_change_in_production
```

### Frontend (.env)

```bash
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Stripe
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# App Configuration
REACT_APP_NAME=HMS-ESOFT
REACT_APP_VERSION=1.0.0
```

---

## 👥 User Roles & Permissions

### Customer
**Access:** Customer Portal Only

**Permissions:**
- ✅ View own reservations
- ✅ View own billing history
- ✅ Cancel own reservations (with policy)
- ✅ Update own profile
- ❌ Cannot access other portals
- ❌ Cannot view other customers' data

### Clerk (Front Desk Staff)
**Access:** Clerk Portal

**Permissions:**
- ✅ Create reservations for customers
- ✅ Check-in / check-out guests
- ✅ View and search all customers
- ✅ View and manage all reservations
- ✅ Create and update customer profiles
- ✅ View room availability
- ✅ Generate invoices
- ✅ Record payments
- ❌ Cannot access financial reports
- ❌ Cannot manage staff
- ❌ Cannot modify room prices

### Manager
**Access:** Manager Portal (Full Access)

**Permissions:**
- ✅ All Clerk permissions
- ✅ View analytics and reports
- ✅ Generate custom reports
- ✅ Manage all reservations
- ✅ Manage bills and payments
- ✅ Create/edit/delete clerks
- ✅ Manage rooms (add, edit, delete, pricing)
- ✅ View financial data
- ✅ Access to all system features
- ✅ Export data to PDF/Excel
- ✅ Manage travel companies
- ✅ View system-wide analytics

### Travel Company
**Access:** Travel Company Portal

**Permissions:**
- ✅ Create bulk reservations
- ✅ View commission data
- ✅ View booking history
- ✅ View company statistics
- ❌ Cannot access other company data
- ❌ Limited to company-specific operations

---

## 🎨 Frontend Architecture

### Component Hierarchy

```
App.js
├── AuthContext.Provider
│   ├── Router
│   │   ├── Public Routes
│   │   │   ├── /login → Login
│   │   │   ├── /register → Register
│   │   │   └── / → HomePage
│   │   │
│   │   └── Protected Routes
│   │       ├── /customer → ProtectedRoute(Customer)
│   │       │   └── PortalLayout
│   │       │       ├── UnifiedNavigation
│   │       │       └── CustomerPortal
│   │       │           ├── Dashboard
│   │       │           └── MyReservations
│   │       │
│   │       ├── /clerk → ProtectedRoute(Clerk)
│   │       │   └── PortalLayout
│   │       │       ├── UnifiedNavigation
│   │       │       └── ClerkPortal
│   │       │           ├── Dashboard
│   │       │           ├── ReservationManagement
│   │       │           ├── CheckInOut
│   │       │           └── RoomAvailability
│   │       │
│   │       └── /manager → ProtectedRoute(Manager)
│   │           └── PortalLayout
│   │               ├── UnifiedNavigation
│   │               └── ManagerPortal
│   │                   ├── Dashboard
│   │                   ├── Reservations
│   │                   ├── BillManagement
│   │                   ├── ReportsCenter
│   │                   ├── TeamManagement
│   │                   └── RoomManagement
│   │
│   └── ToastContainer
```

### State Management

**React Query** for server state:
- Query keys for caching
- Automatic refetching
- Optimistic updates
- Cache invalidation

**React Context** for auth state:
- User information
- Authentication status
- Role-based access

**Local Component State** for UI:
- Form inputs
- Modal visibility
- Tab selections
- Filters

### Data Fetching Strategy

```javascript
// Example: Reservations with React Query
const { data, isLoading, error, refetch } = useQuery({
  queryKey: ['reservations', filters],
  queryFn: () => api.get('/api/reservations', { params: filters }),
  staleTime: 0,
  refetchOnMount: 'always',
  refetchOnWindowFocus: true
});

const createMutation = useMutation({
  mutationFn: (data) => api.post('/api/reservations', data),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['reservations'] });
    toast.success('Reservation created!');
  },
  onError: (error) => {
    toast.error(error.response?.data?.message || 'Failed to create');
  }
});
```

---

## ⚙️ Backend Architecture

### Layered Architecture

```
Request → Middleware → Route → Controller → Model → Database
                                    ↓
                                 Service
```

### Middleware Stack

1. **CORS** - Cross-origin resource sharing
2. **Helmet** - Security headers
3. **Rate Limiting** - DDoS protection
4. **Body Parser** - JSON/URL-encoded parsing
5. **Morgan** - HTTP request logging
6. **Authentication** - JWT verification (`protect`)
7. **Authorization** - Role-based access (`authorize`)
8. **Validation** - Input validation
9. **Error Handler** - Centralized error handling

### Controller Pattern

```javascript
// Example: Reservation Controller
const createReservation = asyncHandler(async (req, res) => {
  // 1. Extract and validate data
  const { customer, room, checkInDate, checkOutDate } = req.body;
  
  // 2. Business logic
  const reservation = await Reservation.create({
    customer,
    room,
    checkInDate,
    checkOutDate,
    // ... other fields
  });
  
  // 3. Response
  res.status(201).json({
    success: true,
    data: reservation
  });
});
```

### Error Handling

```javascript
// asyncHandler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Global error handler
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error for debugging
  console.error(err);

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    const message = 'Resource not found';
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message);
    error = { message, statusCode: 400 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    error: error.message || 'Server Error'
  });
};
```

---

## 🔒 Security Features

### Authentication
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Secure token storage (httpOnly cookies)
- ✅ Token expiration (30 days default)
- ✅ Password reset functionality

### Authorization
- ✅ Role-based access control (RBAC)
- ✅ Route-level protection
- ✅ Resource-level permissions
- ✅ Customer data isolation

### Security Headers (Helmet)
- ✅ XSS Protection
- ✅ Content Security Policy
- ✅ DNS Prefetch Control
- ✅ Frame Guard
- ✅ HSTS (HTTP Strict Transport Security)

### Rate Limiting
- ✅ 100 requests per 15 minutes per IP
- ✅ Configurable limits
- ✅ DDoS protection

### Input Validation
- ✅ express-validator for request validation
- ✅ Mongoose schema validation
- ✅ Sanitization of user inputs
- ✅ SQL/NoSQL injection prevention

### CORS Configuration
- ✅ Whitelist allowed origins
- ✅ Credentials support
- ✅ Preflight request handling

---

## 💻 Development Guide

### Code Style

**Backend (JavaScript/Node.js)**
- Use ES6+ features
- Async/await for asynchronous operations
- Consistent error handling with asyncHandler
- Descriptive variable names
- Single responsibility functions

**Frontend (React)**
- Functional components with hooks
- PropTypes for type checking
- Consistent component structure
- CSS-in-JS with Material-UI
- Descriptive component names

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: add feature description"

# Push to remote
git push origin feature/your-feature-name

# Create pull request
```

### Commit Message Convention

```
feat: Add new feature
fix: Fix bug
docs: Update documentation
style: Format code
refactor: Refactor code
test: Add tests
chore: Update dependencies
```

### Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

### Debugging

**Backend:**
```bash
# Use nodemon for auto-restart
npm run dev

# Check logs in console
# Use Morgan for HTTP logs
# Add console.log for debugging
```

**Frontend:**
```bash
# React DevTools browser extension
# Redux DevTools (if using Redux)
# Console logging
# Network tab for API calls
```

---

## 🌐 Deployment

### Backend Deployment (Node.js)

**Option 1: Heroku**
```bash
# Login to Heroku
heroku login

# Create app
heroku create hms-esoft-backend

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set JWT_SECRET=your_jwt_secret

# Deploy
git push heroku main

# Open app
heroku open
```

**Option 2: DigitalOcean/AWS/Azure**
1. Set up Ubuntu server
2. Install Node.js and npm
3. Clone repository
4. Install dependencies
5. Configure PM2 for process management
6. Set up Nginx as reverse proxy
7. Configure SSL with Let's Encrypt

**PM2 Process Manager:**
```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name hms-backend

# Configure PM2 to start on boot
pm2 startup
pm2 save
```

### Frontend Deployment (React)

**Option 1: Netlify**
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build production
npm run build

# Deploy
netlify deploy --prod --dir=build
```

**Option 2: Vercel**
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

**Option 3: Traditional Hosting**
```bash
# Build for production
npm run build

# Upload 'build' folder to web server
# Configure web server to serve index.html for all routes
```

### Database Deployment (MongoDB)

**MongoDB Atlas (Recommended)**
1. Create account at mongodb.com/cloud/atlas
2. Create cluster
3. Whitelist IP addresses
4. Create database user
5. Get connection string
6. Update MONGODB_URI in environment variables

### Environment-Specific Configuration

**Production Checklist:**
- ✅ Set NODE_ENV=production
- ✅ Use strong JWT_SECRET
- ✅ Configure real SMTP for emails
- ✅ Set up Stripe production keys
- ✅ Enable SSL/HTTPS
- ✅ Configure CORS for production domain
- ✅ Set up database backups
- ✅ Configure monitoring (e.g., Sentry)
- ✅ Set up logging (e.g., Winston)
- ✅ Optimize database indexes

---

## 📚 Documentation

### Available Documentation Files

1. **README.md** - This file (System overview and architecture)
2. **BILL_MANAGEMENT_FIX.md** - User model issue resolution
3. **REPORT_GENERATION_FIX.md** - Report generation 400 error fix
4. **CUSTOMER_PORTAL_GUIDE.md** - Customer portal user guide
5. **BILL_MANAGEMENT_GUIDE.md** - Bill management feature guide
6. **GUEST_PORTAL_QUICK_REFERENCE.md** - Quick reference for guest portal
7. **BILLING_AND_REPORTING_SYSTEM.md** - Billing and reporting overview
8. **DASHBOARD_DATA_SOURCES.md** - Dashboard data source documentation
9. **MANAGEMENT_PORTAL_FIXES.md** - Management portal bug fixes
10. **TRAVEL_COMPANY_IMPROVEMENTS.md** - Travel company feature enhancements

### API Documentation

For detailed API documentation, see the API Endpoints section above or use tools like:
- **Postman** - Import endpoints and test
- **Swagger** - Auto-generated API docs (can be added)
- **Insomnia** - REST client for testing

---

## 🐛 Troubleshooting

### Common Issues

#### Backend won't start
```bash
# Check if MongoDB is running
# Windows:
net start MongoDB

# Mac/Linux:
sudo systemctl start mongod

# Verify MongoDB connection
mongosh

# Check port 5000 is not in use
netstat -ano | findstr :5000  # Windows
lsof -i :5000                 # Mac/Linux
```

#### Frontend can't connect to backend
```bash
# Check REACT_APP_API_URL in .env
# Verify backend is running on correct port
# Check CORS configuration in backend
# Check browser console for errors
```

#### Authentication not working
```bash
# Verify JWT_SECRET is set in backend .env
# Check token expiration
# Clear browser cookies/localStorage
# Verify Authorization header is being sent
```

#### Database connection failed
```bash
# Check MONGODB_URI is correct
# Verify MongoDB is running
# Check network connectivity
# Verify database user credentials
```

#### Reservation creation fails
```bash
# Check room availability
# Verify date format (ISO 8601)
# Check customer exists
# Verify all required fields are provided
```

#### Bill not generating on checkout
```bash
# Verify reservation status is 'Checked-out'
# Check billing controller logic
# Ensure room charges are calculated
# Check for any validation errors
```

### Debug Mode

**Enable detailed logging:**

Backend (server.js):
```javascript
// Add after other middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`, req.body);
  next();
});
```

Frontend (api.js):
```javascript
// Add request interceptor
api.interceptors.request.use(config => {
  console.log('Request:', config);
  return config;
});

// Add response interceptor
api.interceptors.response.use(
  response => {
    console.log('Response:', response);
    return response;
  },
  error => {
    console.error('Error:', error.response);
    return Promise.reject(error);
  }
);
```

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

### How to Contribute

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/AmazingFeature`)
3. **Commit your changes** (`git commit -m 'feat: Add AmazingFeature'`)
4. **Push to the branch** (`git push origin feature/AmazingFeature`)
5. **Open a Pull Request**

### Contribution Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed
- Ensure all tests pass before submitting PR
- Keep PRs focused on a single feature/fix

### Code Review Process

1. All PRs require at least one approval
2. CI/CD checks must pass
3. Code must follow style guidelines
4. Documentation must be updated
5. No merge conflicts

---

## 📄 License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2025 HMS-ESOFT

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 📞 Support

### Contact Information
- **Email**: support@hms-esoft.com
- **Documentation**: See `/Documentation` folder
- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions

### Getting Help

1. Check the documentation files
2. Search existing GitHub issues
3. Check troubleshooting section
4. Create a new issue with detailed description

---

## 🎯 Roadmap

### Planned Features

- [ ] Mobile application (React Native)
- [ ] Real-time notifications (Socket.io)
- [ ] Advanced analytics with AI insights
- [ ] Multi-language support (i18n)
- [ ] Dark mode theme
- [ ] Automated email campaigns
- [ ] Integration with PMS systems
- [ ] QR code check-in/check-out
- [ ] Voice-activated booking
- [ ] Blockchain for secure transactions

### Version History

**v1.0.0** (Current)
- ✅ Multi-portal architecture
- ✅ Reservation management
- ✅ Bill management
- ✅ Report generation
- ✅ Customer portal
- ✅ Clerk portal
- ✅ Manager portal
- ✅ Payment integration
- ✅ Analytics dashboard

---

## 🙏 Acknowledgments

- **Material-UI Team** - Excellent React component library
- **React Query Team** - Powerful data fetching library
- **MongoDB Team** - Robust NoSQL database
- **Express.js Community** - Fast web framework
- **Stripe** - Payment processing platform
- **All Contributors** - Thank you for your contributions!

---

## 📊 Project Statistics

- **Total Lines of Code**: ~50,000+
- **Backend Files**: 50+
- **Frontend Components**: 30+
- **API Endpoints**: 80+
- **Database Collections**: 11
- **User Roles**: 4 (Customer, Clerk, Manager, Travel Company)
- **Features**: 50+
- **Documentation Pages**: 10+

---

**Made with ❤️ by the HMS-ESOFT Team**

*Last Updated: October 11, 2025*
