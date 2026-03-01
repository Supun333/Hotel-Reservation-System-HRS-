import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Avatar,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  IconButton,
  Menu,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  Tooltip,
  Alert,
  Tabs,
  Tab,
  InputAdornment,
  CircularProgress,
  FormControlLabel,
  Switch
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  MoreVert,
  Star,
  Phone,
  Email,
  Badge as BadgeIcon,
  Schedule,
  Assignment,
  Person,
  Group,
  Warning,
  CheckCircle,
  Search,
  FilterList,
  Close,
  Visibility,
  Block,
  CheckCircleOutline,
  PersonAdd
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const TeamManagementImproved = () => {
  const [selectedMember, setSelectedMember] = useState(null);
  const [addDialog, setAddDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [activeTab, setActiveTab] = useState(0);
  
  const [formData, setFormData] = useState({
    userType: 'Clerk',
    name: '',
    email: '',
    password: '',
    phone: '',
    employeeDetails: {
      employeeID: '',
      department: '',
      position: '',
      hireDate: new Date().toISOString().split('T')[0],
      salary: ''
    },
    workSchedule: {
      shift: 'Morning',
      workDays: [],
      startTime: '09:00',
      endTime: '17:00'
    }
  });

  const queryClient = useQueryClient();

  // Fetch all staff members
  const { data: staffData, isLoading } = useQuery({
    queryKey: ['staff', searchQuery, filterDepartment, filterStatus],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (filterDepartment) params.append('department', filterDepartment);
      if (filterStatus) params.append('status', filterStatus);
      
      const response = await api.get(`/api/staff?${params.toString()}`);
      return response.data;
    }
  });

  // Fetch department statistics
  const { data: deptStats } = useQuery({
    queryKey: ['departmentStats'],
    queryFn: async () => {
      const response = await api.get('/api/staff/departments/stats');
      return response.data;
    }
  });

  // Create staff mutation
  const createStaffMutation = useMutation({
    mutationFn: (data) => api.post('/api/staff', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      queryClient.invalidateQueries(['departmentStats']);
      toast.success('Staff member added successfully!');
      setAddDialog(false);
      resetForm();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add staff member');
    }
  });

  // Update staff mutation
  const updateStaffMutation = useMutation({
    mutationFn: ({ id, data }) => api.put(`/api/staff/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      toast.success('Staff member updated successfully!');
      setEditDialog(false);
      setSelectedMember(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update staff member');
    }
  });

  // Delete staff mutation
  const deleteStaffMutation = useMutation({
    mutationFn: ({ id, userType }) => api.delete(`/api/staff/${id}?userType=${userType}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      queryClient.invalidateQueries(['departmentStats']);
      toast.success('Staff member deleted successfully!');
      setDeleteDialog(false);
      setSelectedMember(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete staff member');
    }
  });

  // Update status mutation
  const updateStatusMutation = useMutation({
    mutationFn: ({ id, userType, status, reason }) => 
      api.patch(`/api/staff/${id}/status`, { userType, status, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries(['staff']);
      toast.success('Staff status updated successfully!');
      setActionMenu(null);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update status');
    }
  });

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

  // Position options based on Manager model enum
  const managerPositions = [
    'General Manager',
    'Operations Manager',
    'Finance Manager',
    'HR Manager',
    'Marketing Manager',
    'Assistant Manager',
    'Administrator'
  ];

  // Position options for Clerks (more flexible)
  const clerkPositions = [
    'Front Desk Agent',
    'Receptionist',
    'Concierge',
    'Reservations Agent',
    'Guest Service Agent',
    'Night Auditor',
    'Housekeeper',
    'Housekeeping Supervisor',
    'Maintenance Technician',
    'Security Officer',
    'Waiter/Waitress',
    'Chef',
    'Bartender',
    'Accountant',
    'HR Assistant',
    'Sales Representative'
  ];

  // Get positions based on userType
  const getPositionOptions = () => {
    return formData.userType === 'Manager' ? managerPositions : clerkPositions;
  };

  const shifts = ['Morning', 'Evening', 'Night', 'Rotating'];
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const resetForm = () => {
    setFormData({
      userType: 'Clerk',
      name: '',
      email: '',
      password: '',
      phone: '',
      employeeDetails: {
        employeeID: '',
        department: '',
        position: '',
        hireDate: new Date().toISOString().split('T')[0],
        salary: ''
      },
      workSchedule: {
        shift: 'Morning',
        workDays: [],
        startTime: '09:00',
        endTime: '17:00'
      }
    });
  };

  const handleFormChange = (field, value) => {
    // Special handling for userType change - reset position
    if (field === 'userType') {
      setFormData(prev => ({
        ...prev,
        userType: value,
        employeeDetails: {
          ...prev.employeeDetails,
          position: '' // Reset position when userType changes
        }
      }));
      return;
    }

    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleAddStaff = () => {
    if (!formData.name || !formData.email || !formData.password || 
        !formData.employeeDetails.employeeID || !formData.employeeDetails.department) {
      toast.error('Please fill in all required fields');
      return;
    }
    createStaffMutation.mutate(formData);
  };

  const handleUpdateStaff = () => {
    if (!selectedMember) return;
    
    const updateData = { ...formData, userType: selectedMember.userType };
    delete updateData.password; // Don't update password here
    
    updateStaffMutation.mutate({
      id: selectedMember._id,
      data: updateData
    });
  };

  const handleEditClick = (member) => {
    setSelectedMember(member);
    setFormData({
      userType: member.userType || 'Clerk',
      name: member.name || '',
      email: member.email || '',
      phone: member.phone || '',
      employeeDetails: {
        employeeID: member.employeeDetails?.employeeID || '',
        department: member.employeeDetails?.department || '',
        position: member.employeeDetails?.position || '',
        hireDate: member.employeeDetails?.hireDate?.split('T')[0] || new Date().toISOString().split('T')[0],
        salary: member.employeeDetails?.salary || ''
      },
      workSchedule: {
        shift: member.workSchedule?.shift || 'Morning',
        workDays: member.workSchedule?.workDays || [],
        startTime: member.workSchedule?.startTime || '09:00',
        endTime: member.workSchedule?.endTime || '17:00'
      }
    });
    setEditDialog(true);
    setActionMenu(null);
  };

  const handleDeleteClick = (member) => {
    setSelectedMember(member);
    setDeleteDialog(true);
    setActionMenu(null);
  };

  const handleViewClick = (member) => {
    setSelectedMember(member);
    setViewDialog(true);
    setActionMenu(null);
  };

  const handleStatusChange = (member, status) => {
    updateStatusMutation.mutate({
      id: member._id,
      userType: member.userType || 'Clerk',
      status,
      reason: `Status changed to ${status} by manager`
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'on leave': return 'warning';
      case 'terminated': return 'error';
      case 'suspended': return 'error';
      default: return 'default';
    }
  };

  const staffMembers = staffData?.data || [];
  const departments_stats = deptStats?.data || [];

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Team Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<PersonAdd />}
          onClick={() => setAddDialog(true)}
        >
          Add New Staff Member
        </Button>
      </Box>

      {/* Department Overview */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {departments_stats.map((dept) => (
          <Grid item xs={12} sm={6} md={4} lg={2.4} key={dept.department}>
            <Card>
              <CardContent sx={{ textAlign: 'center', py: 2 }}>
                <Group color="primary" sx={{ fontSize: 35, mb: 1 }} />
                <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 0.5 }}>
                  {dept.totalStaff}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                  {dept.department}
                </Typography>
                <Typography variant="caption" display="block" sx={{ fontSize: '0.7rem' }}>
                  {dept.manager}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Filters and Search */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by name, email, or employee ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
                endAdornment: searchQuery && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={() => setSearchQuery('')}>
                      <Close fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                )
              }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Department</InputLabel>
              <Select
                value={filterDepartment}
                label="Department"
                onChange={(e) => setFilterDepartment(e.target.value)}
              >
                <MenuItem value="">All Departments</MenuItem>
                {departments.map(dept => (
                  <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="On Leave">On Leave</MenuItem>
                <MenuItem value="Suspended">Suspended</MenuItem>
                <MenuItem value="Terminated">Terminated</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => {
                setSearchQuery('');
                setFilterDepartment('');
                setFilterStatus('');
              }}
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Staff Table */}
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ backgroundColor: 'primary.main' }}>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Employee</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Role/Position</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Department</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Employee ID</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Contact</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : staffMembers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center">
                    <Typography color="text.secondary">No staff members found</Typography>
                  </TableCell>
                </TableRow>
              ) : (
                staffMembers.map((member) => (
                  <TableRow key={member._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {member.name?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {member.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {member.email}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {member.employeeDetails?.position || member.userType}
                      </Typography>
                      <Chip 
                        label={member.userType || 'Clerk'} 
                        size="small" 
                        color={member.userType === 'Manager' ? 'secondary' : 'default'}
                        sx={{ mt: 0.5 }}
                      />
                    </TableCell>
                    <TableCell>{member.employeeDetails?.department || 'N/A'}</TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {member.employeeDetails?.employeeID || 'N/A'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
                          <Phone fontSize="small" color="action" />
                          <Typography variant="caption">{member.phone || 'N/A'}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <Email fontSize="small" color="action" />
                          <Typography variant="caption">{member.email}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={member.employmentStatus?.status || 'Active'}
                        color={getStatusColor(member.employmentStatus?.status || 'Active')}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          setActionMenu(e.currentTarget);
                          setSelectedMember(member);
                        }}
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Action Menu */}
      <Menu
        anchorEl={actionMenu}
        open={Boolean(actionMenu)}
        onClose={() => setActionMenu(null)}
      >
        <MenuItem onClick={() => handleViewClick(selectedMember)}>
          <Visibility fontSize="small" sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem onClick={() => handleEditClick(selectedMember)}>
          <Edit fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedMember, 'Active')}>
          <CheckCircleOutline fontSize="small" sx={{ mr: 1 }} /> Mark Active
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedMember, 'On Leave')}>
          <Schedule fontSize="small" sx={{ mr: 1 }} /> On Leave
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange(selectedMember, 'Suspended')}>
          <Block fontSize="small" sx={{ mr: 1 }} /> Suspend
        </MenuItem>
        <MenuItem onClick={() => handleDeleteClick(selectedMember)} sx={{ color: 'error.main' }}>
          <Delete fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Add Staff Dialog */}
      <Dialog open={addDialog} onClose={() => setAddDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Staff Member</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>User Type</InputLabel>
                  <Select
                    value={formData.userType}
                    label="User Type"
                    onChange={(e) => handleFormChange('userType', e.target.value)}
                  >
                    <MenuItem value="Clerk">Clerk</MenuItem>
                    <MenuItem value="Manager">Manager</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="email"
                  label="Email"
                  value={formData.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="password"
                  label="Password"
                  value={formData.password}
                  onChange={(e) => handleFormChange('password', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Phone Number"
                  value={formData.phone}
                  onChange={(e) => handleFormChange('phone', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Employee ID"
                  value={formData.employeeDetails.employeeID}
                  onChange={(e) => handleFormChange('employeeDetails.employeeID', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={formData.employeeDetails.department}
                    label="Department"
                    onChange={(e) => handleFormChange('employeeDetails.department', e.target.value)}
                  >
                    {departments.map(dept => (
                      <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Position</InputLabel>
                  <Select
                    value={formData.employeeDetails.position}
                    label="Position"
                    onChange={(e) => handleFormChange('employeeDetails.position', e.target.value)}
                  >
                    {getPositionOptions().map(position => (
                      <MenuItem key={position} value={position}>{position}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Hire Date"
                  value={formData.employeeDetails.hireDate}
                  onChange={(e) => handleFormChange('employeeDetails.hireDate', e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Salary"
                  value={formData.employeeDetails.salary}
                  onChange={(e) => handleFormChange('employeeDetails.salary', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Shift</InputLabel>
                  <Select
                    value={formData.workSchedule.shift}
                    label="Shift"
                    onChange={(e) => handleFormChange('workSchedule.shift', e.target.value)}
                  >
                    {shifts.map(shift => (
                      <MenuItem key={shift} value={shift}>{shift}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleAddStaff}
            disabled={createStaffMutation.isLoading}
          >
            {createStaffMutation.isLoading ? <CircularProgress size={24} /> : 'Add Staff'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Staff Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Staff Member</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Full Name"
                  value={formData.name}
                  onChange={(e) => handleFormChange('name', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="email"
                  label="Email"
                  value={formData.email}
                  onChange={(e) => handleFormChange('email', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  label="Phone Number"
                  value={formData.phone}
                  onChange={(e) => handleFormChange('phone', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={formData.employeeDetails.department}
                    label="Department"
                    onChange={(e) => handleFormChange('employeeDetails.department', e.target.value)}
                  >
                    {departments.map(dept => (
                      <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Position</InputLabel>
                  <Select
                    value={formData.employeeDetails.position}
                    label="Position"
                    onChange={(e) => handleFormChange('employeeDetails.position', e.target.value)}
                  >
                    {getPositionOptions().map(position => (
                      <MenuItem key={position} value={position}>{position}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Salary"
                  value={formData.employeeDetails.salary}
                  onChange={(e) => handleFormChange('employeeDetails.salary', e.target.value)}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Shift</InputLabel>
                  <Select
                    value={formData.workSchedule.shift}
                    label="Shift"
                    onChange={(e) => handleFormChange('workSchedule.shift', e.target.value)}
                  >
                    {shifts.map(shift => (
                      <MenuItem key={shift} value={shift}>{shift}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleUpdateStaff}
            disabled={updateStaffMutation.isLoading}
          >
            {updateStaffMutation.isLoading ? <CircularProgress size={24} /> : 'Update'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Details Dialog */}
      <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Staff Member Details</DialogTitle>
        <DialogContent>
          {selectedMember && (
            <Box sx={{ mt: 2 }}>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Avatar sx={{ width: 80, height: 80, mx: 'auto', mb: 2, bgcolor: 'primary.main' }}>
                  {selectedMember.name?.charAt(0)}
                </Avatar>
                <Typography variant="h6">{selectedMember.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedMember.employeeDetails?.position || selectedMember.userType}
                </Typography>
                <Chip
                  label={selectedMember.employmentStatus?.status || 'Active'}
                  color={getStatusColor(selectedMember.employmentStatus?.status || 'Active')}
                  size="small"
                  sx={{ mt: 1 }}
                />
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Email</Typography>
                  <Typography variant="body2">{selectedMember.email}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Phone</Typography>
                  <Typography variant="body2">{selectedMember.phone || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Employee ID</Typography>
                  <Typography variant="body2">{selectedMember.employeeDetails?.employeeID || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Department</Typography>
                  <Typography variant="body2">{selectedMember.employeeDetails?.department || 'N/A'}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Hire Date</Typography>
                  <Typography variant="body2">
                    {selectedMember.employeeDetails?.hireDate 
                      ? new Date(selectedMember.employeeDetails.hireDate).toLocaleDateString() 
                      : 'N/A'}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Shift</Typography>
                  <Typography variant="body2">{selectedMember.workSchedule?.shift || 'N/A'}</Typography>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            This action cannot be undone!
          </Alert>
          <Typography>
            Are you sure you want to delete <strong>{selectedMember?.name}</strong>?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            color="error" 
            onClick={() => {
              deleteStaffMutation.mutate({
                id: selectedMember._id,
                userType: selectedMember.userType || 'Clerk'
              });
            }}
            disabled={deleteStaffMutation.isLoading}
          >
            {deleteStaffMutation.isLoading ? <CircularProgress size={24} /> : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TeamManagementImproved;
