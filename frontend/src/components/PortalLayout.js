import React from 'react';
import { Box, Container, Breadcrumbs, Typography, Link, Paper } from '@mui/material';
import { NavigateNext, Home } from '@mui/icons-material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import UnifiedNavigation from './UnifiedNavigation';

const PortalLayout = ({ 
  children, 
  title, 
  subtitle, 
  breadcrumbs = [], 
  maxWidth = 'xl',
  showContainer = true 
}) => {
  const location = useLocation();

  const defaultBreadcrumbs = [
    { label: 'Home', href: '/', icon: <Home sx={{ fontSize: 16 }} /> },
    ...breadcrumbs
  ];

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'grey.50' }}>
      {/* Navigation Bar */}
      <UnifiedNavigation />
      
      <Box component="main" sx={{ flexGrow: 1 }}>
        {/* Page Header */}
        {(title || defaultBreadcrumbs.length > 1) && (
          <Paper 
            elevation={0} 
            sx={{ 
              borderRadius: 0, 
              borderBottom: 1, 
              borderColor: 'divider',
              bgcolor: 'white'
            }}
          >
            <Container maxWidth={maxWidth} sx={{ py: 2 }}>
              {/* Breadcrumbs */}
              {defaultBreadcrumbs.length > 1 && (
                <Breadcrumbs 
                  separator={<NavigateNext fontSize="small" />}
                  sx={{ mb: title ? 1 : 0 }}
                >
                  {defaultBreadcrumbs.map((crumb, index) => {
                    const isLast = index === defaultBreadcrumbs.length - 1;
                    
                    if (isLast) {
                      return (
                        <Box key={crumb.label} display="flex" alignItems="center" gap={0.5}>
                          {crumb.icon}
                          <Typography color="text.primary" fontWeight="medium">
                            {crumb.label}
                          </Typography>
                        </Box>
                      );
                    }
                    
                    return (
                      <Link
                        key={crumb.label}
                        component={RouterLink}
                        to={crumb.href}
                        underline="hover"
                        color="inherit"
                        sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                      >
                        {crumb.icon}
                        {crumb.label}
                      </Link>
                    );
                  })}
                </Breadcrumbs>
              )}
              
              {/* Page Title */}
              {title && (
                <Box>
                  <Typography 
                    variant="h4" 
                    component="h1" 
                    fontWeight="bold"
                    color="primary.main"
                  >
                    {title}
                  </Typography>
                  {subtitle && (
                    <Typography 
                      variant="subtitle1" 
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      {subtitle}
                    </Typography>
                  )}
                </Box>
              )}
            </Container>
          </Paper>
        )}

        {/* Page Content */}
        <Box sx={{ py: 3 }}>
          {showContainer ? (
            <Container maxWidth={maxWidth}>
              {children}
            </Container>
          ) : (
            children
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default PortalLayout;