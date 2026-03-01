const mongoose = require('mongoose');
const dotenv = require('dotenv');
const TravelCompany = require('./src/models/TravelCompany');
const connectDB = require('./src/utils/database');

// Load environment variables
dotenv.config();

// Sample Travel Companies Data (like Booking.com, Expedia, etc.)
const sampleCompanies = [
  {
    name: 'Booking.com',
    email: 'partners@booking.com',
    password: 'booking123',
    contactPerson: {
      name: 'Sarah Mitchell',
      phone: '+1-800-BOOKING',
      email: 'sarah.mitchell@booking.com',
      designation: 'Partnership Manager'
    },
    address: {
      street: '800 Connecticut Ave',
      city: 'Norwalk',
      state: 'Connecticut',
      zipCode: '06854',
      country: 'USA'
    },
    businessDetails: {
      registrationNumber: 'BK-2025-USA-001',
      taxID: 'US-TAX-BOOKING-2025',
      licenseNumber: 'LIC-BOOKING-001',
      establishedYear: 1996
    },
    billingRecord: {
      totalBookings: 156,
      totalRevenue: 245600,
      outstandingAmount: 15400,
      creditLimit: 500000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-01-01'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 15,
      discountRate: 12
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe', 'Suite'],
      blockBookingMinimum: 10,
      advanceBookingDays: 45
    },
    status: 'Active',
    rating: 4.8
  },
  {
    name: 'Expedia Group',
    email: 'partners@expedia.com',
    password: 'expedia123',
    contactPerson: {
      name: 'Michael Chen',
      phone: '+1-888-EXPEDIA',
      email: 'michael.chen@expedia.com',
      designation: 'Regional Account Manager'
    },
    address: {
      street: '1111 Expedia Group Way W',
      city: 'Seattle',
      state: 'Washington',
      zipCode: '98119',
      country: 'USA'
    },
    businessDetails: {
      registrationNumber: 'EXP-2025-USA-001',
      taxID: 'US-TAX-EXPEDIA-2025',
      licenseNumber: 'LIC-EXPEDIA-001',
      establishedYear: 1996
    },
    billingRecord: {
      totalBookings: 198,
      totalRevenue: 312400,
      outstandingAmount: 22100,
      creditLimit: 600000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-01-01'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 18,
      discountRate: 10
    },
    preferences: {
      preferredRoomTypes: ['Deluxe', 'Suite', 'Residential'],
      blockBookingMinimum: 15,
      advanceBookingDays: 60
    },
    status: 'Active',
    rating: 4.7
  },
  {
    name: 'Agoda',
    email: 'partners@agoda.com',
    password: 'agoda123',
    contactPerson: {
      name: 'Lisa Wong',
      phone: '+65-6692-AGODA',
      email: 'lisa.wong@agoda.com',
      designation: 'Business Development Manager'
    },
    address: {
      street: '30 Cecil Street',
      city: 'Singapore',
      state: 'Central',
      zipCode: '049712',
      country: 'Singapore'
    },
    businessDetails: {
      registrationNumber: 'AGD-2025-SG-001',
      taxID: 'SG-TAX-AGODA-2025',
      licenseNumber: 'LIC-AGODA-001',
      establishedYear: 2005
    },
    billingRecord: {
      totalBookings: 134,
      totalRevenue: 198500,
      outstandingAmount: 12800,
      creditLimit: 400000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-02-01'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 16,
      discountRate: 11
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe'],
      blockBookingMinimum: 8,
      advanceBookingDays: 30
    },
    status: 'Active',
    rating: 4.6
  },
  {
    name: 'Hotels.com',
    email: 'partners@hotels.com',
    password: 'hotels123',
    contactPerson: {
      name: 'Robert Taylor',
      phone: '+1-800-HOTELS',
      email: 'robert.taylor@hotels.com',
      designation: 'Partner Relations Director'
    },
    address: {
      street: '5400 LBJ Freeway',
      city: 'Dallas',
      state: 'Texas',
      zipCode: '75240',
      country: 'USA'
    },
    businessDetails: {
      registrationNumber: 'HTL-2025-USA-001',
      taxID: 'US-TAX-HOTELS-2025',
      licenseNumber: 'LIC-HOTELS-001',
      establishedYear: 1991
    },
    billingRecord: {
      totalBookings: 167,
      totalRevenue: 267800,
      outstandingAmount: 18900,
      creditLimit: 550000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-01-15'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 17,
      discountRate: 10
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe', 'Suite'],
      blockBookingMinimum: 12,
      advanceBookingDays: 45
    },
    status: 'Active',
    rating: 4.7
  },
  {
    name: 'Airbnb Business',
    email: 'business@airbnb.com',
    password: 'airbnb123',
    contactPerson: {
      name: 'Emma Rodriguez',
      phone: '+1-844-AIRBNB',
      email: 'emma.rodriguez@airbnb.com',
      designation: 'Corporate Sales Manager'
    },
    address: {
      street: '888 Brannan Street',
      city: 'San Francisco',
      state: 'California',
      zipCode: '94103',
      country: 'USA'
    },
    businessDetails: {
      registrationNumber: 'ABB-2025-USA-001',
      taxID: 'US-TAX-AIRBNB-2025',
      licenseNumber: 'LIC-AIRBNB-001',
      establishedYear: 2008
    },
    billingRecord: {
      totalBookings: 89,
      totalRevenue: 156700,
      outstandingAmount: 8900,
      creditLimit: 350000,
      paymentTerms: 'Net 15'
    },
    contractDetails: {
      contractStartDate: new Date('2025-03-01'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 12,
      discountRate: 8
    },
    preferences: {
      preferredRoomTypes: ['Suite', 'Residential'],
      blockBookingMinimum: 5,
      advanceBookingDays: 30
    },
    status: 'Active',
    rating: 4.5
  },
  {
    name: 'Priceline Partner Network',
    email: 'partners@priceline.com',
    password: 'priceline123',
    contactPerson: {
      name: 'David Kim',
      phone: '+1-877-PRICELINE',
      email: 'david.kim@priceline.com',
      designation: 'Strategic Partnerships Lead'
    },
    address: {
      street: '800 Connecticut Avenue',
      city: 'Norwalk',
      state: 'Connecticut',
      zipCode: '06854',
      country: 'USA'
    },
    businessDetails: {
      registrationNumber: 'PL-2025-USA-001',
      taxID: 'US-TAX-PRICELINE-2025',
      licenseNumber: 'LIC-PRICELINE-001',
      establishedYear: 1997
    },
    billingRecord: {
      totalBookings: 145,
      totalRevenue: 228900,
      outstandingAmount: 16200,
      creditLimit: 480000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-02-15'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 16,
      discountRate: 11
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe'],
      blockBookingMinimum: 10,
      advanceBookingDays: 40
    },
    status: 'Active',
    rating: 4.6
  },
  {
    name: 'Trip.com',
    email: 'partners@trip.com',
    password: 'trip123',
    contactPerson: {
      name: 'Wei Zhang',
      phone: '+86-21-TRIP',
      email: 'wei.zhang@trip.com',
      designation: 'International Relations Manager'
    },
    address: {
      street: '968 Jin Zhong Road',
      city: 'Shanghai',
      state: 'Shanghai',
      zipCode: '200335',
      country: 'China'
    },
    businessDetails: {
      registrationNumber: 'TRIP-2025-CN-001',
      taxID: 'CN-TAX-TRIP-2025',
      licenseNumber: 'LIC-TRIP-001',
      establishedYear: 1999
    },
    billingRecord: {
      totalBookings: 112,
      totalRevenue: 189600,
      outstandingAmount: 11400,
      creditLimit: 420000,
      paymentTerms: 'Net 45'
    },
    contractDetails: {
      contractStartDate: new Date('2025-01-20'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 14,
      discountRate: 9
    },
    preferences: {
      preferredRoomTypes: ['Deluxe', 'Suite'],
      blockBookingMinimum: 8,
      advanceBookingDays: 35
    },
    status: 'Active',
    rating: 4.5
  },
  {
    name: 'Trivago Business',
    email: 'business@trivago.com',
    password: 'trivago123',
    contactPerson: {
      name: 'Anna Schmidt',
      phone: '+49-211-TRIVAGO',
      email: 'anna.schmidt@trivago.com',
      designation: 'Partner Success Manager'
    },
    address: {
      street: 'Kesselstraße 5-7',
      city: 'Düsseldorf',
      state: 'North Rhine-Westphalia',
      zipCode: '40221',
      country: 'Germany'
    },
    businessDetails: {
      registrationNumber: 'TRV-2025-DE-001',
      taxID: 'DE-TAX-TRIVAGO-2025',
      licenseNumber: 'LIC-TRIVAGO-001',
      establishedYear: 2005
    },
    billingRecord: {
      totalBookings: 78,
      totalRevenue: 134500,
      outstandingAmount: 7200,
      creditLimit: 320000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-04-01'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 13,
      discountRate: 7
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe'],
      blockBookingMinimum: 6,
      advanceBookingDays: 25
    },
    status: 'Active',
    rating: 4.4
  },
  {
    name: 'MakeMyTrip Corporate',
    email: 'corporate@makemytrip.com',
    password: 'makemytrip123',
    contactPerson: {
      name: 'Rajesh Sharma',
      phone: '+91-124-MMT',
      email: 'rajesh.sharma@makemytrip.com',
      designation: 'Corporate Relations Head'
    },
    address: {
      street: 'MakeMyTrip India Pvt Ltd, Plot No 51',
      city: 'Gurugram',
      state: 'Haryana',
      zipCode: '122002',
      country: 'India'
    },
    businessDetails: {
      registrationNumber: 'MMT-2025-IN-001',
      taxID: 'IN-TAX-MMT-2025',
      licenseNumber: 'LIC-MMT-001',
      establishedYear: 2000
    },
    billingRecord: {
      totalBookings: 95,
      totalRevenue: 167300,
      outstandingAmount: 9800,
      creditLimit: 380000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-03-15'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 15,
      discountRate: 10
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe', 'Suite'],
      blockBookingMinimum: 10,
      advanceBookingDays: 30
    },
    status: 'Active',
    rating: 4.6
  },
  {
    name: 'Hotwire Group',
    email: 'partners@hotwire.com',
    password: 'hotwire123',
    contactPerson: {
      name: 'Jennifer Brown',
      phone: '+1-866-HOTWIRE',
      email: 'jennifer.brown@hotwire.com',
      designation: 'Partnership Coordinator'
    },
    address: {
      street: '333 Market Street',
      city: 'San Francisco',
      state: 'California',
      zipCode: '94105',
      country: 'USA'
    },
    businessDetails: {
      registrationNumber: 'HW-2025-USA-001',
      taxID: 'US-TAX-HOTWIRE-2025',
      licenseNumber: 'LIC-HOTWIRE-001',
      establishedYear: 2000
    },
    billingRecord: {
      totalBookings: 67,
      totalRevenue: 112800,
      outstandingAmount: 5600,
      creditLimit: 280000,
      paymentTerms: 'Net 30'
    },
    contractDetails: {
      contractStartDate: new Date('2025-05-01'),
      contractEndDate: new Date('2026-12-31'),
      commissionRate: 14,
      discountRate: 8
    },
    preferences: {
      preferredRoomTypes: ['Standard', 'Deluxe'],
      blockBookingMinimum: 5,
      advanceBookingDays: 20
    },
    status: 'Active',
    rating: 4.3
  }
];

const seedTravelCompanies = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('🔍 Checking existing travel companies...');
    
    // Check if companies already exist
    const existingCompanies = await TravelCompany.find({});
    
    if (existingCompanies.length > 0) {
      console.log(`⚠️  Found ${existingCompanies.length} existing travel companies.`);
      console.log('❓ Do you want to:');
      console.log('   1. Skip seeding (press Ctrl+C to cancel)');
      console.log('   2. Delete all and re-seed (wait 5 seconds...)');
      
      // Wait 5 seconds before deleting
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      console.log('🗑️  Deleting existing travel companies...');
      await TravelCompany.deleteMany({});
      console.log('✅ Existing companies deleted.');
    }

    console.log('🌱 Seeding travel companies...');

    // Create all companies
    const createdCompanies = [];
    for (const companyData of sampleCompanies) {
      const company = await TravelCompany.create(companyData);
      createdCompanies.push(company);
      console.log(`✅ Created: ${company.name} (${company.companyID})`);
    }

    console.log('\n📊 Seeding Summary:');
    console.log(`   Total companies created: ${createdCompanies.length}`);
    console.log(`   Total revenue tracked: $${createdCompanies.reduce((sum, c) => sum + c.billingRecord.totalRevenue, 0).toLocaleString()}`);
    console.log(`   Total bookings: ${createdCompanies.reduce((sum, c) => sum + c.billingRecord.totalBookings, 0)}`);
    
    console.log('\n🔐 Login Credentials:');
    console.log('   All companies have password: [company-name]123');
    console.log('   Example: booking.com / booking123');
    
    console.log('\n✨ Travel companies seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding travel companies:', error);
    process.exit(1);
  }
};

// Run the seed function
seedTravelCompanies();
