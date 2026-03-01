import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Hotel as HotelIcon,
  Event as EventIcon,
  Receipt as ReceiptIcon,
  Person as PersonIcon
} from '@mui/icons-material';

const drawerWidth = 240;

const CustomerSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/customer' },
    { text: 'Book Room', icon: <HotelIcon />, path: '/customer/book-room' },
    { text: 'My Reservations', icon: <EventIcon />, path: '/customer/reservations' },
    { text: 'Billing History', icon: <ReceiptIcon />, path: '/customer/billing' },
    { text: 'Profile', icon: <PersonIcon />, path: '/customer/profile' }
  ];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
        },
      }}
    >
      <Toolbar />
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton
              selected={location.pathname === item.path}
              onClick={() => navigate(item.path)}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
};

export default CustomerSidebar;