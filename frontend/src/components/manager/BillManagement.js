import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  Button,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  LinearProgress,
  Alert,
  Card,
  CardContent,
  Divider
} from '@mui/material';
import {
  Search,
  MoreVert,
  Visibility,
  Receipt,
  Print,
  FileDownload,
  Payment,
  FilterList
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format } from 'date-fns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import { useCurrency } from '../../contexts/CurrencyContext';

const BillManagement = () => {
  const { format: formatCurrency, currencySymbol } = useCurrency();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [billStatusFilter, setBillStatusFilter] = useState('');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [selectedBill, setSelectedBill] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [paymentNotes, setPaymentNotes] = useState('');

  const queryClient = useQueryClient();

  const { data: billsData, isLoading, error } = useQuery({
    queryKey: ['bills', page, rowsPerPage, searchTerm, paymentStatusFilter, billStatusFilter, startDate, endDate],
    queryFn: async () => {
      const params = {
        page: page + 1,
        limit: rowsPerPage,
      };
      
      if (searchTerm) params.search = searchTerm;
      if (paymentStatusFilter) params.paymentStatus = paymentStatusFilter;
      if (billStatusFilter) params.status = billStatusFilter;
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await api.get('/api/bills', { params });
      return response.data;
    },
    keepPreviousData: true
  });

  const { data: statsData } = useQuery({
    queryKey: ['billStats', startDate, endDate],
    queryFn: async () => {
      const params = {};
      if (startDate) params.startDate = startDate.toISOString();
      if (endDate) params.endDate = endDate.toISOString();
      
      const response = await api.get('/api/bills/stats', { params });
      return response.data;
    }
  });

  const addPaymentMutation = useMutation({
    mutationFn: async ({ billId, amount, method, notes }) => {
      const response = await api.put(`/api/bills/${billId}/payment`, {
        amount,
        method,
        notes
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['bills']);
      queryClient.invalidateQueries(['billStats']);
      toast.success('Payment added successfully');
      setPaymentDialog(false);
      setPaymentAmount('');
      setPaymentMethod('Cash');
      setPaymentNotes('');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to add payment');
    }
  });

  const handleMenuClick = (event, bill) => {
    setAnchorEl(event.currentTarget);
    setSelectedBill(bill);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleViewBill = () => {
    setViewDialog(true);
    handleMenuClose();
  };

  const handleAddPayment = () => {
    if (paymentAmount && parseFloat(paymentAmount) > 0) {
      addPaymentMutation.mutate({
        billId: selectedBill._id,
        amount: parseFloat(paymentAmount),
        method: paymentMethod,
        notes: paymentNotes
      });
    } else {
      toast.error('Please enter a valid payment amount');
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'success';
      case 'partial':
        return 'warning';
      case 'pending':
        return 'error';
      case 'refunded':
        return 'info';
      default:
        return 'default';
    }
  };

  const getBillStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid':
        return 'success';
      case 'active':
        return 'info';
      case 'cancelled':
        return 'error';
      case 'refunded':
        return 'warning';
      default:
        return 'default';
    }
  };

  const bills = billsData?.data || [];
  const pagination = billsData?.pagination || { total: 0, pages: 0 };
  const stats = statsData?.data || {};

  if (isLoading) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Bill Management
        </Typography>
        <LinearProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Typography variant="h5" gutterBottom>
          Bill Management
        </Typography>
        <Alert severity="error">
          Failed to load bills. Please try again.
        </Alert>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
            Bill Management
          </Typography>
          <Button
            variant="outlined"
            startIcon={<FileDownload />}
            onClick={() => toast.info('Export functionality coming soon')}
          >
            Export Bills
          </Button>
        </Box>

        {/* Statistics Cards */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Bills
                </Typography>
                <Typography variant="h5">
                  {stats.totalBills || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Revenue
                </Typography>
                <Typography variant="h5" color="primary">
                  ${stats.revenue?.totalRevenue || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Paid
                </Typography>
                <Typography variant="h5" color="success.main">
                  ${stats.revenue?.totalPaid || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Outstanding Balance
                </Typography>
                <Typography variant="h5" color="error.main">
                  ${stats.revenue?.totalBalance || 0}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Filters */}
        <Paper sx={{ p: 2, mb: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                placeholder="Search by customer, bill #..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Payment Status</InputLabel>
                <Select
                  value={paymentStatusFilter}
                  style={{width:'200px'}}
                  label="Payment Status"
                  onChange={(e) => setPaymentStatusFilter(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Paid">Paid</MenuItem>
                  <MenuItem value="Partial">Partial</MenuItem>
                  <MenuItem value="Pending">Pending</MenuItem>
                  <MenuItem value="Refunded">Refunded</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <FormControl fullWidth>
                <InputLabel>Bill Status</InputLabel>
                <Select
                style={{width:'200px'}}
                  value={billStatusFilter}
                  label="Bill Status"
                  onChange={(e) => setBillStatusFilter(e.target.value)}
                >
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="Paid">Paid</MenuItem>
                  <MenuItem value="Cancelled">Cancelled</MenuItem>
                  <MenuItem value="Refunded">Refunded</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={setStartDate}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={2}>
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={setEndDate}
                slotProps={{ textField: { fullWidth: true } }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={1}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<FilterList />}
                onClick={() => {
                  setSearchTerm('');
                  setPaymentStatusFilter('');
                  setBillStatusFilter('');
                  setStartDate(null);
                  setEndDate(null);
                }}
              >
                Clear
              </Button>
            </Grid>
          </Grid>
        </Paper>

        {/* Bills Table */}
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Bill Number</TableCell>
                <TableCell>Customer</TableCell>
                <TableCell>Reservation ID</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Total Amount</TableCell>
                <TableCell align="right">Paid</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell>Payment Status</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bills.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center">
                    <Typography variant="body2" color="text.secondary" sx={{ py: 3 }}>
                      No bills found
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                bills.map((bill) => (
                  <TableRow key={bill._id} hover>
                    <TableCell>{bill.billNumber}</TableCell>
                    <TableCell>{bill.customerDetails?.name}</TableCell>
                    <TableCell>{bill.reservationID}</TableCell>
                    <TableCell>
                      {format(new Date(bill.generatedAt), 'MMM dd, yyyy')}
                    </TableCell>
                    <TableCell align="right">
                      ${bill.paymentDetails?.totalAmount || 0}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'success.main' }}>
                      ${bill.paymentDetails?.totalPaid || 0}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'error.main' }}>
                      ${bill.paymentDetails?.balanceAmount || 0}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={bill.paymentDetails?.paymentStatus}
                        color={getPaymentStatusColor(bill.paymentDetails?.paymentStatus)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={bill.status}
                        color={getBillStatusColor(bill.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        onClick={(e) => handleMenuClick(e, bill)}
                        size="small"
                      >
                        <MoreVert />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <TablePagination
            rowsPerPageOptions={[5, 10, 25, 50]}
            component="div"
            count={pagination.total}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </TableContainer>

        {/* Bill Actions Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={handleViewBill}>
            <Visibility sx={{ mr: 1 }} />
            View Bill Details
          </MenuItem>
          {selectedBill?.paymentDetails?.balanceAmount > 0 && (
            <MenuItem
              onClick={() => {
                setPaymentDialog(true);
                handleMenuClose();
              }}
            >
              <Payment sx={{ mr: 1 }} />
              Add Payment
            </MenuItem>
          )}
          <MenuItem onClick={() => toast.info('Print functionality coming soon')}>
            <Print sx={{ mr: 1 }} />
            Print Bill
          </MenuItem>
        </Menu>

        {/* View Bill Dialog */}
        <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            Bill Details
            <IconButton
              aria-label="print"
              onClick={() => window.print()}
              sx={{ position: 'absolute', right: 8, top: 8 }}
            >
              <Print />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            {selectedBill && (
              <Box sx={{ p: 2 }}>
                {/* Bill Header */}
                <Box sx={{ textAlign: 'center', mb: 3, borderBottom: 2, pb: 2 }}>
                  <Typography variant="h4" fontWeight="bold">Hotel Management System</Typography>
                  <Typography variant="body2" color="text.secondary">
                    Invoice / Bill
                  </Typography>
                </Box>

                {/* Bill Info */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={6}>
                    <Typography variant="subtitle2" color="text.secondary">Bill To:</Typography>
                    <Typography variant="body1" fontWeight="bold">
                      {selectedBill.customerDetails?.name}
                    </Typography>
                    <Typography variant="body2">{selectedBill.customerDetails?.email}</Typography>
                    <Typography variant="body2">{selectedBill.customerDetails?.phone}</Typography>
                  </Grid>
                  <Grid item xs={6} sx={{ textAlign: 'right' }}>
                    <Typography variant="subtitle2" color="text.secondary">Bill Details:</Typography>
                    <Typography variant="body2">Bill #: {selectedBill.billNumber}</Typography>
                    <Typography variant="body2">
                      Date: {format(new Date(selectedBill.generatedAt), 'MMM dd, yyyy')}
                    </Typography>
                    <Typography variant="body2">
                      Status: <Chip label={selectedBill.status} size="small" />
                    </Typography>
                  </Grid>
                </Grid>

                {/* Charges Breakdown */}
                <Paper sx={{ p: 2, mb: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="h6" gutterBottom>Charges</Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={8}>
                      <Typography variant="body2">Room Charges:</Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Typography variant="body2">
                        ${selectedBill.charges?.roomCharges || 0}
                      </Typography>
                    </Grid>
                    <Grid item xs={8}>
                      <Typography variant="body2">Taxes:</Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Typography variant="body2">
                        ${(selectedBill.charges?.taxes?.salesTax?.amount || 0) +
                          (selectedBill.charges?.taxes?.occupancyTax?.amount || 0) +
                          (selectedBill.charges?.taxes?.cityTax?.amount || 0)}
                      </Typography>
                    </Grid>
                    {selectedBill.charges?.lateCheckoutCharges > 0 && (
                      <>
                        <Grid item xs={8}>
                          <Typography variant="body2">Late Checkout Charges:</Typography>
                        </Grid>
                        <Grid item xs={4} textAlign="right">
                          <Typography variant="body2">
                            ${selectedBill.charges.lateCheckoutCharges}
                          </Typography>
                        </Grid>
                      </>
                    )}
                    <Grid item xs={12}><Divider /></Grid>
                    <Grid item xs={8}>
                      <Typography variant="h6">Total Amount:</Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Typography variant="h6" color="primary">
                        ${selectedBill.paymentDetails?.totalAmount || 0}
                      </Typography>
                    </Grid>
                    <Grid item xs={8}>
                      <Typography variant="body2" color="success.main">Amount Paid:</Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Typography variant="body2" color="success.main">
                        -${selectedBill.paymentDetails?.totalPaid || 0}
                      </Typography>
                    </Grid>
                    <Grid item xs={8}>
                      <Typography variant="h6" color="error">Balance Due:</Typography>
                    </Grid>
                    <Grid item xs={4} textAlign="right">
                      <Typography variant="h6" color="error">
                        ${selectedBill.paymentDetails?.balanceAmount || 0}
                      </Typography>
                    </Grid>
                  </Grid>
                </Paper>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setViewDialog(false)}>Close</Button>
          </DialogActions>
        </Dialog>

        {/* Add Payment Dialog */}
        <Dialog open={paymentDialog} onClose={() => setPaymentDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Add Payment</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Alert severity="info">
                    Outstanding Balance: ${selectedBill?.paymentDetails?.balanceAmount || 0}
                  </Alert>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Payment Amount"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">{currencySymbol}</InputAdornment>
                    }}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Payment Method</InputLabel>
                    <Select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      label="Payment Method"
                    >
                      <MenuItem value="Cash">Cash</MenuItem>
                      <MenuItem value="Credit Card">Credit Card</MenuItem>
                      <MenuItem value="Debit Card">Debit Card</MenuItem>
                      <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                      <MenuItem value="Corporate Account">Corporate Account</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Notes (Optional)"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setPaymentDialog(false)}>Cancel</Button>
            <Button
              onClick={handleAddPayment}
              variant="contained"
              disabled={addPaymentMutation.isLoading || !paymentAmount}
            >
              {addPaymentMutation.isLoading ? 'Processing...' : 'Add Payment'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default BillManagement;
