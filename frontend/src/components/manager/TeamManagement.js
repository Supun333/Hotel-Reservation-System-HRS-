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
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Badge,
  Tooltip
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
  CheckCircle
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import StaffRegistrationDialog from './StaffRegistrationDialog';
import { useCurrency } from '../../contexts/CurrencyContext';

const TeamManagement = () => {
  const { currencySymbol } = useCurrency();
  const [selectedMember, setSelectedMember] = useState(null);
  const [addDialog, setAddDialog] = useState(false);
  const [editDialog, setEditDialog] = useState(false);
  const [staffRegistrationDialog, setStaffRegistrationDialog] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);
  const [newMember, setNewMember] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    salary: ''
  });
  const queryClient = useQueryClient();

  const { data: teamData } = useQuery({
    queryKey: ['teamMembers'],
    queryFn: () => api.get('/api/manager/team')
  });

  const { data: performanceData } = useQuery({
    queryKey: ['teamPerformance'],
    queryFn: () => api.get('/api/manager/team/performance')
  });

  const addMemberMutation = useMutation({
    mutationFn: (data) => api.post('/api/manager/team', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['teamMembers']);
      toast.success('Team member added successfully!');
      setAddDialog(false);
      setNewMember({ name: '', email: '', phone: '', role: '', department: '', salary: '' });
    },
    onError: () => {
      toast.error('Failed to add team member');
    }
  });

  // Sample data - replace with actual API data
  const teamMembers = [
    {
      id: 1,
      name: 'Sarah Johnson',
      email: 'sarah.johnson@hotel.com',
      phone: '(555) 123-4567',
      role: 'Front Desk Manager',
      department: 'Front Office',
      status: 'active',
      rating: 4.9,
      totalShifts: 156,
      avatar: '/avatars/sarah.jpg',
      performance: { score: 95, trend: 'up' }
    },
    {
      id: 2,
      name: 'Mike Chen',
      email: 'mike.chen@hotel.com',
      phone: '(555) 234-5678',
      role: 'Concierge',
      department: 'Guest Services',
      status: 'active',
      rating: 4.8,
      totalShifts: 142,
      avatar: '/avatars/mike.jpg',
      performance: { score: 92, trend: 'up' }
    },
    {
      id: 3,
      name: 'Emily Davis',
      email: 'emily.davis@hotel.com',
      phone: '(555) 345-6789',
      role: 'Housekeeping Supervisor',
      department: 'Housekeeping',
      status: 'active',
      rating: 4.7,
      totalShifts: 168,
      avatar: '/avatars/emily.jpg',
      performance: { score: 89, trend: 'stable' }
    },
    {
      id: 4,
      name: 'Carlos Rodriguez',
      email: 'carlos.rodriguez@hotel.com',
      phone: '(555) 456-7890',
      role: 'Maintenance Technician',
      department: 'Maintenance',
      status: 'on-leave',
      rating: 4.6,
      totalShifts: 134,
      avatar: '/avatars/carlos.jpg',
      performance: { score: 87, trend: 'down' }
    }
  ];

  const departments = [
    { name: 'Front Office', count: 8, manager: 'Sarah Johnson' },
    { name: 'Housekeeping', count: 12, manager: 'Emily Davis' },
    { name: 'Maintenance', count: 6, manager: 'Carlos Rodriguez' },
    { name: 'Guest Services', count: 5, manager: 'Mike Chen' },
    { name: 'Security', count: 4, manager: 'James Wilson' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'success';
      case 'on-leave': return 'warning';
      case 'inactive': return 'error';
      default: return 'default';
    }
  };

  const getPerformanceColor = (score) => {
    if (score >= 90) return 'success';
    if (score >= 80) return 'warning';
    return 'error';
  };

  const handleActionClick = (event, member) => {
    setActionMenu(event.currentTarget);
    setSelectedMember(member);
  };

  const handleAddMember = () => {
    if (!newMember.name || !newMember.email || !newMember.role) {
      toast.error('Please fill in all required fields');
      return;
    }
    addMemberMutation.mutate(newMember);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Team Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setStaffRegistrationDialog(true)}
        >
          Register New Staff
        </Button>
      </Box>

      {/* Department Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {departments.map((dept) => (
          <Grid item xs={12} sm={6} md={4} lg={2.4} key={dept.name}>
            <Card>
              <CardContent sx={{ textAlign: 'center' }}>
                <Group color="primary" sx={{ fontSize: 40, mb: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  {dept.count}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {dept.name}
                </Typography>
                <Typography variant="caption" display="block">
                  Manager: {dept.manager}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Team Members Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {teamMembers.map((member) => (
          <Grid item xs={12} sm={6} md={4} key={member.id}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar src={member.avatar} sx={{ width: 60, height: 60 }}>
                      {member.name.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {member.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {member.role}
                      </Typography>
                      <Chip
                        label={member.status}
                        color={getStatusColor(member.status)}
                        size="small"
                        sx={{ mt: 0.5 }}
                      />
                    </Box>
                  </Box>
                  <IconButton
                    size="small"
                    onClick={(e) => handleActionClick(e, member)}
                  >
                    <MoreVert />
                  </IconButton>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Email fontSize="small" /> {member.email}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Phone fontSize="small" /> {member.phone}
                  </Typography>
                  <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <BadgeIcon fontSize="small" /> {member.department}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Star color="warning" fontSize="small" />
                    <Typography variant="body2">{member.rating}</Typography>
                  </Box>
                  <Chip
                    label={`Performance: ${member.performance.score}%`}
                    color={getPerformanceColor(member.performance.score)}
                    size="small"
                  />
                </Box>

                <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                  Total Shifts: {member.totalShifts}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Performance Table */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Team Performance Summary</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Department</TableCell>
                <TableCell align="center">Rating</TableCell>
                <TableCell align="center">Performance</TableCell>
                <TableCell align="center">Shifts</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {teamMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar src={member.avatar} sx={{ width: 32, height: 32 }}>
                        {member.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">{member.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {member.role}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{member.department}</TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
                      <Star color="warning" fontSize="small" />
                      {member.rating}
                    </Box>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={`${member.performance.score}%`}
                      color={getPerformanceColor(member.performance.score)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">{member.totalShifts}</TableCell>
                  <TableCell align="center">
                    <Chip
                      label={member.status}
                      color={getStatusColor(member.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={(e) => handleActionClick(e, member)}>
                      <MoreVert />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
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
        <MenuItem onClick={() => setEditDialog(true)}>
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem>
          <Assignment sx={{ mr: 1 }} /> View Schedule
        </MenuItem>
        <MenuItem>
          <Star sx={{ mr: 1 }} /> Performance Review
        </MenuItem>
        <MenuItem sx={{ color: 'error.main' }}>
          <Delete sx={{ mr: 1 }} /> Remove
        </MenuItem>
      </Menu>

      {/* Add Member Dialog */}
      <Dialog open={addDialog} onClose={() => setAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Team Member</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Full Name *"
            value={newMember.name}
            onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
          />
          <TextField
            fullWidth
            label="Email *"
            type="email"
            value={newMember.email}
            onChange={(e) => setNewMember({ ...newMember, email: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Phone Number"
            value={newMember.phone}
            onChange={(e) => setNewMember({ ...newMember, phone: e.target.value })}
            sx={{ mb: 2 }}
          />
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Role *</InputLabel>
            <Select
              value={newMember.role}
              onChange={(e) => setNewMember({ ...newMember, role: e.target.value })}
              label="Role *"
            >
              <MenuItem value="Front Desk Agent">Front Desk Agent</MenuItem>
              <MenuItem value="Concierge">Concierge</MenuItem>
              <MenuItem value="Housekeeper">Housekeeper</MenuItem>
              <MenuItem value="Maintenance Technician">Maintenance Technician</MenuItem>
              <MenuItem value="Security Guard">Security Guard</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Department *</InputLabel>
            <Select
              value={newMember.department}
              onChange={(e) => setNewMember({ ...newMember, department: e.target.value })}
              label="Department *"
            >
              <MenuItem value="Front Office">Front Office</MenuItem>
              <MenuItem value="Housekeeping">Housekeeping</MenuItem>
              <MenuItem value="Maintenance">Maintenance</MenuItem>
              <MenuItem value="Guest Services">Guest Services</MenuItem>
              <MenuItem value="Security">Security</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Salary"
            type="number"
            value={newMember.salary}
            onChange={(e) => setNewMember({ ...newMember, salary: e.target.value })}
            InputProps={{ startAdornment: currencySymbol }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleAddMember}
            variant="contained"
            disabled={addMemberMutation.isLoading}
          >
            Add Member
          </Button>
        </DialogActions>
      </Dialog>

      {/* Staff Registration Dialog */}
      <StaffRegistrationDialog
        open={staffRegistrationDialog}
        onClose={() => setStaffRegistrationDialog(false)}
        onSuccess={() => {
          queryClient.invalidateQueries('teamMembers');
          queryClient.invalidateQueries('teamPerformance');
        }}
      />
    </Box>
  );
};

export default TeamManagement;