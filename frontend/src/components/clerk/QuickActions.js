import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActionArea,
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
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert
} from '@mui/material';
import {
  Search,
  Add,
  Person,
  Hotel,
  LocalLaundryService,
  Build,
  Phone,
  CreditCard,
  Assignment,
  Key,
  ExitToApp,
  Print,
  Refresh
} from '@mui/icons-material';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';

const QuickActions = () => {
  const [guestSearchDialog, setGuestSearchDialog] = useState(false);
  const [walkInDialog, setWalkInDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [walkInData, setWalkInData] = useState({
    name: '',
    phone: '',
    email: '',
    roomType: '',
    nights: 1
  });
  const queryClient = useQueryClient();

  const { data: availableRooms } = useQuery({
    queryKey: ['availableRooms'],
    queryFn: () => api.get('/api/rooms/available')
  });

  const { data: searchResults, refetch: searchGuests } = useQuery({
    queryKey: ['guestSearch', searchQuery],
    queryFn: () => api.get(`/api/customers/search?q=${searchQuery}`),
    enabled: false
  });

  const createWalkInMutation = useMutation(
    (data) => api.post('/api/reservations/walk-in', data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['reservations', 'allRooms']);
        toast.success('Walk-in reservation created successfully!');
        setWalkInDialog(false);
        setWalkInData({ name: '', phone: '', email: '', roomType: '', nights: 1 });
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create walk-in reservation');
      }
    }
  );

  const quickActions = [
    {
      title: 'Guest Search',
      description: 'Find guest information and reservation history',
      icon: <Search sx={{ fontSize: 40 }} />,
      color: 'primary.main',
      action: () => setGuestSearchDialog(true)
    },
    {
      title: 'Walk-in Registration',
      description: 'Register a walk-in guest quickly',
      icon: <Add sx={{ fontSize: 40 }} />,
      color: 'success.main',
      action: () => setWalkInDialog(true)
    },
    {
      title: 'Room Service Request',
      description: 'Log housekeeping or maintenance requests',
      icon: <LocalLaundryService sx={{ fontSize: 40 }} />,
      color: 'warning.main',
      action: () => toast.info('Room service feature coming soon!')
    },
    {
      title: 'Emergency Contacts',
      description: 'Quick access to emergency numbers',
      icon: <Phone sx={{ fontSize: 40 }} />,
      color: 'error.main',
      action: () => toast.info('Emergency contacts feature coming soon!')
    },
    {
      title: 'Print Reports',
      description: 'Quick print daily reports and summaries',
      icon: <Print sx={{ fontSize: 40 }} />,
      color: 'info.main',
      action: () => toast.info('Print reports feature coming soon!')
    },
    {
      title: 'Refresh Data',
      description: 'Refresh all dashboard data',
      icon: <Refresh sx={{ fontSize: 40 }} />,
      color: 'grey.600',
      action: () => {
        queryClient.invalidateQueries();
        toast.success('Data refreshed!');
      }
    }
  ];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      searchGuests();
    }
  };

  const handleWalkInSubmit = () => {
    if (!walkInData.name || !walkInData.phone || !walkInData.roomType) {
      toast.error('Please fill in all required fields');
      return;
    }
    createWalkInMutation.mutate(walkInData);
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Quick Actions
      </Typography>

      <Grid container spacing={3}>
        {quickActions.map((action, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardActionArea onClick={action.action} sx={{ height: '100%', p: 2 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Box sx={{ color: action.color, mb: 2 }}>
                    {action.icon}
                  </Box>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {action.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {action.description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Guest Search Dialog */}
      <Dialog open={guestSearchDialog} onClose={() => setGuestSearchDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Guest Search</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Search by name, phone, or email"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            sx={{ mb: 2 }}
          />
          
          <Button
            variant="contained"
            onClick={handleSearch}
            startIcon={<Search />}
            disabled={!searchQuery.trim()}
            sx={{ mb: 3 }}
          >
            Search
          </Button>

          {searchResults?.data?.length > 0 && (
            <Box>
              <Typography variant="h6" gutterBottom>Search Results</Typography>
              <List>
                {searchResults.data.map((guest) => (
                  <React.Fragment key={guest._id}>
                    <ListItem>
                      <ListItemIcon>
                        <Person />
                      </ListItemIcon>
                      <ListItemText
                        primary={guest.name}
                        secondary={
                          <Box>
                            <Typography variant="body2">{guest.phone} • {guest.email}</Typography>
                            <Typography variant="body2">Loyalty Level: {guest.loyaltyLevel}</Typography>
                            <Typography variant="body2">Total Stays: {guest.totalStays}</Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                    <Divider />
                  </React.Fragment>
                ))}
              </List>
            </Box>
          )}

          {searchResults?.data?.length === 0 && searchQuery && (
            <Alert severity="info">
              No guests found matching your search criteria.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGuestSearchDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Walk-in Registration Dialog */}
      <Dialog open={walkInDialog} onClose={() => setWalkInDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Walk-in Guest Registration</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Guest Name *"
            value={walkInData.name}
            onChange={(e) => setWalkInData({ ...walkInData, name: e.target.value })}
            sx={{ mb: 2, mt: 1 }}
          />
          
          <TextField
            fullWidth
            label="Phone Number *"
            value={walkInData.phone}
            onChange={(e) => setWalkInData({ ...walkInData, phone: e.target.value })}
            sx={{ mb: 2 }}
          />
          
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={walkInData.email}
            onChange={(e) => setWalkInData({ ...walkInData, email: e.target.value })}
            sx={{ mb: 2 }}
          />
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Room Type *</InputLabel>
            <Select
              value={walkInData.roomType}
              onChange={(e) => setWalkInData({ ...walkInData, roomType: e.target.value })}
              label="Room Type *"
            >
              <MenuItem value="Standard">Standard Room</MenuItem>
              <MenuItem value="Deluxe">Deluxe Room</MenuItem>
              <MenuItem value="Suite">Suite</MenuItem>
              <MenuItem value="Presidential">Presidential Suite</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            fullWidth
            type="number"
            label="Number of Nights"
            value={walkInData.nights}
            onChange={(e) => setWalkInData({ ...walkInData, nights: parseInt(e.target.value) })}
            inputProps={{ min: 1 }}
          />

          {availableRooms?.data?.length === 0 && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              No rooms available for the selected type. Please check with housekeeping.
            </Alert>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setWalkInDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleWalkInSubmit}
            variant="contained"
            disabled={createWalkInMutation.isLoading || !walkInData.name || !walkInData.phone || !walkInData.roomType}
          >
            Create Reservation
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QuickActions;