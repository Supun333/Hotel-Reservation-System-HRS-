import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  LinearProgress,
  Divider
} from '@mui/material';
import {
  AttachMoney,
  TrendingUp,
  TrendingDown,
  AccountBalance,
  Receipt,
  Warning,
  CheckCircle,
  PendingActions,
  Download,
  Print
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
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

const FinancialOverview = () => {
  const { format: formatCurrency, currencySymbol } = useCurrency();
  const [period, setPeriod] = useState('monthly');
  const [year, setYear] = useState(new Date().getFullYear());

  const { data: financialData } = useQuery({
    queryKey: ['financial', period, year],
    queryFn: () => api.get(`/api/financial?period=${period}&year=${year}`)
  });

  // Sample data - replace with actual API data
  const financialSummary = {
    totalRevenue: 1250000,
    revenueGrowth: 12.5,
    totalExpenses: 890000,
    expenseGrowth: -3.2,
    netIncome: 360000,
    incomeGrowth: 28.7,
    grossMargin: 28.8,
    operatingMargin: 22.1
  };

  const monthlyData = [
    { month: 'Jan', revenue: 95000, expenses: 68000, profit: 27000 },
    { month: 'Feb', revenue: 102000, expenses: 72000, profit: 30000 },
    { month: 'Mar', revenue: 118000, expenses: 75000, profit: 43000 },
    { month: 'Apr', revenue: 125000, expenses: 78000, profit: 47000 },
    { month: 'May', revenue: 138000, expenses: 82000, profit: 56000 },
    { month: 'Jun', revenue: 145000, expenses: 85000, profit: 60000 }
  ];

  const expenseCategories = [
    { category: 'Salaries & Benefits', amount: 45000, percentage: 51, trend: 2.1 },
    { category: 'Utilities', amount: 12000, percentage: 13.5, trend: -1.8 },
    { category: 'Maintenance', amount: 8500, percentage: 9.5, trend: 5.3 },
    { category: 'Marketing', amount: 7200, percentage: 8.1, trend: 15.2 },
    { category: 'Supplies', amount: 6800, percentage: 7.6, trend: -2.4 },
    { category: 'Insurance', amount: 4200, percentage: 4.7, trend: 1.2 },
    { category: 'Other', amount: 4800, percentage: 5.4, trend: -0.8 }
  ];

  const revenueStreams = [
    { source: 'Room Revenue', amount: 98000, percentage: 78.4, trend: 8.2 },
    { source: 'Food & Beverage', amount: 15000, percentage: 12.0, trend: 12.5 },
    { source: 'Events & Conferences', amount: 8000, percentage: 6.4, trend: 22.1 },
    { source: 'Spa & Wellness', amount: 2800, percentage: 2.2, trend: 5.7 },
    { source: 'Other Services', amount: 1200, percentage: 1.0, trend: -3.2 }
  ];

  const outstandingPayments = [
    { id: 'INV-001', customer: 'ABC Corporation', amount: 15000, daysOverdue: 5, status: 'pending' },
    { id: 'INV-002', customer: 'XYZ Travel Group', amount: 8500, daysOverdue: 12, status: 'overdue' },
    { id: 'INV-003', customer: 'Event Planners Ltd', amount: 22000, daysOverdue: 2, status: 'pending' },
    { id: 'INV-004', customer: 'Business Travel Co', amount: 6700, daysOverdue: 18, status: 'overdue' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'overdue': return 'error';
      default: return 'default';
    }
  };

  const getTrendIcon = (trend) => {
    return trend > 0 ? <TrendingUp color="success" /> : <TrendingDown color="error" />;
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
          Financial Overview
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select value={period} onChange={(e) => setPeriod(e.target.value)} label="Period">
              <MenuItem value="monthly">Monthly</MenuItem>
              <MenuItem value="quarterly">Quarterly</MenuItem>
              <MenuItem value="yearly">Yearly</MenuItem>
            </Select>
          </FormControl>
          
          <FormControl size="small" sx={{ minWidth: 100 }}>
            <InputLabel>Year</InputLabel>
            <Select value={year} onChange={(e) => setYear(e.target.value)} label="Year">
              <MenuItem value={2024}>2024</MenuItem>
              <MenuItem value={2023}>2023</MenuItem>
              <MenuItem value={2022}>2022</MenuItem>
            </Select>
          </FormControl>
          
          <Button startIcon={<Download />} variant="outlined">Export</Button>
        </Box>
      </Box>

      {/* Financial Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {formatCurrency(financialSummary.totalRevenue / 1000)}K
                  </Typography>
                  <Typography variant="body2">Total Revenue</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="body2">+{financialSummary.revenueGrowth}%</Typography>
                  </Box>
                </Box>
                <AttachMoney sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {formatCurrency(financialSummary.totalExpenses / 1000)}K
                  </Typography>
                  <Typography variant="body2">Total Expenses</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingDown sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="body2">{financialSummary.expenseGrowth}%</Typography>
                  </Box>
                </Box>
                <Receipt sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {currencySymbol}{(financialSummary.netIncome / 1000).toFixed(0)}K
                  </Typography>
                  <Typography variant="body2">Net Income</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <TrendingUp sx={{ fontSize: 16, mr: 0.5 }} />
                    <Typography variant="body2">+{financialSummary.incomeGrowth}%</Typography>
                  </Box>
                </Box>
                <AccountBalance sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                    {financialSummary.grossMargin}%
                  </Typography>
                  <Typography variant="body2">Gross Margin</Typography>
                  <Typography variant="body2" sx={{ mt: 1, opacity: 0.9 }}>
                    Operating: {financialSummary.operatingMargin}%
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts and Analysis */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Revenue vs Expenses vs Profit</Typography>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="revenue" fill="#8884d8" name="Revenue" />
                <Bar dataKey="expenses" fill="#82ca9d" name="Expenses" />
                <Bar dataKey="profit" fill="#ffc658" name="Profit" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Outstanding Payments</Typography>
            {outstandingPayments.length > 0 && (
              <Alert severity="warning" sx={{ mb: 2 }}>
                {formatCurrency(outstandingPayments.reduce((sum, payment) => sum + payment.amount, 0))} in outstanding payments
              </Alert>
            )}
            
            {outstandingPayments.map((payment) => (
              <Card key={payment.id} sx={{ mb: 1, border: payment.status === 'overdue' ? '1px solid #f44336' : '1px solid #e0e0e0' }}>
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="subtitle2">{payment.customer}</Typography>
                      <Typography variant="body2" color="text.secondary">{payment.id}</Typography>
                      <Typography variant="body2">Overdue: {payment.daysOverdue} days</Typography>
                    </Box>
                    <Box sx={{ textAlign: 'right' }}>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {formatCurrency(payment.amount)}
                      </Typography>
                      <Chip
                        label={payment.status}
                        color={getStatusColor(payment.status)}
                        size="small"
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Paper>
        </Grid>
      </Grid>

      {/* Detailed Breakdown Tables */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Revenue Streams</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Source</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">%</TableCell>
                    <TableCell align="right">Trend</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {revenueStreams.map((stream) => (
                    <TableRow key={stream.source}>
                      <TableCell>{stream.source}</TableCell>
                      <TableCell align="right">{formatCurrency(stream.amount)}</TableCell>
                      <TableCell align="right">{stream.percentage}%</TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          {getTrendIcon(stream.trend)}
                          <Typography variant="body2" sx={{ ml: 0.5 }}>
                            {stream.trend > 0 ? '+' : ''}{stream.trend}%
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>Expense Categories</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Amount</TableCell>
                    <TableCell align="right">%</TableCell>
                    <TableCell align="right">Trend</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {expenseCategories.map((category) => (
                    <TableRow key={category.category}>
                      <TableCell>{category.category}</TableCell>
                      <TableCell align="right">{formatCurrency(category.amount)}</TableCell>
                      <TableCell align="right">{category.percentage}%</TableCell>
                      <TableCell align="right">
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                          {getTrendIcon(category.trend)}
                          <Typography variant="body2" sx={{ ml: 0.5 }}>
                            {category.trend > 0 ? '+' : ''}{category.trend}%
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FinancialOverview;