import { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Box,
  Container,
  Menu,
  MenuItem,
  Avatar,
  Divider,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Hotel,
  Close,
  Person,
  Logout,
  CalendarMonth,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useHotel } from '../contexts/HotelContext';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const { hotelName, brandName, hotelLogo } = useHotel();

  const menuItems = [
    { label: 'Home', path: '/' },
    { label: 'Rooms', path: '/rooms' },
    ...(isAuthenticated ? [{ label: 'My Bookings', path: '/my-bookings' }] : []),
  ];

  const handleMenuClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleProfileMenuClose();
    logout();
    // Small delay to ensure state is cleared before navigation
    setTimeout(() => {
      navigate('/login');
    }, 100);
  };

  const isActivePath = (path) => location.pathname === path;

  return (
    <AppBar
      position="fixed"
      sx={{
        bgcolor: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(10px)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
        borderBottom: '1px solid rgba(0,0,0,0.05)',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar sx={{ justifyContent: 'space-between', py: 1 }}>
          {/* Logo */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              cursor: 'pointer',
            }}
            onClick={() => navigate('/')}
          >
            {hotelLogo ? (
              <Box
                component="img"
                src={hotelLogo}
                alt={brandName}
                sx={{
                  height: { xs: 36, md: 44 },
                  width: 'auto',
                  objectFit: 'contain',
                }}
              />
            ) : (
              <Hotel sx={{ fontSize: { xs: 32, md: 40 }, color: 'primary.main' }} />
            )}
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: 'primary.main',
                fontFamily: 'serif',
                fontSize: { xs: '1.1rem', md: '1.5rem' },
                letterSpacing: '0.5px',
              }}
            >
              {brandName || hotelName}
            </Typography>
          </Box>

          {/* Desktop Menu */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5 }}>
            {menuItems.map((item) => (
              <Button
                key={item.label}
                onClick={() => handleMenuClick(item.path)}
                sx={{
                  color: isActivePath(item.path) ? 'primary.main' : 'text.primary',
                  fontWeight: isActivePath(item.path) ? 600 : 500,
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  transition: 'all 0.3s',
                  bgcolor: isActivePath(item.path) ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                  '&:hover': {
                    color: 'primary.main',
                    bgcolor: 'rgba(25, 118, 210, 0.08)',
                  },
                }}
              >
                {item.label}
              </Button>
            ))}
          </Box>

          {/* Right Side - Auth Buttons or User Menu */}
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
            {!isAuthenticated ? (
              <>
                <Button
                  variant="outlined"
                  onClick={() => navigate('/login')}
                  sx={{
                    display: { xs: 'none', sm: 'flex' },
                    borderRadius: 2,
                    px: 3,
                    fontWeight: 600,
                    borderWidth: 2,
                    '&:hover': {
                      borderWidth: 2,
                    },
                  }}
                >
                  Login
                </Button>
                <Button
                  variant="contained"
                  onClick={() => navigate('/signup')}
                  sx={{
                    display: { xs: 'none', sm: 'flex' },
                    borderRadius: 2,
                    px: 3,
                    fontWeight: 600,
                    boxShadow: 2,
                    '&:hover': {
                      boxShadow: 4,
                    },
                  }}
                >
                  Sign Up
                </Button>
              </>
            ) : (
              <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1 }}>
                <IconButton
                  onClick={handleProfileMenuOpen}
                  sx={{
                    bgcolor: 'rgba(25, 118, 210, 0.08)',
                    '&:hover': {
                      bgcolor: 'rgba(25, 118, 210, 0.15)',
                    },
                  }}
                >
                  <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main' }}>
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </Avatar>
                </IconButton>
              </Box>
            )}

            {/* Mobile Menu Icon */}
            <IconButton
              onClick={() => setMobileMenuOpen(true)}
              sx={{
                display: { xs: 'flex', md: 'none' },
                color: 'primary.main',
                bgcolor: 'rgba(25, 118, 210, 0.08)',
                '&:hover': {
                  bgcolor: 'rgba(25, 118, 210, 0.15)',
                },
              }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </Container>

      {/* User Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileMenuClose}
        PaperProps={{
          sx: {
            mt: 1.5,
            minWidth: 200,
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {user?.name || 'User'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.email || ''}
          </Typography>
        </Box>
        <Divider />
        <MenuItem
          onClick={() => {
            handleProfileMenuClose();
            navigate('/profile');
          }}
        >
          <Person sx={{ mr: 1 }} fontSize="small" />
          Profile
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleProfileMenuClose();
            navigate('/my-bookings');
          }}
        >
          <CalendarMonth sx={{ mr: 1 }} fontSize="small" />
          My Bookings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <Logout sx={{ mr: 1 }} fontSize="small" />
          Logout
        </MenuItem>
      </Menu>

      {/* Mobile Drawer */}
      <Drawer
        anchor="right"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        PaperProps={{
          sx: { width: 280 },
        }}
      >
        <Box sx={{ pt: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              {brandName || hotelName}
            </Typography>
            <IconButton onClick={() => setMobileMenuOpen(false)}>
              <Close />
            </IconButton>
          </Box>
          <Divider />
          
          {isAuthenticated && (
            <>
              <Box sx={{ px: 2, py: 2, bgcolor: 'rgba(25, 118, 210, 0.05)' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Avatar sx={{ bgcolor: 'primary.main' }}>
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {user?.name || 'User'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {user?.email || ''}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Divider />
            </>
          )}

          <List sx={{ flexGrow: 1 }}>
            {menuItems.map((item) => (
              <ListItem
                button
                key={item.label}
                onClick={() => handleMenuClick(item.path)}
                sx={{
                  py: 1.5,
                  bgcolor: isActivePath(item.path) ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                  '&:hover': {
                    bgcolor: 'rgba(25, 118, 210, 0.08)',
                  },
                }}
              >
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontWeight: isActivePath(item.path) ? 600 : 500,
                    color: isActivePath(item.path) ? 'primary.main' : 'text.primary',
                  }}
                />
              </ListItem>
            ))}
          </List>

          <Divider />
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {!isAuthenticated ? (
              <>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => {
                    navigate('/login');
                    setMobileMenuOpen(false);
                  }}
                  sx={{ py: 1.5, borderRadius: 2, fontWeight: 600 }}
                >
                  Login
                </Button>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => {
                    navigate('/signup');
                    setMobileMenuOpen(false);
                  }}
                  sx={{ py: 1.5, borderRadius: 2, fontWeight: 600 }}
                >
                  Sign Up
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outlined"
                  fullWidth
                  onClick={() => {
                    navigate('/profile');
                    setMobileMenuOpen(false);
                  }}
                  sx={{ py: 1.5, borderRadius: 2, fontWeight: 600 }}
                >
                  Profile
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  fullWidth
                  onClick={() => {
                    handleLogout();
                    setMobileMenuOpen(false);
                  }}
                  sx={{ py: 1.5, borderRadius: 2, fontWeight: 600 }}
                >
                  Logout
                </Button>
              </>
            )}
          </Box>
        </Box>
      </Drawer>
    </AppBar>
  );
};

export default Navbar;
