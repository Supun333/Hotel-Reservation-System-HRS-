import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Menu,
  MenuItem,
  IconButton,
  Avatar,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText,
  Badge,
  useTheme,
  useMediaQuery
} from '@mui/material';
import {
  Person,
  Business,
  Work,
  AdminPanelSettings,
  ExitToApp,
  Settings,
  Dashboard,
  Menu as MenuIcon,
  SwapHoriz,
  Home
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { 
  getAccessiblePortals, 
  getPortalBreadcrumb, 
  getUserCapabilities,
  PORTAL_CONFIG 
} from '../utils/roleManager';

const UnifiedNavigation = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  const [userMenuAnchor, setUserMenuAnchor] = useState(null);
  const [portalMenuAnchor, setPortalMenuAnchor] = useState(null);

  const currentPortal = getPortalBreadcrumb(location.pathname);
  const accessiblePortals = user ? getAccessiblePortals(user.userType) : [];
  const userCapabilities = user ? getUserCapabilities(user.userType) : {};

  const handleUserMenuOpen = (event) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleUserMenuClose = () => {
    setUserMenuAnchor(null);
  };

  const handlePortalMenuOpen = (event) => {
    setPortalMenuAnchor(event.currentTarget);
  };

  const handlePortalMenuClose = () => {
    setPortalMenuAnchor(null);
  };

  const handlePortalSwitch = (portal) => {
    navigate(portal.route);
    handlePortalMenuClose();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    handleUserMenuClose();
  };

  const getPortalIcon = (iconName) => {
    const icons = {
      Person: <Person />,
      Business: <Business />,
      Work: <Work />,
      AdminPanelSettings: <AdminPanelSettings />
    };
    return icons[iconName] || <Dashboard />;
  };

  return (
    <AppBar position="sticky" elevation={2}>
      <Toolbar>
        {/* Logo/Brand */}
        <Box display="flex" alignItems="center" mr={2}>
          <Typography 
            variant="h6" 
            component={Link} 
            to="/"
            sx={{ 
              textDecoration: 'none', 
              color: 'inherit',
              fontWeight: 'bold'
            }}
          >
            HMS
          </Typography>
        </Box>

        {/* Current Portal Indicator */}
        {isAuthenticated && currentPortal && (
          <Box display="flex" alignItems="center" mr={2}>
            <Chip
              icon={getPortalIcon(PORTAL_CONFIG[Object.keys(PORTAL_CONFIG).find(key => 
                PORTAL_CONFIG[key].route === currentPortal.route
              )]?.icon)}
              label={currentPortal.name}
              color="secondary"
              variant="outlined"
              sx={{ 
                color: 'white', 
                borderColor: 'white',
                '& .MuiChip-icon': { color: 'white' }
              }}
            />
          </Box>
        )}

        {/* Portal Switcher for Managers/Multi-access users */}
        {isAuthenticated && userCapabilities.canSwitchPortals && accessiblePortals.length > 1 && (
          <Box mr={2}>
            <Button
              color="inherit"
              startIcon={<SwapHoriz />}
              onClick={handlePortalMenuOpen}
              sx={{ 
                display: { xs: 'none', md: 'flex' },
                textTransform: 'none'
              }}
            >
              Switch Portal
            </Button>
            <IconButton
              color="inherit"
              onClick={handlePortalMenuOpen}
              sx={{ display: { xs: 'flex', md: 'none' } }}
            >
              <MenuIcon />
            </IconButton>
          </Box>
        )}

        <Box sx={{ flexGrow: 1 }} />

        {/* Navigation Actions */}
        <Box display="flex" alignItems="center" gap={1}>
          {!isAuthenticated ? (
            // Show login/register when not authenticated
            <>
              <Button 
                color="inherit" 
                component={Link} 
                to="/login"
                sx={{ textTransform: 'none' }}
              >
                Login
              </Button>
              <Button 
                color="inherit" 
                component={Link} 
                to="/register"
                variant="outlined"
                sx={{ 
                  textTransform: 'none',
                  borderColor: 'white',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255,255,255,0.1)'
                  }
                }}
              >
                Register
              </Button>
            </>
          ) : (
            // Show user menu when authenticated
            <>
              <Box display="flex" alignItems="center" gap={1}>
                {user.isManager && (
                  <Badge badgeContent="ADMIN" color="error">
                    <Chip
                      icon={<AdminPanelSettings />}
                      label="Manager"
                      size="small"
                      color="warning"
                      sx={{ color: 'white' }}
                    />
                  </Badge>
                )}
                
                <Button
                  color="inherit"
                  onClick={handleUserMenuOpen}
                  startIcon={
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </Avatar>
                  }
                  sx={{ 
                    textTransform: 'none',
                    display: { xs: 'none', sm: 'flex' }
                  }}
                >
                  {user.name}
                </Button>
                
                <IconButton
                  color="inherit"
                  onClick={handleUserMenuOpen}
                  sx={{ display: { xs: 'flex', sm: 'none' } }}
                >
                  <Avatar sx={{ width: 32, height: 32, bgcolor: 'secondary.main' }}>
                    {user.name?.charAt(0)?.toUpperCase() || 'U'}
                  </Avatar>
                </IconButton>
              </Box>
            </>
          )}
        </Box>

        {/* Portal Switcher Menu */}
        <Menu
          anchorEl={portalMenuAnchor}
          open={Boolean(portalMenuAnchor)}
          onClose={handlePortalMenuClose}
          PaperProps={{
            sx: { minWidth: 250 }
          }}
        >
          <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 'bold' }}>
            Available Portals
          </Typography>
          <Divider />
          {accessiblePortals.map((portal) => (
            <MenuItem
              key={portal.portal}
              onClick={() => handlePortalSwitch(portal)}
              selected={location.pathname.startsWith(portal.route)}
            >
              <ListItemIcon>
                {getPortalIcon(portal.icon)}
              </ListItemIcon>
              <ListItemText
                primary={portal.name}
                secondary={portal.description}
              />
            </MenuItem>
          ))}
        </Menu>

        {/* User Menu */}
        <Menu
          anchorEl={userMenuAnchor}
          open={Boolean(userMenuAnchor)}
          onClose={handleUserMenuClose}
          PaperProps={{
            sx: { minWidth: 200 }
          }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="subtitle1" fontWeight="bold">
              {user?.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.email}
            </Typography>
            <Chip
              label={user?.userType?.toUpperCase()}
              size="small"
              color="primary"
              sx={{ mt: 1 }}
            />
          </Box>
          <Divider />
          
          <MenuItem component={Link} to="/" onClick={handleUserMenuClose}>
            <ListItemIcon>
              <Home />
            </ListItemIcon>
            <ListItemText primary="Home" />
          </MenuItem>
          
          {userCapabilities.canManageSettings && (
            <MenuItem onClick={handleUserMenuClose}>
              <ListItemIcon>
                <Settings />
              </ListItemIcon>
              <ListItemText primary="Settings" />
            </MenuItem>
          )}
          
          <Divider />
          <MenuItem onClick={handleLogout}>
            <ListItemIcon>
              <ExitToApp />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default UnifiedNavigation;