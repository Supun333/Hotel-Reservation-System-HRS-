import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Tab,
  Tabs,
  Button,
  Chip,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  useTheme,
  useMediaQuery,
  Container,
  IconButton,
  Fade,
  Grow
} from '@mui/material';
import {
  TrendingUp,
  Hotel,
  People,
  AttachMoney,
  Assessment,
  Group,
  Settings,
  Notifications,
  Dashboard,
  BarChart,
  PieChart,
  ShowChart,
  ArrowUpward,
  ArrowDownward,
  TrendingFlat
} from '@mui/icons-material';
import PortalLayout from '../PortalLayout';
import AuthStatus from '../AuthStatus';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { useQuery } from '@tanstack/react-query';
import api from '../../utils/api';
import AnalyticsDashboard from './AnalyticsDashboard';
import TeamManagementImproved from './TeamManagementImproved';
import FinancialOverview from './FinancialOverview';
import BillManagement from './BillManagement';
import ReportsCenter from './ReportsCenter';
import RoomManagement from '../clerk/RoomManagement';
import ReservationManagement from '../clerk/ReservationManagement';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`manager-tabpanel-${index}`}
      aria-labelledby={`manager-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ManagerDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [financialSubTab, setFinancialSubTab] = useState(0);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  const { data: dashboardData, isLoading, error } = useQuery({
    queryKey: ['managerDashboard'],
    queryFn: () => api.get('/api/manager/dashboard'),
    refetchInterval: 60000, // Refresh every minute
  });

  const { data: revenueData } = useQuery({
    queryKey: ['revenueAnalytics'],
    queryFn: () => api.get('/api/manager/revenue')
  });

  const { data: occupancyData } = useQuery({
    queryKey: ['occupancyAnalytics'],
    queryFn: () => api.get('/api/manager/occupancy')
  });

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (isLoading) {
    return (
      <Container maxWidth="xl">
        <Box
          sx={{
            width: '100%',
            mt: { xs: 2, md: 4 },
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            minHeight: '50vh',
            justifyContent: 'center'
          }}
        >
          <LinearProgress
            sx={{
              width: '100%',
              maxWidth: 400,
              mb: 3,
              height: 6,
              borderRadius: 3
            }}
          />
          <Typography
            variant={isMobile ? "h6" : "h5"}
            sx={{
              textAlign: 'center',
              color: 'text.secondary',
              fontWeight: 500
            }}
          >
            Loading management dashboard...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="xl">
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="error" gutterBottom>
            Error loading dashboard data
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {error.response?.data?.message || 'Failed to load dashboard data'}
          </Typography>
        </Box>
      </Container>
    );
  }

  // Extract real data from API responses
  const kpiData = dashboardData?.data?.summary || {
    totalRevenue: 0,
    revenueGrowth: 0,
    revenueIsPositive: true,
    occupancyRate: 0,
    occupancyTrend: 0,
    occupancyIsPositive: true,
    averageRoomRate: 0,
    rateTrend: 0,
    rateIsPositive: false,
    totalGuests: 0,
    guestTrend: 0,
    guestIsPositive: true,
    staffCount: 0,
    pendingTasks: 0,
    maintenanceIssues: 0
  };

  // Process revenue chart data
  const revenueChartData = revenueData?.data?.chartData || [
    { month: 'Jan', revenue: 0, occupancy: 0 },
    { month: 'Feb', revenue: 0, occupancy: 0 },
    { month: 'Mar', revenue: 0, occupancy: 0 },
    { month: 'Apr', revenue: 0, occupancy: 0 },
    { month: 'May', revenue: 0, occupancy: 0 },
    { month: 'Jun', revenue: 0, occupancy: 0 }
  ];

  // Process room type data
  const roomTypeData = occupancyData?.data?.roomTypeDistribution?.map(room => ({
    name: room.name,
    value: room.value,
    color: getRoomTypeColor(room.name),
    count: room.count || 0,
    occupancyRate: room.occupancyRate || 0
  })) || [
      { name: 'Standard', value: 45, color: '#667eea', count: 120 },
      { name: 'Deluxe', value: 30, color: '#764ba2', count: 80 },
      { name: 'Suite', value: 20, color: '#f093fb', count: 53 },
      { name: 'Presidential', value: 5, color: '#43e97b', count: 13 }
    ];

  // Helper function to get room type colors
  function getRoomTypeColor(roomType) {
    const colors = {
      'Standard': '#667eea',
      'Deluxe': '#764ba2',
      'Suite': '#f093fb',
      'Presidential': '#43e97b',
      'Single': '#4facfe',
      'Double': '#43e97b',
      'Family': '#f093fb'
    };
    return colors[roomType] || '#667eea';
  }

  // Utility function to render trend indicator
  const renderTrendIndicator = (value, isPositive) => {
    const color = isPositive ? 'success.main' : 'error.main';
    const Icon = isPositive ? ArrowUpward : ArrowDownward;

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Icon sx={{ fontSize: 14, color }} />
        <Typography variant="caption" sx={{ color, fontWeight: 600 }}>
          {Math.abs(value)}%
        </Typography>
      </Box>
    );
  };

  return (
    <PortalLayout
      title="Management Portal"
      subtitle="Complete system oversight and administration"
      showContainer={false}
    >
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        <Box sx={{ flexGrow: 1 }}>
          {/* Header with Executive Summary */}
          <Grow in={true} timeout={800}>
            <Box sx={{ mb: { xs: 2, md: 4 } }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
                <Typography
                  variant={isMobile ? "h4" : "h3"}
                  gutterBottom
                  sx={{
                    color: 'primary.main',
                    fontWeight: 'bold',
                    mb: { xs: 1, md: 2 },
                    textAlign: { xs: 'center', md: 'left' }
                  }}
                >
                  Management Dashboard
                </Typography>

                {/* Authentication Status for debugging and verification */}
                <Box sx={{ minWidth: { xs: '100%', md: 'auto' } }}>
                  <AuthStatus />
                </Box>
              </Box>

              {/* Key Performance Indicators */}

              {/* Quick Charts Overview */}
              <Grid container spacing={{ xs: 2, md: 3 }} sx={{ mb: { xs: 2, md: 4 } }}>
                <Grid item xs={12} lg={8}>
                  <Fade in={true} timeout={1800}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: { xs: 2, md: 3 },
                        borderRadius: 3,
                        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 12px 48px rgba(0,0,0,0.1)'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <ShowChart sx={{ mr: 1, color: 'primary.main' }} />
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Revenue & Occupancy Trend
                        </Typography>
                      </Box>
                      <ResponsiveContainer width="100%" height={isMobile ? 200 : 250}>
                        <LineChart data={revenueChartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                          <XAxis
                            dataKey="month"
                            stroke="#64748b"
                            fontSize={12}
                            tickLine={false}
                          />
                          <YAxis
                            yAxisId="left"
                            stroke="#64748b"
                            fontSize={12}
                            tickLine={false}
                          />
                          <YAxis
                            yAxisId="right"
                            orientation="right"
                            stroke="#64748b"
                            fontSize={12}
                            tickLine={false}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: '#ffffff',
                              border: 'none',
                              borderRadius: '12px',
                              boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                            }}
                          />
                          <Line
                            yAxisId="left"
                            type="monotone"
                            dataKey="revenue"
                            stroke="#667eea"
                            strokeWidth={3}
                            dot={{ fill: '#667eea', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, stroke: '#667eea', strokeWidth: 2 }}
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="occupancy"
                            stroke="#43e97b"
                            strokeWidth={3}
                            dot={{ fill: '#43e97b', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, stroke: '#43e97b', strokeWidth: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </Paper>
                  </Fade>
                </Grid>

                <Grid item xs={12} lg={4}>
                  <Fade in={true} timeout={2000}>
                    <Paper
                      elevation={3}
                      sx={{
                        p: { xs: 2, md: 3 },
                        borderRadius: 3,
                        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                        height: { lg: '100%' },
                        display: 'flex',
                        flexDirection: 'column',
                        transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                        '&:hover': {
                          transform: 'translateY(-2px)',
                          boxShadow: '0 12px 48px rgba(0,0,0,0.1)'
                        }
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <PieChart sx={{ mr: 1, color: 'primary.main' }} />
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                          Room Distribution
                        </Typography>
                      </Box>
                      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <ResponsiveContainer width="100%" height={isMobile ? 180 : 200}>
                          <RechartsPieChart>
                            <Pie
                              data={roomTypeData}
                              cx="50%"
                              cy="50%"
                              outerRadius={isMobile ? 50 : 60}
                              dataKey="value"
                            >
                              {roomTypeData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                backgroundColor: '#ffffff',
                                border: 'none',
                                borderRadius: '12px',
                                boxShadow: '0 8px 32px rgba(0,0,0,0.1)'
                              }}
                            />
                          </RechartsPieChart>
                        </ResponsiveContainer>

                        {/* Room type legend */}
                        <Box sx={{ mt: 2 }}>
                          <Grid container spacing={1}>
                            {roomTypeData.map((room, index) => (
                              <Grid item xs={6} key={index}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                  <Box
                                    sx={{
                                      width: 12,
                                      height: 12,
                                      borderRadius: '50%',
                                      bgcolor: room.color
                                    }}
                                  />
                                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                    {room.name}
                                  </Typography>
                                </Box>
                              </Grid>
                            ))}
                          </Grid>
                        </Box>
                      </Box>
                    </Paper>
                  </Fade>
                </Grid>
              </Grid>
            </Box>
          </Grow>

          {/* Navigation Tabs */}
          <Paper
            elevation={2}
            sx={{
              mb: { xs: 2, md: 3 },
              borderRadius: 3,
              overflow: 'hidden',
              background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)'
            }}
          >
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              indicatorColor="primary"
              variant={isMobile ? "scrollable" : "standard"}
              scrollButtons={isMobile ? "auto" : false}
              allowScrollButtonsMobile
              sx={{
                '& .MuiTab-root': {
                  minHeight: { xs: 56, md: 64 },
                  fontSize: { xs: '0.875rem', md: '1rem' },
                  fontWeight: 600,
                  textTransform: 'none',
                  transition: 'all 0.2s ease-in-out',
                  '&:hover': {
                    backgroundColor: 'rgba(102, 126, 234, 0.04)',
                    transform: 'translateY(-1px)'
                  }
                }
              }}
            >
              <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Dashboard sx={{ fontSize: { xs: 18, md: 20 } }} />
                    {!isMobile && "Analytics"}
                    {isMobile && "Analytics"}
                  </Box>
                }
              />
              <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Hotel sx={{ fontSize: { xs: 18, md: 20 } }} />
                    {!isMobile && "Room Management"}
                    {isMobile && "Rooms"}
                  </Box>
                }
              />
              <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <People sx={{ fontSize: { xs: 18, md: 20 } }} />
                    {!isMobile && "Reservations"}
                    {isMobile && "Reservations"}
                  </Box>
                }
              />
              {/* <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <AttachMoney sx={{ fontSize: { xs: 18, md: 20 } }} />
                    {!isMobile && "Financial"}
                    {isMobile && "Financial"}
                  </Box>
                }
              /> */}
              <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Group sx={{ fontSize: { xs: 18, md: 20 } }} />
                    {!isMobile && "Team Management"}
                    {isMobile && "Team"}
                  </Box>
                }
              />
              <Tab
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Assessment sx={{ fontSize: { xs: 18, md: 20 } }} />
                    {!isMobile && "Reports"}
                    {isMobile && "Reports"}
                  </Box>
                }
              />
            </Tabs>
          </Paper>

          {/* Tab Content */}
          <Box sx={{ mt: { xs: 2, md: 3 } }}>
            <TabPanel value={activeTab} index={0}>
              <AnalyticsDashboard />
            </TabPanel>

            <TabPanel value={activeTab} index={1}>
              <RoomManagement />
            </TabPanel>

            <TabPanel value={activeTab} index={2}>
              <ReservationManagement />
            </TabPanel>

            <TabPanel value={activeTab} index={3}>
              <TeamManagementImproved />
            </TabPanel>

            <TabPanel value={activeTab} index={4}>
              <ReportsCenter />
            </TabPanel>
          </Box>
        </Box>
      </Container>
    </PortalLayout>
  );
};

export default ManagerDashboard;