import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Alert
} from '@mui/material';
import {
  TrendingUp,
  AttachMoney,
  People,
  Assessment,
  FileDownload,
  Print
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  LineChart,
  Line,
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
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { format } from 'date-fns';
import { useCurrency } from '../../contexts/CurrencyContext';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82ca9d'];

function TabPanel({ children, value, index }) {
  return (
    <div hidden={value !== index}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

const ReportsManagement = () => {
  const { format: formatCurrency, currencySymbol } = useCurrency();
  const [activeTab, setActiveTab] = useState(0);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [groupBy, setGroupBy] = useState('day');

  // Revenue Report Query
  const { data: revenueData, isLoading: revenueLoading } = useQuery({
    queryKey: ['billRevenueReport', startDate, endDate, groupBy],
    queryFn: async () => {
      const params = { groupBy };
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await api.get('/api/reports/bill-revenue', { params });
      return response.data;
    }
  });

  // Payment Methods Report Query
  const { data: paymentMethodsData, isLoading: paymentLoading } = useQuery({
    queryKey: ['billPaymentMethods', startDate, endDate],
    queryFn: async () => {
      const params = {};
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await api.get('/api/reports/bill-payment-methods', { params });
      return response.data;
    }
  });

  // Top Customers Report Query
  const { data: topCustomersData, isLoading: customersLoading } = useQuery({
    queryKey: ['billTopCustomers', startDate, endDate],
    queryFn: async () => {
      const params = { limit: 10 };
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await api.get('/api/reports/bill-top-customers', { params });
      return response.data;
    }
  });

  // Dashboard Report Query
  const { data: dashboardData, isLoading: dashboardLoading } = useQuery({
    queryKey: ['billDashboard', startDate, endDate],
    queryFn: async () => {
      const params = {};
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await api.get('/api/reports/bill-dashboard', { params });
      return response.data;
    }
  });

  const handleClearFilters = () => {
    setStartDate(null);
    setEndDate(null);
    setGroupBy('day');
  };

  const formatRevenueChartData = () => {
    if (!revenueData?.data?.revenueByPeriod) return [];
    
    return revenueData.data.revenueByPeriod.map(item => ({
      name: `${item._id.month || ''}/${item._id.day || ''}}/${item._id.year || ''}`,
      revenue: item.totalPaid,
      bills: item.billCount
    }));
  };

  const formatPaymentMethodsData = () => {
    if (!paymentMethodsData?.data?.paymentMethods) return [];
    
    return paymentMethodsData.data.paymentMethods
      .filter(item => item._id) // Filter out null methods
      .map(item => ({
        name: item._id || 'Unknown',
        value: item.totalAmount,
        count: item.count
      }));
  };

  const formatPaymentStatusData = () => {
    if (!paymentMethodsData?.data?.paymentStatus) return [];
    
    return paymentMethodsData.data.paymentStatus.map(item => ({
      name: item._id || 'Unknown',
      value: item.totalAmount,
      count: item.count
    }));
  };

  const summary = revenueData?.data?.summary || {};
  const topCustomers = topCustomersData?.data || [];
  const dashboard = dashboardData?.data || {};

  const isLoading = revenueLoading || paymentLoading || customersLoading || dashboardLoading;

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            Reports & Analytics
          </Typography>
          <Box>
            <Button
              variant="outlined"
              startIcon={<Print />}
              onClick={() => window.print()}
              sx={{ mr: 1 }}
            >
              Print
            </Button>
            <Button
              variant="contained"
              startIcon={<FileDownload />}
              onClick={() => toast.info('Export functionality coming soon')}
            >
              Export
            </Button>
          </Box>
        </Box>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4} md={3}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={setStartDate}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={setEndDate}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth>
                <InputLabel>Group By</InputLabel>
                <Select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value)}
                  label="Group By"
                >
                  <MenuItem value="day">Daily</MenuItem>
                  <MenuItem value="week">Weekly</MenuItem>
                  <MenuItem value="month">Monthly</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={12} md={3}>
              <Button
                fullWidth
                variant="outlined"
                onClick={handleClearFilters}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {isLoading && <LinearProgress sx={{ mb: 2 }} />}

        {/* Summary Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AttachMoney color="primary" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Total Revenue
                  </Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold">
                  {formatCurrency(summary.totalRevenue || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  From {summary.totalBills || 0} bills
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <TrendingUp color="success" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Total Paid
                  </Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold" color="success.main">
                  {formatCurrency(summary.totalPaid || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Collected payments
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Assessment color="error" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Outstanding
                  </Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold" color="error.main">
                  {formatCurrency(summary.totalBalance || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Pending collection
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <People color="info" sx={{ mr: 1 }} />
                  <Typography color="text.secondary" variant="body2">
                    Avg Bill Amount
                  </Typography>
                </Box>
                <Typography variant="h5" fontWeight="bold" color="info.main">
                  {formatCurrency(summary.avgBillAmount || 0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Average per transaction
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs */}
        <Paper>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
            <Tab label="Revenue Trends" />
            <Tab label="Payment Analysis" />
            <Tab label="Top Customers" />
            <Tab label="Overview" />
          </Tabs>

          {/* Revenue Trends Tab */}
          <TabPanel value={activeTab} index={0}>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Revenue Trend
              </Typography>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={formatRevenueChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#8884d8" name={`Revenue (${currencySymbol})`} />
                  <Line type="monotone" dataKey="bills" stroke="#82ca9d" name="Number of Bills" />
                </LineChart>
              </ResponsiveContainer>
            </Box>
          </TabPanel>

          {/* Payment Analysis Tab */}
          <TabPanel value={activeTab} index={1}>
            <Grid container spacing={3} sx={{ p: 2 }}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Payment Methods Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={formatPaymentMethodsData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.name}: ${formatCurrency(entry.value)}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {formatPaymentMethodsData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  Payment Status Distribution
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={formatPaymentStatusData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#8884d8" name={`Amount (${currencySymbol})`} />
                    <Bar dataKey="count" fill="#82ca9d" name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              </Grid>
            </Grid>
          </TabPanel>

          {/* Top Customers Tab */}
          <TabPanel value={activeTab} index={2}>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Top 10 Customers by Revenue
              </Typography>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Rank</TableCell>
                      <TableCell>Customer Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Phone</TableCell>
                      <TableCell align="right">Total Spent</TableCell>
                      <TableCell align="center">Bills</TableCell>
                      <TableCell align="right">Balance</TableCell>
                      <TableCell>Last Visit</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {topCustomers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                            No customer data available
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      topCustomers.map((customer, index) => (
                        <TableRow key={index}>
                          <TableCell>
                            <Chip
                              label={`#${index + 1}`}
                              color={index < 3 ? 'primary' : 'default'}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>{customer._id?.name}</TableCell>
                          <TableCell>{customer._id?.email}</TableCell>
                          <TableCell>{customer._id?.phone}</TableCell>
                          <TableCell align="right">
                            <Typography fontWeight="bold" color="success.main">
                              {formatCurrency(customer.totalSpent || 0)}
                            </Typography>
                          </TableCell>
                          <TableCell align="center">{customer.totalBills}</TableCell>
                          <TableCell align="right">
                            <Typography color={customer.totalBalance > 0 ? 'error.main' : 'success.main'}>
                              {formatCurrency(customer.totalBalance || 0)}
                            </Typography>
                          </TableCell>
                          <TableCell>
                            {customer.lastVisit && format(new Date(customer.lastVisit), 'MMM dd, yyyy')}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          </TabPanel>

          {/* Overview Tab */}
          <TabPanel value={activeTab} index={3}>
            <Grid container spacing={3} sx={{ p: 2 }}>
              <Grid item xs={12}>
                <Alert severity="info">
                  Overview for the selected period {startDate && `from ${format(startDate, 'MMM dd, yyyy')}`}
                  {endDate && ` to ${format(endDate, 'MMM dd, yyyy')}`}
                  {!startDate && !endDate && '(Last 30 days)'}
                </Alert>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Revenue Summary
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Total Bills:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {dashboard.statistics?.totalBills || 0}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2">Total Revenue:</Typography>
                      <Typography variant="body2" fontWeight="bold">
                        {formatCurrency(dashboard.statistics?.totalRevenue || 0)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="success.main">Total Paid:</Typography>
                      <Typography variant="body2" fontWeight="bold" color="success.main">
                        {formatCurrency(dashboard.statistics?.totalPaid || 0)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="error.main">Outstanding:</Typography>
                      <Typography variant="body2" fontWeight="bold" color="error.main">
                        {formatCurrency(dashboard.statistics?.totalBalance || 0)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2">Average Bill:</Typography>
                      <Typography variant="body2" fontWeight="bold" color="info.main">
                        {formatCurrency(dashboard.statistics?.avgBillAmount || 0)}
                      </Typography>
                    </Box>
                  </Box>
                </Paper>
              </Grid>

              <Grid item xs={12} md={6}>
                <Paper sx={{ p: 2 }}>
                  <Typography variant="h6" gutterBottom>
                    Collection Rate
                  </Typography>
                  <Box sx={{ textAlign: 'center', py: 3 }}>
                    <Typography variant="h2" color="primary" fontWeight="bold">
                      {dashboard.statistics?.totalRevenue > 0
                        ? ((dashboard.statistics.totalPaid / dashboard.statistics.totalRevenue) * 100).toFixed(1)
                        : 0}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      of total revenue collected
                    </Typography>
                  </Box>
                </Paper>
              </Grid>
            </Grid>
          </TabPanel>
        </Paper>
      </Box>
    </LocalizationProvider>
  );
};

export default ReportsManagement;
