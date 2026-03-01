import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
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
  IconButton,
  Tooltip,
  LinearProgress,
  Fab,
  Checkbox,
  FormControlLabel,
  FormGroup
} from '@mui/material';
import {
  Hotel,
  Edit,
  Visibility,
  CleaningServices,
  Build,
  CheckCircle,
  Error,
  Warning,
  Add,
  Delete
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { useCurrency } from '../../contexts/CurrencyContext';

const RoomManagement = () => {
  const { currencySymbol } = useCurrency();
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [statusDialog, setStatusDialog] = useState(false);
  const [addRoomDialog, setAddRoomDialog] = useState(false);
  const [editRoomDialog, setEditRoomDialog] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [roomForm, setRoomForm] = useState({
    roomNumber: '',
    roomType: 'Standard',
    floor: 1,
    dailyRate: '',
    capacity: {
      maxOccupancy: 2,
      bedCount: 1
    },
    amenities: [],
    status: 'Available'
  });
  const queryClient = useQueryClient();

  // Fetch rooms data
  const { data: rooms, isLoading, error, refetch } = useQuery({
    queryKey: ['rooms'],
    queryFn: async () => {
      const response = await api.get('/api/rooms');
      console.log('Rooms API Response:', response.data);
      return response.data;
    },
    staleTime: 0,
    cacheTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
    onError: (error) => {
      console.error('Error fetching rooms:', error);
      toast.error('Failed to load rooms data');
    }
  });

  // Update room status mutation
  const updateRoomStatusMutation = useMutation({
    mutationFn: ({ roomId, status }) => 
      api.put(`/api/rooms/${roomId}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(['rooms']);
      toast.success('Room status updated successfully');
      setStatusDialog(false);
      setSelectedRoom(null);
    },
    onError: (error) => {
      console.error('Error updating room status:', error);
      toast.error('Failed to update room status');
    }
  });

  // Add room mutation
  const addRoomMutation = useMutation({
    mutationFn: (roomData) => api.post('/api/rooms', roomData),
    onSuccess: async () => {
      await queryClient.invalidateQueries(['rooms']);
      await refetch();
      toast.success('Room added successfully');
      setAddRoomDialog(false);
      resetRoomForm();
    },
    onError: (error) => {
      console.error('Error adding room:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Failed to add room';
      toast.error(errorMessage);
    }
  });

  // Update room mutation
  const updateRoomMutation = useMutation({
    mutationFn: ({ roomId, roomData }) => 
      api.put(`/api/rooms/${roomId}`, roomData),
    onSuccess: () => {
      queryClient.invalidateQueries(['rooms']);
      toast.success('Room updated successfully');
      setEditRoomDialog(false);
      setSelectedRoom(null);
      resetRoomForm();
    },
    onError: (error) => {
      console.error('Error updating room:', error);
      toast.error('Failed to update room');
    }
  });

  // Delete room mutation
  const deleteRoomMutation = useMutation({
    mutationFn: (roomId) => api.delete(`/api/rooms/${roomId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['rooms']);
      toast.success('Room deleted successfully');
      setDeleteDialog(false);
      setSelectedRoom(null);
    },
    onError: (error) => {
      console.error('Error deleting room:', error);
      toast.error('Failed to delete room');
    }
  });

  const resetRoomForm = () => {
    setRoomForm({
      roomNumber: '',
      roomType: 'Standard',
      floor: 1,
      dailyRate: '',
      capacity: {
        maxOccupancy: 2,
        bedCount: 1
      },
      amenities: [],
      status: 'Available'
    });
  };

  const handleStatusChange = () => {
    if (selectedRoom && newStatus) {
      updateRoomStatusMutation.mutate({
        roomId: selectedRoom._id,
        status: newStatus
      });
    }
  };

  const handleAddRoom = () => {
    if (roomForm.roomNumber && roomForm.dailyRate) {
      addRoomMutation.mutate(roomForm);
    }
  };

  const handleEditRoom = () => {
    if (selectedRoom && roomForm.roomNumber && roomForm.dailyRate) {
      updateRoomMutation.mutate({
        roomId: selectedRoom._id,
        roomData: roomForm
      });
    }
  };

  const handleDeleteRoom = () => {
    if (selectedRoom) {
      deleteRoomMutation.mutate(selectedRoom._id);
    }
  };

  const openEditDialog = (room) => {
    setSelectedRoom(room);
    setRoomForm({
      roomNumber: room.roomNumber,
      roomType: room.roomType || 'Standard',
      floor: room.floor || 1,
      dailyRate: room.dailyRate || '',
      capacity: {
        maxOccupancy: room.capacity?.maxOccupancy || 2,
        bedCount: room.capacity?.bedCount || 1
      },
      amenities: room.amenities || [],
      status: room.status || 'Available'
    });
    setEditRoomDialog(true);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'available': return 'success';
      case 'occupied': return 'error';
      case 'maintenance': return 'warning';
      case 'cleaning': return 'info';
      case 'out of order': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'available': return <CheckCircle />;
      case 'occupied': return <Hotel />;
      case 'maintenance': return <Build />;
      case 'cleaning': return <CleaningServices />;
      case 'out of order': return <Error />;
      default: return <Warning />;
    }
  };

  if (isLoading) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
          Room Management
        </Typography>
        <LinearProgress />
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center' }}>
          Loading rooms...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
          Room Management
        </Typography>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Error sx={{ fontSize: 60, color: 'error.main', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            Error Loading Rooms
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {error.message || 'Failed to load rooms data. Please try again.'}
          </Typography>
        </Paper>
      </Box>
    );
  }

  // Ensure rooms.data is an array
  const roomsData = Array.isArray(rooms?.data) 
    ? rooms.data 
    : Array.isArray(rooms) 
      ? rooms 
      : [];

  console.log('Rooms Data:', roomsData);
  console.log('Total Rooms:', roomsData.length);

  // Group rooms by floor
  const roomsByFloor = roomsData.reduce((acc, room) => {
    const roomNum = parseInt(room.roomNumber) || 0;
    const floor = Math.floor(roomNum / 100);
    if (!acc[floor]) acc[floor] = [];
    acc[floor].push(room);
    return acc;
  }, {});

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Room Management ({roomsData.length} rooms)
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="outlined"
            onClick={() => refetch()}
          >
            Refresh
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddRoomDialog(true)}
          >
            Add New Room
          </Button>
        </Box>
      </Box>

      {roomsData.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Hotel sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No Rooms Available
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            No rooms have been added to the system yet. Click "Add New Room" to get started.
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setAddRoomDialog(true)}
            size="large"
          >
            Add Your First Room
          </Button>
        </Paper>
      ) : (
        Object.keys(roomsByFloor).sort().map(floor => (
          <Paper key={floor} sx={{ mb: 3, p: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ mb: 2, color: 'primary.main' }}>
              Floor {floor}
            </Typography>
            
            <Grid container spacing={2}>
              {roomsByFloor[floor]
                .sort((a, b) => parseInt(a.roomNumber) - parseInt(b.roomNumber))
                .map(room => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={room._id}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                            Room {room.roomNumber}
                          </Typography>
                          <Chip
                            icon={getStatusIcon(room.status)}
                            label={room.status || 'Unknown'}
                            color={getStatusColor(room.status)}
                            size="small"
                          />
                        </Box>
                        
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Type: {room.roomType || 'Standard'}
                        </Typography>
                        
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Rate: ${room.dailyRate || 0}/night
                        </Typography>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                          <Tooltip title="View Details">
                            <IconButton size="small" color="primary">
                              <Visibility />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Edit Room">
                            <IconButton 
                              size="small" 
                              color="secondary"
                              onClick={() => openEditDialog(room)}
                            >
                              <Edit />
                            </IconButton>
                          </Tooltip>
                          
                          <Tooltip title="Update Status">
                            <IconButton 
                              size="small" 
                              color="info"
                              onClick={() => {
                                setSelectedRoom(room);
                                setNewStatus(room.status || 'Available');
                                setStatusDialog(true);
                              }}
                            >
                              <Build />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete Room">
                            <IconButton 
                              size="small" 
                              color="error"
                              onClick={() => {
                                setSelectedRoom(room);
                                setDeleteDialog(true);
                              }}
                            >
                              <Delete />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
            </Grid>
          </Paper>
        ))
      )}

      {/* Status Update Dialog */}
      <Dialog open={statusDialog} onClose={() => setStatusDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Update Room Status - Room {selectedRoom?.roomNumber}
        </DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={newStatus}
              label="Status"
              onChange={(e) => setNewStatus(e.target.value)}
            >
              <MenuItem value="Available">Available</MenuItem>
              <MenuItem value="Occupied">Occupied</MenuItem>
              <MenuItem value="Cleaning">Cleaning</MenuItem>
              <MenuItem value="Maintenance">Maintenance</MenuItem>
              <MenuItem value="Out of Order">Out of Order</MenuItem>
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatusDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleStatusChange}
            variant="contained"
            disabled={updateRoomStatusMutation.isLoading}
          >
            {updateRoomStatusMutation.isLoading ? 'Updating...' : 'Update Status'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add Room Dialog */}
      <Dialog open={addRoomDialog} onClose={() => setAddRoomDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Room</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Room Number"
                value={roomForm.roomNumber}
                onChange={(e) => setRoomForm({...roomForm, roomNumber: e.target.value})}
                required
                helperText="e.g., 101, 205, 308"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Floor"
                type="number"
                value={roomForm.floor}
                onChange={(e) => setRoomForm({...roomForm, floor: parseInt(e.target.value) || 1})}
                required
                inputProps={{ min: 1, max: 50 }}
                helperText="Floor number (1-50)"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Room Type</InputLabel>
                <Select
                  value={roomForm.roomType}
                  label="Room Type"
                  onChange={(e) => setRoomForm({...roomForm, roomType: e.target.value})}
                >
                  <MenuItem value="Standard">Standard</MenuItem>
                  <MenuItem value="Deluxe">Deluxe</MenuItem>
                  <MenuItem value="Suite">Suite</MenuItem>
                  <MenuItem value="Presidential Suite">Presidential Suite</MenuItem>
                  <MenuItem value="Family Room">Family Room</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Daily Rate"
                type="number"
                value={roomForm.dailyRate}
                onChange={(e) => setRoomForm({...roomForm, dailyRate: e.target.value})}
                required
                InputProps={{ startAdornment: currencySymbol }}
                helperText="Price per night"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Max Occupancy"
                type="number"
                value={roomForm.capacity.maxOccupancy}
                onChange={(e) => setRoomForm({
                  ...roomForm, 
                  capacity: {
                    ...roomForm.capacity,
                    maxOccupancy: parseInt(e.target.value) || 1
                  }
                })}
                inputProps={{ min: 1, max: 20 }}
                helperText="Maximum number of guests"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Bed Count"
                type="number"
                value={roomForm.capacity.bedCount}
                onChange={(e) => setRoomForm({
                  ...roomForm, 
                  capacity: {
                    ...roomForm.capacity,
                    bedCount: parseInt(e.target.value) || 1
                  }
                })}
                inputProps={{ min: 1, max: 10 }}
                helperText="Number of beds"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={roomForm.status}
                  label="Status"
                  onChange={(e) => setRoomForm({...roomForm, status: e.target.value})}
                >
                  <MenuItem value="Available">Available</MenuItem>
                  <MenuItem value="Maintenance">Maintenance</MenuItem>
                  <MenuItem value="Out of Order">Out of Order</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddRoomDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleAddRoom}
            variant="contained"
            disabled={addRoomMutation.isLoading || !roomForm.roomNumber || !roomForm.dailyRate || !roomForm.floor}
          >
            {addRoomMutation.isLoading ? 'Adding...' : 'Add Room'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Room Dialog */}
      <Dialog open={editRoomDialog} onClose={() => setEditRoomDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Room - {selectedRoom?.roomNumber}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Room Number"
                value={roomForm.roomNumber}
                onChange={(e) => setRoomForm({...roomForm, roomNumber: e.target.value})}
                required
                helperText="e.g., 101, 205, 308"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Floor"
                type="number"
                value={roomForm.floor}
                onChange={(e) => setRoomForm({...roomForm, floor: parseInt(e.target.value) || 1})}
                required
                inputProps={{ min: 1, max: 50 }}
                helperText="Floor number (1-50)"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Room Type</InputLabel>
                <Select
                  value={roomForm.roomType}
                  label="Room Type"
                  onChange={(e) => setRoomForm({...roomForm, roomType: e.target.value})}
                >
                  <MenuItem value="Standard">Standard</MenuItem>
                  <MenuItem value="Deluxe">Deluxe</MenuItem>
                  <MenuItem value="Suite">Suite</MenuItem>
                  <MenuItem value="Presidential Suite">Presidential Suite</MenuItem>
                  <MenuItem value="Family Room">Family Room</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Daily Rate"
                type="number"
                value={roomForm.dailyRate}
                onChange={(e) => setRoomForm({...roomForm, dailyRate: e.target.value})}
                required
                InputProps={{ startAdornment: currencySymbol }}
                helperText="Price per night"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Max Occupancy"
                type="number"
                value={roomForm.capacity.maxOccupancy}
                onChange={(e) => setRoomForm({
                  ...roomForm, 
                  capacity: {
                    ...roomForm.capacity,
                    maxOccupancy: parseInt(e.target.value) || 1
                  }
                })}
                inputProps={{ min: 1, max: 20 }}
                helperText="Maximum number of guests"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Bed Count"
                type="number"
                value={roomForm.capacity.bedCount}
                onChange={(e) => setRoomForm({
                  ...roomForm, 
                  capacity: {
                    ...roomForm.capacity,
                    bedCount: parseInt(e.target.value) || 1
                  }
                })}
                inputProps={{ min: 1, max: 10 }}
                helperText="Number of beds"
              />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={roomForm.status}
                  label="Status"
                  onChange={(e) => setRoomForm({...roomForm, status: e.target.value})}
                >
                  <MenuItem value="Available">Available</MenuItem>
                  <MenuItem value="Occupied">Occupied</MenuItem>
                  <MenuItem value="Cleaning">Cleaning</MenuItem>
                  <MenuItem value="Maintenance">Maintenance</MenuItem>
                  <MenuItem value="Out of Order">Out of Order</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditRoomDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleEditRoom}
            variant="contained"
            disabled={updateRoomMutation.isLoading || !roomForm.roomNumber || !roomForm.dailyRate || !roomForm.floor}
          >
            {updateRoomMutation.isLoading ? 'Updating...' : 'Update Room'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog} onClose={() => setDeleteDialog(false)}>
        <DialogTitle>Delete Room</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete Room {selectedRoom?.roomNumber}? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleDeleteRoom}
            color="error"
            variant="contained"
            disabled={deleteRoomMutation.isLoading}
          >
            {deleteRoomMutation.isLoading ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RoomManagement;