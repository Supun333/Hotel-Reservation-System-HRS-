const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import all models
const Customer = require('../src/models/Customer');
const TravelCompany = require('../src/models/TravelCompany');
const Clerk = require('../src/models/Clerk');
const Manager = require('../src/models/Manager');
const Room = require('../src/models/Room');

// Connect to MongoDB
const connectDB = require('../src/utils/database');

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await connectDB();
    
    // Clear existing data
    console.log('🧹 Clearing existing data...');
    await Customer.deleteMany({});
    await TravelCompany.deleteMany({});
    await Clerk.deleteMany({});
    await Manager.deleteMany({});
    await Room.deleteMany({});
    
    // Hash password for users
    const hashedPassword = await bcrypt.hash('password123', 12);
    
    // Create Customers
    console.log('👥 Creating customers...');
    const customers = await Customer.create([
      {
        name: 'John Doe',
        email: 'john.doe@email.com',
        password: hashedPassword,
        phone: '+1234567890',
        address: {
          street: '123 Main St',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA'
        },
        dateOfBirth: new Date('1985-06-15'),
        preferences: {
          roomType: 'Standard',
          smokingPreference: 'Non-smoking',
          bedType: 'Queen'
        }
      },
      {
        name: 'Jane Smith',
        email: 'jane.smith@email.com',
        password: hashedPassword,
        phone: '+1234567891',
        address: {
          street: '456 Oak Ave',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90210',
          country: 'USA'
        },
        dateOfBirth: new Date('1990-03-22'),
        preferences: {
          roomType: 'Suite',
          smokingPreference: 'Non-smoking',
          bedType: 'King'
        }
      },
      {
        name: 'Mike Johnson',
        email: 'mike.johnson@email.com',
        password: hashedPassword,
        phone: '+1234567892',
        address: {
          street: '789 Pine St',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA'
        },
        dateOfBirth: new Date('1988-11-10'),
        preferences: {
          roomType: 'Deluxe',
          smokingPreference: 'Non-smoking',
          bedType: 'Double'
        }
      }
    ]);
    
    // Create Travel Companies
    console.log('🏢 Creating travel companies...');
    const travelCompanies = await TravelCompany.create([
      {
        name: 'Global Tours Inc',
        email: 'contact@globaltours.com',
        password: hashedPassword,
        contactPerson: {
          name: 'Sarah Wilson',
          phone: '+1555000002',
          email: 'sarah@globaltours.com',
          designation: 'Account Manager'
        },
        address: {
          street: '100 Business Blvd',
          city: 'Miami',
          state: 'FL',
          zipCode: '33101',
          country: 'USA'
        },
        businessDetails: {
          registrationNumber: 'REG123456789',
          taxID: 'TAX987654321',
          licenseNumber: 'LIC001',
          establishedYear: 2015
        },
        billingRecord: {
          totalBookings: 125,
          totalRevenue: 89000,
          outstandingAmount: 5000,
          creditLimit: 75000,
          paymentTerms: 'Net 30'
        },
        contractDetails: {
          contractStartDate: new Date('2024-01-01'),
          contractEndDate: new Date('2024-12-31'),
          commissionRate: 15,
          discountRate: 8
        }
      },
      {
        name: 'Adventure Travel Co',
        email: 'info@adventuretravel.com',
        password: hashedPassword,
        contactPerson: {
          name: 'Tom Anderson',
          phone: '+1555000004',
          email: 'tom@adventuretravel.com',
          designation: 'Operations Director'
        },
        address: {
          street: '200 Explorer Way',
          city: 'Denver',
          state: 'CO',
          zipCode: '80201',
          country: 'USA'
        },
        businessDetails: {
          registrationNumber: 'REG987654321',
          taxID: 'TAX123456789',
          licenseNumber: 'LIC002',
          establishedYear: 2018
        },
        billingRecord: {
          totalBookings: 78,
          totalRevenue: 54000,
          outstandingAmount: 2500,
          creditLimit: 50000,
          paymentTerms: 'Net 15'
        },
        contractDetails: {
          contractStartDate: new Date('2024-01-01'),
          contractEndDate: new Date('2024-12-31'),
          commissionRate: 12,
          discountRate: 5
        }
      }
    ]);
    
    // Create Clerks
    console.log('👨‍💼 Creating clerks...');
    const clerks = await Clerk.create([
      {
        name: 'Alice Brown',
        email: 'alice.brown@hotel.com',
        password: hashedPassword,
        phone: '+1777000001',
        employeeDetails: {
          employeeID: 'EMP001',
          department: 'Front Desk',
          position: 'Senior Clerk',
          hireDate: new Date('2023-01-15'),
          salary: 45000
        },
        workSchedule: {
          shift: 'Morning',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          startTime: '08:00',
          endTime: '16:00'
        },
        permissions: ['check-in', 'check-out', 'room-assignment', 'customer-service']
      },
      {
        name: 'Bob Davis',
        email: 'bob.davis@hotel.com',
        password: hashedPassword,
        phone: '+1777000002',
        employeeDetails: {
          employeeID: 'EMP002',
          department: 'Front Desk',
          position: 'Clerk',
          hireDate: new Date('2023-03-20'),
          salary: 40000
        },
        workSchedule: {
          shift: 'Evening',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          startTime: '16:00',
          endTime: '00:00'
        },
        permissions: ['check-in', 'check-out', 'room-assignment']
      },
      {
        name: 'Carol Wilson',
        email: 'carol.wilson@hotel.com',
        password: hashedPassword,
        phone: '+1777000003',
        employeeDetails: {
          employeeID: 'EMP003',
          department: 'Concierge',
          position: 'Concierge Specialist',
          hireDate: new Date('2023-02-10'),
          salary: 48000
        },
        workSchedule: {
          shift: 'Morning',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          startTime: '09:00',
          endTime: '17:00'
        },
        permissions: ['customer-service', 'room-assignment']
      }
    ]);
    
    // Create Manager
    console.log('👔 Creating managers...');
    const managers = await Manager.create([
      {
        name: 'David Thompson',
        email: 'david.thompson@hotel.com',
        password: hashedPassword,
        phone: '+1888000001',
        employeeDetails: {
          employeeID: 'MGR001',
          department: 'Operations',
          position: 'Operations Manager',
          hireDate: new Date('2020-05-01'),
          salary: 85000
        },
        managementLevel: 'Senior',
        permissions: ['all'],
        subordinates: []
      },
      {
        name: 'Emily Rodriguez',
        email: 'emily.rodriguez@hotel.com',
        password: hashedPassword,
        phone: '+1888000002',
        employeeDetails: {
          employeeID: 'MGR002',
          department: 'Finance',
          position: 'Finance Manager',
          hireDate: new Date('2022-08-15'),
          salary: 75000
        },
        managementLevel: 'Junior',
        permissions: ['financial-reports', 'billing', 'analytics'],
        subordinates: []
      }
    ]);
    
    // Create Rooms
    console.log('🏠 Creating rooms...');
    const rooms = await Room.create([
      {
        roomNumber: '101',
        floor: 1,
        roomType: 'Standard',
        status: 'Available',
        dailyRate: 120,
        capacity: {
          maxOccupancy: 2,
          bedType: 'Double',
          bedCount: 1
        },
        amenities: ['Air Conditioning', 'WiFi', 'TV', 'Room Service'],
        size: {
          area: 250,
          unit: 'sq ft'
        },
        features: {
          smokingAllowed: false,
          petFriendly: false,
          accessible: false,
          hasKitchen: false,
          hasBathroom: true,
          bathroomCount: 1
        },
        images: [
          { url: 'room101_1.jpg', caption: 'Standard room overview', isPrimary: true },
          { url: 'room101_2.jpg', caption: 'Bathroom view', isPrimary: false }
        ]
      },
      {
        roomNumber: '102',
        floor: 1,
        roomType: 'Standard',
        status: 'Occupied',
        dailyRate: 120,
        capacity: {
          maxOccupancy: 2,
          bedType: 'Double',
          bedCount: 1
        },
        amenities: ['Air Conditioning', 'WiFi', 'TV', 'Room Service'],
        size: {
          area: 250,
          unit: 'sq ft'
        },
        features: {
          smokingAllowed: false,
          petFriendly: false,
          accessible: false,
          hasKitchen: false,
          hasBathroom: true,
          bathroomCount: 1
        },
        images: [
          { url: 'room102_1.jpg', caption: 'Standard room overview', isPrimary: true },
          { url: 'room102_2.jpg', caption: 'Bathroom view', isPrimary: false }
        ]
      },
      {
        roomNumber: '201',
        floor: 2,
        roomType: 'Deluxe',
        status: 'Available',
        dailyRate: 180,
        capacity: {
          maxOccupancy: 3,
          bedType: 'Queen',
          bedCount: 1
        },
        amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'City View'],
        size: {
          area: 350,
          unit: 'sq ft'
        },
        features: {
          smokingAllowed: false,
          petFriendly: false,
          accessible: false,
          hasKitchen: false,
          hasBathroom: true,
          bathroomCount: 1
        },
        images: [
          { url: 'room201_1.jpg', caption: 'Deluxe room with city view', isPrimary: true },
          { url: 'room201_2.jpg', caption: 'Balcony view', isPrimary: false },
          { url: 'room201_3.jpg', caption: 'Bathroom', isPrimary: false }
        ]
      },
      {
        roomNumber: '202',
        floor: 2,
        roomType: 'Deluxe',
        status: 'Maintenance',
        dailyRate: 180,
        capacity: {
          maxOccupancy: 3,
          bedType: 'Queen',
          bedCount: 1
        },
        amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'City View'],
        size: {
          area: 350,
          unit: 'sq ft'
        },
        features: {
          smokingAllowed: false,
          petFriendly: false,
          accessible: false,
          hasKitchen: false,
          hasBathroom: true,
          bathroomCount: 1
        },
        images: [
          { url: 'room202_1.jpg', caption: 'Deluxe room overview', isPrimary: true },
          { url: 'room202_2.jpg', caption: 'Room details', isPrimary: false }
        ],
        housekeeping: {
          cleaningStatus: 'In Progress',
          maintenanceIssues: [{
            issue: 'Air conditioning unit needs repair',
            priority: 'High',
            status: 'In Progress'
          }]
        }
      },
      {
        roomNumber: '301',
        floor: 3,
        roomType: 'Suite',
        status: 'Available',
        dailyRate: 300,
        capacity: {
          maxOccupancy: 4,
          bedType: 'King',
          bedCount: 1
        },
        amenities: ['Air Conditioning', 'WiFi', 'TV', 'Mini Bar', 'Balcony', 'Ocean View', 'Kitchenette', 'Room Service'],
        size: {
          area: 600,
          unit: 'sq ft'
        },
        features: {
          smokingAllowed: false,
          petFriendly: true,
          accessible: false,
          hasKitchen: true,
          hasBathroom: true,
          bathroomCount: 1
        },
        images: [
          { url: 'room301_1.jpg', caption: 'Luxury suite with ocean view', isPrimary: true },
          { url: 'room301_2.jpg', caption: 'Living area', isPrimary: false },
          { url: 'room301_3.jpg', caption: 'Kitchenette', isPrimary: false },
          { url: 'room301_4.jpg', caption: 'Bathroom', isPrimary: false }
        ]
      }
    ]);
    
    console.log('✅ Database seeding completed successfully!');
    console.log(`📊 Created:
    - ${customers.length} Customers
    - ${travelCompanies.length} Travel Companies  
    - ${clerks.length} Clerks
    - ${managers.length} Managers
    - ${rooms.length} Rooms`);
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seeding
seedDatabase();