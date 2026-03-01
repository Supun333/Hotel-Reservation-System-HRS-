const Clerk = require('../models/Clerk');
const Manager = require('../models/Manager');
const bcrypt = require('bcryptjs');

// Get all staff members (Clerks and Managers)
exports.getAllStaff = async (req, res) => {
  try {
    const { department, status, search, page = 1, limit = 50 } = req.query;
    
    const filter = {};
    if (department) filter['employeeDetails.department'] = department;
    if (status) filter['employmentStatus.status'] = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'employeeDetails.employeeID': { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    // Get clerks
    const clerks = await Clerk.find(filter)
      .select('-password')
      .populate('employeeDetails.supervisor', 'name email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Get managers
    const managers = await Manager.find(filter)
      .select('-password')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    // Combine and format staff data
    const clerkData = clerks.map(clerk => ({
      ...clerk.toObject(),
      role: 'Clerk',
      userType: 'Clerk'
    }));

    const managerData = managers.map(manager => ({
      ...manager.toObject(),
      role: 'Manager',
      userType: 'Manager'
    }));

    const allStaff = [...clerkData, ...managerData];

    // Get total counts
    const totalClerks = await Clerk.countDocuments(filter);
    const totalManagers = await Manager.countDocuments(filter);
    const total = totalClerks + totalManagers;

    res.status(200).json({
      success: true,
      count: allStaff.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: allStaff
    });
  } catch (error) {
    console.error('Error getting staff:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving staff members',
      error: error.message
    });
  }
};

// Get staff member by ID
exports.getStaffById = async (req, res) => {
  try {
    const { id } = req.params;
    const { userType } = req.query;

    let staff;
    if (userType === 'Manager') {
      staff = await Manager.findById(id).select('-password');
    } else {
      staff = await Clerk.findById(id)
        .select('-password')
        .populate('employeeDetails.supervisor', 'name email');
    }

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        ...staff.toObject(),
        role: userType || 'Clerk',
        userType: userType || 'Clerk'
      }
    });
  } catch (error) {
    console.error('Error getting staff member:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving staff member',
      error: error.message
    });
  }
};

// Create new staff member
exports.createStaff = async (req, res) => {
  try {
    const { userType, ...staffData } = req.body;

    // Validate required fields
    if (!userType || !['Clerk', 'Manager'].includes(userType)) {
      return res.status(400).json({
        success: false,
        message: 'Valid userType (Clerk or Manager) is required'
      });
    }

    // Don't hash password here - let the model's pre-save hook handle it
    // Both Manager and Clerk models have pre-save hooks for password hashing

    let newStaff;
    if (userType === 'Manager') {
      newStaff = await Manager.create(staffData);
    } else {
      newStaff = await Clerk.create(staffData);
    }

    // Remove password from response
    const staffResponse = newStaff.toObject();
    delete staffResponse.password;

    res.status(201).json({
      success: true,
      message: `${userType} created successfully`,
      data: {
        ...staffResponse,
        role: userType,
        userType
      }
    });
  } catch (error) {
    console.error('Error creating staff:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email or Employee ID already exists'
      });
    }

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error creating staff member',
      error: error.message
    });
  }
};

// Update staff member
exports.updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { userType, ...updateData } = req.body;

    // Remove password from direct updates (should use separate endpoint)
    delete updateData.password;

    let staff;
    if (userType === 'Manager') {
      staff = await Manager.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');
    } else {
      staff = await Clerk.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).select('-password')
      .populate('employeeDetails.supervisor', 'name email');
    }

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Staff member updated successfully',
      data: {
        ...staff.toObject(),
        role: userType || 'Clerk',
        userType: userType || 'Clerk'
      }
    });
  } catch (error) {
    console.error('Error updating staff:', error);

    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      });
    }

    res.status(500).json({
      success: false,
      message: 'Error updating staff member',
      error: error.message
    });
  }
};

// Delete staff member
exports.deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { userType } = req.query;

    let staff;
    if (userType === 'Manager') {
      staff = await Manager.findByIdAndDelete(id);
    } else {
      staff = await Clerk.findByIdAndDelete(id);
    }

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Staff member deleted successfully',
      data: staff
    });
  } catch (error) {
    console.error('Error deleting staff:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting staff member',
      error: error.message
    });
  }
};

// Update staff status
exports.updateStaffStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { userType, status, reason } = req.body;

    if (!status || !['Active', 'On Leave', 'Terminated', 'Suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required'
      });
    }

    const updateData = {
      'employmentStatus.status': status,
      'employmentStatus.lastStatusChange': new Date()
    };

    if (reason) {
      updateData['employmentStatus.terminationReason'] = reason;
    }

    let staff;
    if (userType === 'Manager') {
      staff = await Manager.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');
    } else {
      staff = await Clerk.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      ).select('-password');
    }

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Staff status updated successfully',
      data: {
        ...staff.toObject(),
        role: userType || 'Clerk',
        userType: userType || 'Clerk'
      }
    });
  } catch (error) {
    console.error('Error updating staff status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating staff status',
      error: error.message
    });
  }
};

// Get department statistics
exports.getDepartmentStats = async (req, res) => {
  try {
    const departments = [
      'Front Desk',
      'Reservations',
      'Guest Services',
      'Concierge',
      'Administration',
      'Housekeeping',
      'Maintenance',
      'Security',
      'Food & Beverage',
      'Finance'
    ];

    const stats = await Promise.all(
      departments.map(async (dept) => {
        const clerkCount = await Clerk.countDocuments({
          'employeeDetails.department': dept,
          'employmentStatus.status': 'Active'
        });
        
        const managerCount = await Manager.countDocuments({
          'employeeDetails.department': dept,
          'employmentStatus.status': 'Active'
        });

        // Get department manager
        const deptManager = await Manager.findOne({
          'employeeDetails.department': dept,
          'employmentStatus.status': 'Active'
        }).select('name email');

        return {
          department: dept,
          totalStaff: clerkCount + managerCount,
          clerks: clerkCount,
          managers: managerCount,
          manager: deptManager ? deptManager.name : 'N/A'
        };
      })
    );

    res.status(200).json({
      success: true,
      data: stats.filter(s => s.totalStaff > 0)
    });
  } catch (error) {
    console.error('Error getting department stats:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving department statistics',
      error: error.message
    });
  }
};

// Get staff performance metrics
exports.getStaffPerformance = async (req, res) => {
  try {
    const { id } = req.params;
    const { userType } = req.query;

    let staff;
    if (userType === 'Manager') {
      staff = await Manager.findById(id).select('performanceMetrics name email');
    } else {
      staff = await Clerk.findById(id).select('performanceMetrics name email');
    }

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        name: staff.name,
        email: staff.email,
        performance: staff.performanceMetrics || {}
      }
    });
  } catch (error) {
    console.error('Error getting staff performance:', error);
    res.status(500).json({
      success: false,
      message: 'Error retrieving staff performance',
      error: error.message
    });
  }
};
