// Export all models for easy importing
module.exports = {
  Customer: require('./Customer'),
  TravelCompany: require('./TravelCompany'),
  Clerk: require('./Clerk'),
  Manager: require('./Manager'),
  Room: require('./Room'),
  ResidentialSuite: require('./ResidentialSuite'),
  Reservation: require('./Reservation'),
  Billing: require('./Billing'),
  Report: require('./Report'),
  Hotel: require('./Hotel')
};

// This allows importing like:
// const { Customer, Reservation, Room } = require('./models');
// or
// const models = require('./models');
// const Customer = models.Customer;