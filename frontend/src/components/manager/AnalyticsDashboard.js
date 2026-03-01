import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  ButtonGroup,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Hotel,
  People,
  AttachMoney,
  Event,
  Star
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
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
import { useCurrency } from '../../contexts/CurrencyContext';

const AnalyticsDashboard = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [chartType, setChartType] = useState('revenue');
  const [period, setPeriod] = useState('monthly');
  const { format: formatCurrency, currencySymbol } = useCurrency();
  const currentYear = new Date().getFullYear();

  // Fetch manager dashboard data
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['managerDashboard'],
    queryFn: () => api.get('/api/manager/dashboard')
  });

  // Fetch revenue analytics
  const { data: revenueAnalytics, isLoading: revenueLoading } = useQuery({
    queryKey: ['revenueAnalytics', period, currentYear],
    queryFn: () => api.get('/api/manager/revenue', { params: { period, year: currentYear } })
  });

  // Fetch occupancy analytics
  const { data: occupancyAnalytics, isLoading: occupancyLoading } = useQuery({
    queryKey: ['occupancyAnalytics'],
    queryFn: () => api.get('/api/manager/occupancy')
  });

  // Fetch team performance data
  const { data: teamData, isLoading: teamLoading } = useQuery({
    queryKey: ['teamPerformance'],
    queryFn: () => api.get('/api/manager/team/performance')
  });

  const isLoading = dashboardLoading || revenueLoading || occupancyLoading || teamLoading;

  // Extract real data from API responses with fallbacks
  const revenueData = revenueAnalytics?.data?.chartData || [];

  const roomPerformanceData = occupancyAnalytics?.data?.roomTypeData || [];

  const customerSegmentData = occupancyAnalytics?.data?.sourceDistribution?.map((item, index) => ({
    name: item._id || 'Direct',
    value: item.count,
    color: ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#a4de6c'][index % 5]
  })) || [];

  const topPerformers = (Array.isArray(teamData?.data) ? teamData.data.slice(0, 4) : []).map(member => ({
    name: member.name,
    role: member.department || 'Staff',
    rating: parseFloat(member.customerRating) || 4.5,
    revenue: member.reservationsHandled * 150 // Estimate
  }));

  const kpiMetrics = {
    revpar: dashboardData?.data?.revenue?.total / (dashboardData?.data?.occupancy?.total || 1) || 0,
    revparChange: dashboardData?.data?.revenue?.growth || 0,
    adr: dashboardData?.data?.averageRoomRate || 0,
    adrChange: 5.1,
    guestSatisfaction: 4.6,
    satisfactionChange: 0.2,
    repeatGuests: 32,
    repeatChange: 12
  };

  return (
    <>
      <Box>
        <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
          Analytics Dashboard
        </Typography>

        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
            <Typography variant="h6" color="text.secondary">Loading analytics...</Typography>
          </Box>
        ) : (
          <>
            {/* Controls */}
            <Box sx={{ mb: 3, display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>Period</InputLabel>
                <Select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  label="Period"
                >
                  <MenuItem value="daily">Daily</MenuItem>
                  <MenuItem value="weekly">Weekly</MenuItem>
                  <MenuItem value="monthly">Monthly</MenuItem>
                </Select>
              </FormControl>

              <ButtonGroup size="small">
                <Button
                  variant={chartType === 'revenue' ? 'contained' : 'outlined'}
                  onClick={() => setChartType('revenue')}
                >
                  Revenue
                </Button>
                <Button
                  variant={chartType === 'occupancy' ? 'contained' : 'outlined'}
                  onClick={() => setChartType('occupancy')}
                >
                  Occupancy
                </Button>
                <Button
                  variant={chartType === 'transactions' ? 'contained' : 'outlined'}
                  onClick={() => setChartType('transactions')}
                >
                  Transactions
                </Button>
              </ButtonGroup>
            </Box>

            {/* Key Performance Indicators */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                          {formatCurrency(kpiMetrics.revpar)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          RevPAR
                        </Typography>
                        <Chip
                          icon={<TrendingUp />}
                          label={`+${kpiMetrics.revparChange.toFixed(1)}%`}
                          color="success"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </Box>
                      <AttachMoney color="primary" sx={{ fontSize: 40 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                          {formatCurrency(kpiMetrics.adr)}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Average Daily Rate
                        </Typography>
                        <Chip
                          icon={<TrendingUp />}
                          label={`+${kpiMetrics.adrChange.toFixed(1)}%`}
                          color="success"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </Box>
                      <Hotel color="primary" sx={{ fontSize: 40 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                          {kpiMetrics.guestSatisfaction}/5
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Guest Satisfaction
                        </Typography>
                        <Chip
                          icon={<TrendingUp />}
                          label={`+${kpiMetrics.satisfactionChange}`}
                          color="success"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </Box>
                      <Star color="warning" sx={{ fontSize: 40 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                          {kpiMetrics.repeatGuests}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Repeat Guests
                        </Typography>
                        <Chip
                          icon={<TrendingUp />}
                          label={`+${kpiMetrics.repeatChange}%`}
                          color="success"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      </Box>
                      <People color="primary" sx={{ fontSize: 40 }} />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Charts Section */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} md={8}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>
                    {chartType.charAt(0).toUpperCase() + chartType.slice(1)} Trend
                  </Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    {revenueData.length > 0 ? (
                      <AreaChart data={revenueData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey={chartType}
                          stroke="#8884d8"
                          fill="#8884d8"
                          fillOpacity={0.3}
                        />
                      </AreaChart>
                    ) : (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Typography color="text.secondary">No data available</Typography>
                      </Box>
                    )}
                  </ResponsiveContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={4}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>Customer Segments</Typography>
                  <ResponsiveContainer width="100%" height={300}>
                    {customerSegmentData.length > 0 ? (
                      <PieChart>
                        <Pie
                          data={customerSegmentData}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {customerSegmentData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    ) : (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <Typography color="text.secondary">No data available</Typography>
                      </Box>
                    )}
                  </ResponsiveContainer>
                </Paper>
              </Grid>
            </Grid>

            {/* Performance Tables */}
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>Room Type Performance</Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Room Type</TableCell>
                          <TableCell align="right">Count</TableCell>
                          <TableCell align="right">Occupancy</TableCell>
                          <TableCell align="right">Avg Rate</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {roomPerformanceData.length > 0 ? (
                          roomPerformanceData.map((row) => (
                            <TableRow key={row._id || row.type}>
                              <TableCell>{row._id || row.type}</TableCell>
                              <TableCell align="right">{row.count || row.totalRooms || 0}</TableCell>
                              <TableCell align="right">{row.occupancyRate ? `${row.occupancyRate.toFixed(1)}%` : 'N/A'}</TableCell>
                              <TableCell align="right">{formatCurrency(row.avgRate || 0)}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={4} align="center">
                              <Typography color="text.secondary">No room data available</Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom>Top Performing Staff</Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>Name</TableCell>
                          <TableCell>Role</TableCell>
                          <TableCell align="right">Rating</TableCell>
                          <TableCell align="right">Reservations</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {topPerformers.length > 0 ? (
                          topPerformers.map((performer) => (
                            <TableRow key={performer.name}>
                              <TableCell>{performer.name}</TableCell>
                              <TableCell>{performer.role}</TableCell>
                              <TableCell align="right">
                                <Chip
                                  icon={<Star />}
                                  label={performer.rating.toFixed(1)}
                                  color="warning"
                                  size="small"
                                />
                              </TableCell>
                              <TableCell align="right">{Math.round(performer.revenue / 150)}</TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={4} align="center">
                              <Typography color="text.secondary">No staff data available</Typography>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </Paper>
              </Grid>
            </Grid>
          </>
        )}
      </Box>
    </>
  );
};

export default AnalyticsDashboard;