const asyncHandler = require('../utils/asyncHandler');
const { Room } = require('../models');

// Placeholder controller functions for rooms
const getRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find().sort({ roomNumber: 1 });
  console.log('Total rooms in DB:', rooms.length);
  if (rooms.length > 0) {
    console.log('Room statuses:', rooms.map(r => ({ roomNumber: r.roomNumber, status: r.status })));
  }
  res.status(200).json({ success: true, count: rooms.length, data: rooms });
});

const getRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' });
  }
  res.status(200).json({ success: true, data: room });
});

const createRoom = asyncHandler(async (req, res) => {
  console.log('Creating room with data:', JSON.stringify(req.body, null, 2));
  const room = await Room.create(req.body);
  console.log('Room created successfully:', room._id, room.roomNumber);
  res.status(201).json({ success: true, message: 'Room created successfully', data: room });
});

const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' });
  }
  res.status(200).json({ success: true, message: 'Room updated successfully', data: room });
});

const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' });
  }
  await room.deleteOne();
  res.status(200).json({ success: true, message: 'Room deleted successfully' });
});

// Get available rooms (for reservations)
const getAvailableRooms = asyncHandler(async (req, res) => {
  console.log('Fetching available rooms...');
  const { checkIn, checkOut, roomType, guests } = req.query;
  
  // Base query - only get rooms that are not permanently unavailable
  let query = { 
    status: { $nin: ['Maintenance', 'Out of Order'] } 
  };
  
  if (roomType && roomType !== 'All') {
    query.roomType = roomType;
  }
  
  if (guests) {
    query['capacity.maxOccupancy'] = { $gte: parseInt(guests) };
  }
  
  const rooms = await Room.find(query).sort({ roomNumber: 1 });
  console.log('Base query returned:', rooms.length, 'rooms');
  
  // If dates are provided, filter by availability
  if (checkIn && checkOut) {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    // Import Reservation model
    const Reservation = require('../models/Reservation');
    
    // Get all reservations that might conflict with the requested dates
    const allReservations = await Reservation.find({
      room: { $in: rooms.map(r => r._id) },
      status: { $in: ['Pending', 'Confirmed', 'Checked In', 'Reserved'] },
      $or: [
        {
          'dates.checkInDate': { $lte: checkInDate },
          'dates.checkOutDate': { $gt: checkInDate }
        },
        {
          'dates.checkInDate': { $lt: checkOutDate },
          'dates.checkOutDate': { $gte: checkOutDate }
        },
        {
          'dates.checkInDate': { $gte: checkInDate },
          'dates.checkOutDate': { $lte: checkOutDate }
        }
      ]
    });
    
    // Create a set of room IDs that have conflicts
    const bookedRoomIds = new Set(allReservations.map(r => r.room.toString()));
    
    // Filter out rooms that are booked during the requested dates
    const availableRooms = rooms.filter(room => !bookedRoomIds.has(room._id.toString()));
    
    console.log('After date filtering:', availableRooms.length, 'available rooms');
    console.log('Booked room IDs:', Array.from(bookedRoomIds));
    
    // Disable caching for this endpoint
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    return res.status(200).json({ 
      success: true, 
      count: availableRooms.length, 
      data: availableRooms,
      requestedDates: {
        checkIn: checkInDate,
        checkOut: checkOutDate
      }
    });
  }
  
  // If no dates provided, return all rooms (backward compatibility)
  console.log('No dates provided, returning all rooms');
  
  // Disable caching for this endpoint
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  
  res.status(200).json({ success: true, count: rooms.length, data: rooms });
});

