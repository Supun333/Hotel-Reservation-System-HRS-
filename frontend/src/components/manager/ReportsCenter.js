import React, { useState } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Card,
  CardContent,
  CardActionArea,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Alert,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Stack
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import {
  Assessment,
  TrendingUp,
  PieChart,
  BarChart,
  Download,
  Schedule,
  Print,
  Email,
  Visibility,
  Settings,
  Add,
  Delete,
  Edit,
  Receipt,
  Analytics,
  Close,
  CalendarToday,
  Person,
  AttachMoney
} from '@mui/icons-material';
import { LocalizationProvider, DatePicker as MuiDatePicker } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import api from '../../utils/api';
import BillManagement from './BillManagement';
import ReportsManagement from './ReportsManagement';
import { useCurrency } from '../../contexts/CurrencyContext';

function TabPanel({ children, value, index, ...other }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`reports-tabpanel-${index}`}
      aria-labelledby={`reports-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const ReportsCenter = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [generateDialog, setGenerateDialog] = useState(false);
  const [scheduleDialog, setScheduleDialog] = useState(false);
  const [viewDialog, setViewDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [reportParams, setReportParams] = useState({
    dateFrom: new Date(),
    dateTo: new Date(),
    format: 'pdf',
    emailTo: ''
  });
  const queryClient = useQueryClient();
  const { format: formatCurrency, currencySymbol } = useCurrency();

  const { data: reportsData, isLoading: reportsLoading, error: reportsError } = useQuery({
    queryKey: ['reportsData'],
    queryFn: async () => {
      const response = await api.get('/api/reports');
      console.log('Reports API Response:', response);
      console.log('Response Data:', response.data);
      console.log('Recent Reports:', response?.data?.data?.recentReports);
      return response.data; // Return response.data instead of response
    }
  });

  const generateReportMutation = useMutation({
    mutationFn: (data) => api.post('/api/reports/generate', data),
    onSuccess: () => {
      queryClient.invalidateQueries(['reportsData']);
      toast.success('Report generated successfully!');
      setGenerateDialog(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to generate report');
    }
  });

  const deleteReportMutation = useMutation({
    mutationFn: (reportId) => api.delete(`/api/reports/${reportId}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['reportsData']);
      toast.success('Report deleted successfully!');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete report');
    }
  });

  const handleViewReport = async (report) => {
    try {
      // Fetch full report details
      const response = await api.get(`/api/reports/${report._id}`);
      setSelectedReport(response.data.data);
      setViewDialog(true);
    } catch (error) {
      toast.error('Failed to load report details');
    }
  };

  const handleDownloadReport = async (report) => {
    try {
      const response = await api.get(`/api/reports/${report._id}/download`, {
        responseType: 'blob'
      });
      
      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${report.reportID}_${report.type}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      toast.success('Report downloaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download report');
    }
  };

  const handleDeleteReport = (report) => {
    if (window.confirm(`Are you sure you want to delete "${report.title}"?`)) {
      deleteReportMutation.mutate(report._id);
    }
  };

  const reportTypes = [
    {
      id: 'revenue',
      title: 'Revenue Report',
      description: 'Comprehensive revenue analysis from bills and payments',
      icon: <TrendingUp />,
      color: 'success.main',
      frequency: 'Daily, Weekly, Monthly'
    }
  ];

  const recentReports = [
    {
      id: 1,
      name: 'Monthly Revenue Report - October 2024',
      type: 'Revenue',
      generated: '2024-11-01',
      status: 'completed',
      size: '2.5 MB',
      format: 'PDF'
    },
    {
      id: 2,
      name: 'Occupancy Analysis - Q3 2024',
      type: 'Occupancy',
      generated: '2024-10-31',
      status: 'completed',
      size: '1.8 MB',
      format: 'Excel'
    },
    {
      id: 3,
      name: 'Customer Demographics Report',
      type: 'Customer',
      generated: '2024-10-30',
      status: 'processing',
      size: '-',
      format: 'PDF'
    },
    {
      id: 4,
      name: 'Daily Operations Summary',
      type: 'Operational',
      generated: '2024-10-30',
      status: 'completed',
      size: '0.8 MB',
      format: 'PDF'
    }
  ];

  const scheduledReports = [
    {
      id: 1,
      name: 'Daily Revenue Summary',
      type: 'Revenue',
      frequency: 'Daily',
      nextRun: '2024-11-02 08:00',
      status: 'active',
      recipients: ['manager@hotel.com', 'accounting@hotel.com']
    },
    {
      id: 2,
      name: 'Weekly Occupancy Report',
      type: 'Occupancy',
      frequency: 'Weekly',
      nextRun: '2024-11-04 09:00',
      status: 'active',
      recipients: ['manager@hotel.com']
    },
    {
      id: 3,
      name: 'Monthly Financial Statement',
      type: 'Financial',
      frequency: 'Monthly',
      nextRun: '2024-12-01 10:00',
      status: 'paused',
      recipients: ['cfo@hotel.com', 'manager@hotel.com']
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'success';
      case 'processing': return 'warning';
      case 'failed': return 'error';
      case 'active': return 'success';
      case 'paused': return 'warning';
      default: return 'default';
    }
  };

  const handleGenerateReport = (reportType) => {
    setSelectedReport(reportType);
    setGenerateDialog(true);
  };

  const handleScheduleReport = (reportType) => {
    setSelectedReport(reportType);
    setScheduleDialog(true);
  };

  const executeGenerate = () => {
    generateReportMutation.mutate({
      type: selectedReport.id,
      ...reportParams
    });
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 'bold' }}>
        Reports Center
      </Typography>

      {/* Navigation Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
          <Tab icon={<Receipt />} iconPosition="start" label="Bill Management" />
          <Tab icon={<Analytics />} iconPosition="start" label="Reports & Analytics" />
          <Tab icon={<Assessment />} iconPosition="start" label="Generate Reports" />
          <Tab icon={<Receipt />} iconPosition="start" label="Generated Reports" />
        </Tabs>
      </Paper>

      {/* Bill Management Tab */}
      <TabPanel value={activeTab} index={0}>
        <BillManagement />
      </TabPanel>

      {/* Reports & Analytics Tab */}
      <TabPanel value={activeTab} index={1}>
        <ReportsManagement />
      </TabPanel>

      {/* Generate Reports Tab */}
      <TabPanel value={activeTab} index={2}>
        <Grid container spacing={3}>
          {reportTypes.map((report) => (
            <Grid item xs={12} sm={6} md={4} key={report.id}>
              <Card 
                sx={{ 
                  height: '100%',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: 4
                  }
                }}
              >
                <CardContent>
                  <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Box sx={{ color: report.color, mb: 2 }}>
                      {React.cloneElement(report.icon, { sx: { fontSize: 48 } })}
                    </Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                      {report.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {report.description}
                    </Typography>
                    <Chip label={report.frequency} size="small" color="primary" variant="outlined" />
                  </Box>
                  
                  <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<Assessment />}
                      onClick={() => handleGenerateReport(report)}
                      fullWidth
                    >
                      Generate
                    </Button>
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<Schedule />}
                      onClick={() => handleScheduleReport(report)}
                      fullWidth
                    >
                      Schedule
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </TabPanel>

      {/* Generated Reports Tab */}
      <TabPanel value={activeTab} index={3}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Generated Reports
          </Typography>
          <Typography variant="body2" color="text.secondary">
            View and manage all generated reports from the system
          </Typography>
        </Box>

        {/* Debug Info */}
        {process.env.NODE_ENV === 'development' && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="caption">
              Debug: Reports Loading: {reportsLoading ? 'Yes' : 'No'} | 
              Has Data: {reportsData ? 'Yes' : 'No'} | 
              Recent Reports Count: {reportsData?.data?.recentReports?.length || 0}
            </Typography>
          </Alert>
        )}

        {reportsLoading ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Typography>Loading reports...</Typography>
          </Paper>
        ) : reportsError ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            Error loading reports: {reportsError.message}
          </Alert>
        ) : reportsData?.data?.recentReports && reportsData.data.recentReports.length > 0 ? (
          <Paper>
            <List>
              {reportsData.data.recentReports.map((report, index) => (
                <React.Fragment key={report._id}>
                  <ListItem>
                    <ListItemIcon>
                      <Assessment color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={report.title || report.type}
                      secondary={
                        <Box>
                          <Typography variant="body2" component="span">
                            {report.type} • Generated: {new Date(report.generationDetails?.generatedAt || report.createdAt).toLocaleString()}
                          </Typography>
                          <br />
                          <Typography variant="caption" color="text.secondary">
                            Report ID: {report.reportID} • Status: {report.status}
                          </Typography>
                        </Box>
                      }
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
                      <Chip
                        label={report.status}
                        color={getStatusColor(report.status.toLowerCase())}
                        size="small"
                      />
                      <Chip
                        label={`Views: ${report.access?.viewCount || 0}`}
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                    <ListItemSecondaryAction>
                      <IconButton 
                        size="small" 
                        color="primary" 
                        title="Download PDF"
                        onClick={() => handleDownloadReport(report)}
                      >
                        <Download />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        title="View Details"
                        onClick={() => handleViewReport(report)}
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton 
                        size="small" 
                        color="error" 
                        title="Delete Report"
                        onClick={() => handleDeleteReport(report)}
                      >
                        <Delete />
                      </IconButton>
                    </ListItemSecondaryAction>
                  </ListItem>
                  {index < reportsData.data.recentReports.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        ) : (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Assessment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              No Generated Reports
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Generate your first report using the "Generate Reports" tab
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<Assessment />}
              onClick={() => setActiveTab(2)}
            >
              Generate Report
            </Button>
          </Paper>
        )}
      </TabPanel>

      {/* Generate Report Dialog */}
      <Dialog open={generateDialog} onClose={() => setGenerateDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Generate {selectedReport?.title}
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            {selectedReport?.description}
          </Typography>
          
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <MuiDatePicker
                  label="From Date"
                  value={reportParams.dateFrom}
                  onChange={(date) => setReportParams({ ...reportParams, dateFrom: date })}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>
              <Grid item xs={6}>
                <MuiDatePicker
                  label="To Date"
                  value={reportParams.dateTo}
                  onChange={(date) => setReportParams({ ...reportParams, dateTo: date })}
                  renderInput={(params) => <TextField {...params} fullWidth />}
                />
              </Grid>
            </Grid>
          </LocalizationProvider>
          
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel>Format</InputLabel>
            <Select
              value={reportParams.format}
              onChange={(e) => setReportParams({ ...reportParams, format: e.target.value })}
              label="Format"
            >
              <MenuItem value="pdf">PDF</MenuItem>
              <MenuItem value="excel">Excel</MenuItem>
              <MenuItem value="csv">CSV</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            fullWidth
            label="Email To (Optional)"
            value={reportParams.emailTo}
            onChange={(e) => setReportParams({ ...reportParams, emailTo: e.target.value })}
            placeholder="Enter email addresses separated by commas"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGenerateDialog(false)}>Cancel</Button>
          <Button 
            onClick={executeGenerate}
            variant="contained"
            disabled={generateReportMutation.isLoading}
          >
            Generate Report
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Report Dialog */}
      <Dialog 
        open={viewDialog} 
        onClose={() => setViewDialog(false)} 
        maxWidth="lg" 
        fullWidth
        PaperProps={{
          sx: { minHeight: '80vh' }
        }}
      >
        <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Assessment />
            <Typography variant="h6">Report Details</Typography>
          </Box>
          <IconButton onClick={() => setViewDialog(false)} sx={{ color: 'white' }}>
            <Close />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ mt: 2 }}>
          {selectedReport && (
            <Box>
              {/* Report Header Info */}
              <Paper elevation={2} sx={{ p: 3, mb: 3, bgcolor: 'grey.50' }}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="overline" color="text.secondary">Report Title</Typography>
                    <Typography variant="h6" gutterBottom>{selectedReport.title || selectedReport.type}</Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="overline" color="text.secondary">Report ID</Typography>
                    <Typography variant="h6" gutterBottom>{selectedReport.reportID}</Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <CalendarToday fontSize="small" color="action" />
                      <Typography variant="overline" color="text.secondary">Generated Date</Typography>
                    </Box>
                    <Typography variant="body1">
                      {new Date(selectedReport.generationDetails?.generatedAt || selectedReport.createdAt).toLocaleDateString()}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(selectedReport.generationDetails?.generatedAt || selectedReport.createdAt).toLocaleTimeString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Person fontSize="small" color="action" />
                      <Typography variant="overline" color="text.secondary">Generated By</Typography>
                    </Box>
                    <Typography variant="body1">{selectedReport.generatedBy?.userName || 'System'}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {selectedReport.generatedBy?.userType || 'Manager'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="overline" color="text.secondary">Status</Typography>
                    <Box sx={{ mt: 1 }}>
                      <Chip 
                        label={selectedReport.status} 
                        color={selectedReport.status === 'Completed' ? 'success' : 'warning'}
                        size="small"
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <Typography variant="overline" color="text.secondary">Views</Typography>
                    <Typography variant="h6">{selectedReport.access?.viewCount || 0}</Typography>
                  </Grid>
                </Grid>
              </Paper>

              {/* Report Period */}
              {selectedReport.parameters?.dateRange && (
                <Paper elevation={1} sx={{ p: 2, mb: 3 }}>
                  <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
                    Report Period
                  </Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Box>
                      <Typography variant="caption" color="text.secondary">From</Typography>
                      <Typography variant="body1">
                        {new Date(selectedReport.parameters.dateRange.startDate || selectedReport.parameters.dateRange.start).toLocaleDateString()}
                      </Typography>
                    </Box>
                    <Typography variant="h6" color="text.secondary">→</Typography>
                    <Box>
                      <Typography variant="caption" color="text.secondary">To</Typography>
                      <Typography variant="body1">
                        {new Date(selectedReport.parameters.dateRange.endDate || selectedReport.parameters.dateRange.end).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              )}

              {/* Summary Section */}
              {selectedReport.data?.summary && (
                <Paper elevation={1} sx={{ p: 3, mb: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AttachMoney />
                    Summary
                  </Typography>
                  <Grid container spacing={2}>
                    {Object.entries(selectedReport.data.summary).map(([key, value]) => {
                      const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
                      const isMoneyValue = key.toLowerCase().includes('revenue') || 
                                          key.toLowerCase().includes('amount') || 
                                          key.toLowerCase().includes('paid') || 
                                          key.toLowerCase().includes('balance');
                      
                      return (
                        <Grid item xs={12} sm={6} md={3} key={key}>
                          <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                            <Typography variant="caption" color="text.secondary" gutterBottom>
                              {label}
                            </Typography>
                            <Typography variant="h6" color={isMoneyValue ? 'primary.main' : 'text.primary'}>
                              {isMoneyValue 
                                ? formatCurrency(value)
                                : typeof value === 'number' 
                                  ? value.toLocaleString() 
                                  : value
                              }
                            </Typography>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Paper>
              )}

              {/* Bills Data Table */}
              {selectedReport.data?.bills && selectedReport.data.bills.length > 0 && (
                <Paper elevation={1} sx={{ p: 3 }}>
                  <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
                    Bill Details ({selectedReport.data.bills.length} bills)
                  </Typography>
                  <TableContainer>
                    <Table size="small">
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'primary.main' }}>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Bill No</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Customer</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Room</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Date</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Total</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Paid</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }} align="right">Balance</TableCell>
                          <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {selectedReport.data.bills.slice(0, 10).map((bill, index) => (
                          <TableRow key={index} sx={{ '&:nth-of-type(even)': { bgcolor: 'grey.50' } }}>
                            <TableCell>{bill.billNumber}</TableCell>
                            <TableCell>{bill.customerName}</TableCell>
                            <TableCell>{bill.roomNumber}</TableCell>
                            <TableCell>{bill.date}</TableCell>
                            <TableCell align="right">{formatCurrency(bill.totalAmount)}</TableCell>
                            <TableCell align="right">{formatCurrency(bill.paidAmount)}</TableCell>
                            <TableCell align="right">{formatCurrency(bill.balance)}</TableCell>
                            <TableCell>
                              <Chip 
                                label={bill.status} 
                                size="small"
                                color={bill.status === 'Paid' ? 'success' : 'warning'}
                                variant="outlined"
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                  {selectedReport.data.bills.length > 10 && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      Showing first 10 of {selectedReport.data.bills.length} bills. Download PDF for complete report.
                    </Alert>
                  )}
                </Paper>
              )}

              {/* No Data Message */}
              {(!selectedReport.data?.bills || selectedReport.data.bills.length === 0) && (
                <Alert severity="info">
                  No bill data available for this report period.
                </Alert>
              )}
            </Box>
          )}
        </DialogContent>
        
        <DialogActions sx={{ p: 2, bgcolor: 'grey.50' }}>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
          <Button 
            variant="outlined" 
            startIcon={<Download />}
            onClick={() => {
              handleDownloadReport(selectedReport);
              setViewDialog(false);
            }}
          >
            Download PDF
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ReportsCenter;