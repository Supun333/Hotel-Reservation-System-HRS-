import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Chip,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Tab,
  Tabs,
  Badge,
  IconButton,
  Tooltip,
  LinearProgress,
  Alert,
  Divider,
  Container
} from '@mui/material';
import {
  Hotel,
  Person,
  Assignment,
  LocalLaundryService,
  Build,
  CheckCircle,
  Warning,
  Notifications,
  Search,
  Add,
  Edit,
  Visibility,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  BarChart
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { LineChart, Line, BarChart as RechartsBarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import PortalLayout from '../PortalLayout';
import RoomManagement from './RoomManagement';
import CheckInOut from './CheckInOut';
import ReservationManagement from './ReservationManagement';
import QuickActions from './QuickActions';
import { useCurrency } from '../../contexts/CurrencyContext';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`clerk-tabpanel-${index}`}
      aria-labelledby={`clerk-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ClerkDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const { currencySymbol } = useCurrency();

  // Single analytics query for ALL dashboard data
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ['dashboardAnalytics'],
    queryFn: () => api.get('/api/analytics/dashboard'),
    staleTime: 30 * 1000, // 30 seconds - refresh more frequently
    refetchOnWindowFocus: true, // Refetch when user returns to tab
    refetchInterval: 60 * 1000 // Refetch every minute
  });

  // Separate queries for tab components (only fetch when needed)
  const { data: todaysCheckins } = useQuery({
    queryKey: ['todaysCheckins'],
    queryFn: () => api.get('/api/reservations/checkins/today'),
    enabled: activeTab === 0, // Only fetch when Check-In/Out tab is active
    staleTime: 30 * 1000
  });

  const { data: todaysCheckouts } = useQuery({
    queryKey: ['todaysCheckouts'],
    queryFn: () => api.get('/api/reservations/checkouts/today'),
    enabled: activeTab === 0, // Only fetch when Check-In/Out tab is active
    staleTime: 30 * 1000
  });

  const { data: roomStatus } = useQuery({
    queryKey: ['roomStatus'],
    queryFn: () => api.get('/api/rooms/status'),
    enabled: activeTab === 1, // Only fetch when Room Management tab is active
    staleTime: 30 * 1000
  });

  const isLoading = analyticsLoading;

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  if (isLoading) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <LinearProgress />
        <Typography variant="h6" sx={{ textAlign: 'center', mt: 2 }}>
          Loading dashboard...
        </Typography>
      </Box>
    );
  }

  // Extract all data from analytics response
  const kpis = analytics?.data?.data?.kpis || {};
  const charts = analytics?.data?.data?.charts || {};
  
  // All stats now come from database via analytics endpoint
  const stats = {
    checkedIn: kpis.todaysCheckIns || 0,
    checkingOut: kpis.todaysCheckOuts || 0,
    pendingCheckIns: kpis.pendingCheckIns || 0,
    expectedCheckOuts: kpis.expectedCheckOuts || 0,
    occupiedRooms: kpis.occupiedRooms || 0,
    availableRooms: kpis.availableRooms || 0,
    dirtyRooms: kpis.dirtyRooms || 0,
    maintenanceRooms: kpis.maintenanceRooms || 0,
    outOfOrderRooms: kpis.outOfOrderRooms || 0
  };
  
  // Chart colors
  const COLORS = ['#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#feca57'];

  return (
    <PortalLayout 
      title="Staff Portal"
      subtitle="Front desk operations and room management"
    >
      <Box sx={{ flexGrow: 1 }}>
        {/* Analytics KPI Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {kpis.occupancyRate || 0}%
                    </Typography>
                    <Typography variant="body2">
                      Occupancy Rate
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {kpis.occupiedRooms || 0} / {kpis.totalRooms || 0} rooms
                    </Typography>
                  </Box>
                  <BarChart sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {currencySymbol}{kpis.averageRoomRate || 0}
                    </Typography>
                    <Typography variant="body2">
                      Avg Room Rate
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      This month
                    </Typography>
                  </Box>
                  <AttachMoney sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      ${(kpis.monthlyRevenue || 0).toLocaleString()}
                    </Typography>
                    <Typography variant="body2">
                      Monthly Revenue
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      ${(kpis.expectedRevenue || 0).toLocaleString()} expected
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {kpis.reservationCount || 0}
                    </Typography>
                    <Typography variant="body2">
                      Total Reservations
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      This month
                    </Typography>
                  </Box>
                  <Assignment sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Quick Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {stats.checkedIn}
                    </Typography>
                    <Typography variant="body2">
                      Today's Check-ins
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {stats.pendingCheckIns} pending
                    </Typography>
                  </Box>
                  <CheckCircle sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #feca57 0%, #ff9ff3 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {stats.checkingOut}
                    </Typography>
                    <Typography variant="body2">
                      Today's Check-outs
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      {stats.expectedCheckOuts} expected
                    </Typography>
                  </Box>
                  <Assignment sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', color: '#333' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {stats.occupiedRooms}
                    </Typography>
                    <Typography variant="body2">
                      Occupied Rooms
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>
                      Real-time from DB
                    </Typography>
                  </Box>
                  <Hotel sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                      {stats.availableRooms}
                    </Typography>
                    <Typography variant="body2">
                      Available Rooms
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.8 }}>
                      Ready to book
                    </Typography>
                  </Box>
                  <CheckCircle sx={{ fontSize: 40, opacity: 0.8 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Alerts and Notifications */}
        {stats.dirtyRooms > 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            <Typography variant="body1">
              <strong>{stats.dirtyRooms}</strong> rooms need housekeeping attention
            </Typography>
          </Alert>
        )}

        {stats.maintenanceRooms > 0 && (
          <Alert severity="error" sx={{ mb: 2 }}>
            <Typography variant="body1">
              <strong>{stats.maintenanceRooms}</strong> rooms are under maintenance
            </Typography>
          </Alert>
        )}

        {/* Analytics Charts */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {/* Revenue Trend Chart */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Revenue Trend (Last 6 Months)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={charts.revenueByMonth || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#667eea" 
                      strokeWidth={2}
                      name="Received"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="expectedRevenue" 
                      stroke="#f093fb" 
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Expected"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Room Type Distribution */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Room Type Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={charts.roomTypeDistribution || []}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ _id, count }) => `${_id}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {(charts.roomTypeDistribution || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Payment Status Breakdown */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Payment Status (This Month)
                </Typography>
                <ResponsiveContainer width="100%" height={250}>
                  <RechartsBarChart data={charts.paymentStatus || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#4facfe" name="Reservations" />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </Grid>

          {/* Monthly Revenue Summary */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Monthly Revenue Summary
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Revenue Collected
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        ${(kpis.monthlyRevenue || 0).toLocaleString()}
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={kpis.expectedRevenue > 0 ? (kpis.monthlyRevenue / kpis.expectedRevenue * 100) : 0} 
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>
                  
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">
                        Expected Revenue
                      </Typography>
                      <Typography variant="body2" fontWeight="bold">
                        ${(kpis.expectedRevenue || 0).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2" color="text.secondary">
                      Collection Rate
                    </Typography>
                    <Typography variant="h6" color="primary" fontWeight="bold">
                      {kpis.expectedRevenue > 0 
                        ? ((kpis.monthlyRevenue / kpis.expectedRevenue * 100).toFixed(1))
                        : 0}%
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
                    <Typography variant="body2" color="text.secondary">
                      Total Reservations
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                      {kpis.reservationCount || 0}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>

      {/* Navigation Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} indicatorColor="primary">
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Assignment />
                Check-In/Out
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Hotel />
                Room Management
              </Box>
            }
          />
          <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Person />
                Reservations
              </Box>
            }
          />
          {/* <Tab
            label={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Search />
                Quick Actions
              </Box>
            }
          /> */}
        </Tabs>
      </Paper>

      {/* Tab Content */}
      <TabPanel value={activeTab} index={0}>
        <CheckInOut 
          checkins={todaysCheckins?.data || []} 
          checkouts={todaysCheckouts?.data || []} 
        />
      </TabPanel>

      <TabPanel value={activeTab} index={1}>
        <RoomManagement rooms={roomStatus?.data} />
      </TabPanel>

      <TabPanel value={activeTab} index={2}>
        <ReservationManagement />
      </TabPanel>

      <TabPanel value={activeTab} index={3}>
        <QuickActions />
      </TabPanel>
    </PortalLayout>
  );
};

export default ClerkDashboard;