// Check room availability for specific date range
const checkRoomAvailability = asyncHandler(async (req, res) => {
  const { checkIn, checkOut } = req.query;
  const roomId = req.params.id;

  if (!checkIn || !checkOut) {
    return res.status(400).json({
      success: false,
      message: 'Check-in and check-out dates are required'
    });
  }

  const room = await Room.findById(roomId);
  if (!room) {
    return res.status(404).json({
      success: false,
      message: 'Room not found'
    });
  }

  // Check if room is in maintenance or out of order
  if (room.status === 'Maintenance' || room.status === 'Out of Order') {
    return res.status(200).json({
      success: true,
      available: false,
      reason: `Room is currently ${room.status.toLowerCase()}`,
      room: {
        roomNumber: room.roomNumber,
        roomType: room.roomType,
        status: room.status
      }
    });
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  // Import Reservation model
  const Reservation = require('../models/Reservation');

  // Find overlapping reservations for this room
  const overlappingReservations = await Reservation.find({
    room: roomId,
    status: { $in: ['Pending', 'Confirmed', 'Checked In', 'Reserved'] },
    $or: [
      {
        'dates.checkInDate': { $lte: checkInDate },
        'dates.checkOutDate': { $gt: checkInDate }
      },
      {
        'dates.checkInDate': { $lt: checkOutDate },
        'dates.checkOutDate': { $gte: checkOutDate }
      },
      {
        'dates.checkInDate': { $gte: checkInDate },
        'dates.checkOutDate': { $lte: checkOutDate }
      }
    ]
  }).select('reservationID dates.checkInDate dates.checkOutDate status');

  const available = overlappingReservations.length === 0;

  res.status(200).json({
    success: true,
    available: available,
    room: {
      roomNumber: room.roomNumber,
      roomType: room.roomType,
      status: room.status,
      dailyRate: room.dailyRate
    },
    requestedDates: {
      checkIn: checkInDate,
      checkOut: checkOutDate
    },
    conflictingReservations: available ? [] : overlappingReservations.map(r => ({
      reservationId: r.reservationID,
      checkIn: r.dates.checkInDate,
      checkOut: r.dates.checkOutDate,
      status: r.status
    }))
  });
});

const assignRoom = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Assign room endpoint' });
});

const checkInRoom = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Check in room endpoint' });
});

const checkOutRoom = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Check out room endpoint' });
});

const markRoomAsClean = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Mark room as clean endpoint' });
});

const updateRoomStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const room = await Room.findById(req.params.id);
  
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found' });
  }

  // Update room status
  room.status = status;
  
  // Add maintenance note if provided
  if (note && note.trim()) {
    room.maintenanceNotes = note;
  }

  // Clear maintenance notes if room is no longer in maintenance
  if (status !== 'maintenance') {
    room.maintenanceNotes = '';
  }

  await room.save();

  res.status(200).json({ 
    success: true, 
    message: 'Room status updated successfully',
    data: room
  });
});

const reportMaintenanceIssue = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Report maintenance issue endpoint' });
});

const resolveMaintenanceIssue = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Resolve maintenance issue endpoint' });
});

const getRoomHistory = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Room history endpoint', data: [] });
});

const getRoomAnalytics = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Room analytics endpoint', data: {} });
});

// Get room status summary
const getRoomStatus = asyncHandler(async (req, res) => {
  const rooms = await Room.find();
  
  console.log('Getting room status. Total rooms:', rooms.length);
  console.log('Room statuses:', rooms.map(r => ({ room: r.roomNumber, status: r.status })));
  
  const statusCounts = {
    available: 0,
    occupied: 0,
    cleaning: 0,
    maintenance: 0,
    outOfOrder: 0,
    reserved: 0,
    total: rooms.length
  };
  
  rooms.forEach(room => {
    switch (room.status) {
      case 'Available':
        statusCounts.available++;
        break;
      case 'Occupied':
        statusCounts.occupied++;
        break;
      case 'Cleaning':
        statusCounts.cleaning++;
        break;
      case 'Maintenance':
        statusCounts.maintenance++;
        break;
      case 'Out of Order':
        statusCounts.outOfOrder++;
        break;
      case 'Reserved':
        statusCounts.reserved++;
        break;
    }
  });
  
  console.log('Status counts:', statusCounts);
  res.status(200).json({ success: true, data: statusCounts });
});

const addRoomImages = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Add room images endpoint' });
});

const removeRoomImage = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Remove room image endpoint' });
});

const updateRoomPricing = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Update room pricing endpoint' });
});

// Utility function to fix room statuses (temporary - for fixing existing data)
const fixRoomStatuses = asyncHandler(async (req, res) => {
  const rooms = await Room.find({});
  console.log('Total rooms found:', rooms.length);
  
  let updated = 0;
  for (const room of rooms) {
    // If status is null, undefined, or lowercase 'available', fix it
    if (!room.status || room.status === 'available' || room.status === 'occupied') {
      room.status = 'Available';
      await room.save();
      updated++;
      console.log(`Updated room ${room.roomNumber} to Available`);
    }
  }
  
  res.status(200).json({ 
    success: true, 
    message: `Fixed ${updated} rooms`, 
    totalRooms: rooms.length,
    updatedRooms: updated
  });
});

module.exports = {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms,
  checkRoomAvailability,
  assignRoom,
  checkInRoom,
  checkOutRoom,
  markRoomAsClean,
  updateRoomStatus,
  reportMaintenanceIssue,
  resolveMaintenanceIssue,
  getRoomHistory,
  getRoomAnalytics,
  getRoomStatus,
  addRoomImages,
  removeRoomImage,
  updateRoomPricing,
  fixRoomStatuses
};