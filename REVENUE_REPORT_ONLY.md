# Revenue Report Only - Configuration

## Overview
The system has been configured to **only support Revenue Report generation** using actual bill data from the database. All other report types have been removed.

## Changes Made

### 1. Frontend Changes (`frontend/src/components/manager/ReportsCenter.js`)

**Removed Report Types:**
- ❌ Occupancy Report
- ❌ Customer Analytics
- ❌ Operational Report
- ❌ Financial Statement
- ❌ Maintenance Report

**Kept Report Type:**
- ✅ Revenue Report (only)

**Updated reportTypes Array:**
```javascript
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
```

### 2. Backend Changes (`backend/src/controllers/reports.js`)

#### Updated Report Types List
Only Revenue Report is listed as available:
```javascript
const reportTypes = [
  {
    id: 'revenue',
    name: 'Revenue Report',
    description: 'Comprehensive revenue analysis from bills and payments',
    icon: 'AttachMoney',
    category: 'Financial'
  }
];
```

#### Updated Report Generation Logic
Replaced the switch statement with a direct check:
```javascript
// Only support Revenue Report
if (reportTypeValue !== 'revenue') {
  return res.status(400).json({
    success: false,
    message: 'Only Revenue Report is supported. Please select revenue as the report type.'
  });
}

// Generate revenue report from bills
reportData = await generateRevenueReportData(startDate, endDate);
```

#### Updated `generateRevenueReportData()` Function
Now uses **Bill model** instead of Billing:

```javascript
const generateRevenueReportData = async (startDate, endDate) => {
  // Use Bill model instead of Billing
  const bills = await Bill.find({
    generatedAt: { $gte: startDate, $lte: endDate }
  }).populate('customerDetails.customer', 'name email phone')
    .populate('reservationID', 'roomNumber')
    .sort({ generatedAt: 1 });

  // Calculate totals
  const summary = {
    totalRecords: bills.length,
    totalRevenue: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalAmount || 0), 0),
    totalPaid: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalPaid || 0), 0),
    totalBalance: bills.reduce((sum, bill) => sum + (bill.paymentDetails?.balanceAmount || 0), 0),
    avgBillAmount: bills.length > 0 
      ? bills.reduce((sum, bill) => sum + (bill.paymentDetails?.totalAmount || 0), 0) / bills.length
      : 0
  };

  // Returns summary, daily data, bills array, and period
};
```

#### Updated PDF Generation (`downloadReport()`)
- Removed Occupancy Report table handling
- Only generates Revenue Report with bill data
- Returns error if trying to download non-revenue reports:

```javascript
if (report.type.includes('Revenue')) {
  // Generate PDF with bills data
} else {
  return res.status(400).json({
    success: false,
    message: 'Only Revenue Report is supported for PDF generation'
  });
}
```

## Revenue Report Features

### Data Source
- **Primary Model:** `Bill` collection
- **Date Field:** `generatedAt`
- **Populated Fields:**
  - `customerDetails.customer` → name, email, phone
  - `reservationID` → roomNumber

### Report Contains

#### 1. Summary Metrics
- Total Bills Count
- Total Revenue (sum of all bill amounts)
- Total Paid (sum of all payments)
- Total Balance (outstanding amounts)
- Average Bill Amount

#### 2. Daily Breakdown
Groups bills by date with:
- Total Revenue per day
- Total Paid per day
- Total Balance per day
- Bill Count per day

#### 3. Bill Details
Each bill includes:
- Bill Number
- Customer Name
- Room Number
- Date Generated
- Total Amount
- Paid Amount
- Balance
- Payment Status

### PDF Report Layout

**Header Section:**
- Hotel Name (from Hotel model)
- Hotel Brand Name
- Full Address
- Phone and Email
- Report Title: "Revenue Report"
- Report ID
- Generation Date
- Date Period

**Summary Section:**
- Total Bills: X
- Total Revenue: Rs. X,XXX.XX
- Total Paid: Rs. X,XXX.XX
- Total Balance: Rs. X,XXX.XX
- Average Bill Amount: Rs. X,XXX.XX

**Data Table:**
| Bill No | Customer | Room | Date | Total | Paid | Balance | Status |
|---------|----------|------|------|-------|------|---------|--------|
| BILL001 | John Doe | 101  | 1/15 | Rs. 5000 | Rs. 5000 | Rs. 0 | Paid |
| ...     | ...      | ...  | ...  | ...   | ...  | ...     | ...    |

**Totals Row:**
- Bold "TOTAL" label
- Sum of Total column
- Sum of Paid column
- Sum of Balance column
- Highlighted background color

**Footer:**
- Page numbers
- Hotel name
- Generation date

## Usage

### 1. Generate Revenue Report

**Frontend:**
1. Go to Reports Center
2. Navigate to "Generate Reports" tab
3. Click "Generate" on Revenue Report card
4. Select date range
5. Click "Generate Report"

**API Request:**
```javascript
POST /api/reports/generate
{
  "type": "revenue",
  "dateFrom": "2025-10-01",
  "dateTo": "2025-10-21"
}
```

**Response:**
```javascript
{
  "success": true,
  "message": "Report generated successfully",
  "data": {
    "reportId": "67160973862670234",
    "reportType": "revenue",
    "dateRange": {
      "startDate": "2025-10-01T00:00:00.000Z",
      "endDate": "2025-10-21T23:59:59.999Z"
    },
    "data": {
      "summary": {
        "totalRecords": 25,
        "totalRevenue": 125000,
        "totalPaid": 100000,
        "totalBalance": 25000,
        "avgBillAmount": 5000
      },
      "dailyData": [...],
      "bills": [...]
    }
  }
}
```

### 2. Download Revenue Report PDF

**Frontend:**
1. Go to "Generated Reports" tab
2. Click "Download" icon on any revenue report
3. PDF downloads automatically

**API Request:**
```javascript
GET /api/reports/:reportId/download
```

**Response:**
- Content-Type: `application/pdf`
- Attachment file: `RPT176097..._Revenue_Report.pdf`

### 3. View/Delete Reports

**View:**
- Click "View" icon to see report details (modal/dialog)

**Delete:**
- Click "Delete" icon
- Confirm deletion
- Report removed from database

## Error Handling

### Attempting to Generate Other Report Types
```javascript
POST /api/reports/generate
{
  "type": "occupancy"  // ❌ Not allowed
}

Response:
{
  "success": false,
  "message": "Only Revenue Report is supported. Please select revenue as the report type."
}
```

### Attempting to Download Non-Revenue Reports
```javascript
GET /api/reports/67160973862670234/download
// If report type is not "Revenue Report"

Response:
{
  "success": false,
  "message": "Only Revenue Report is supported for PDF generation"
}
```

### No Bills in Date Range
If no bills exist for the selected period:
- Summary shows zeros
- Table displays: "No bill data available for the selected period."
- PDF still generates with empty data message

## Database Models Used

### Primary Models
1. **Bill** (`backend/src/models/Bill.js`)
   - billNumber
   - customerDetails (name, email, phone)
   - reservationID (reference)
   - paymentDetails (totalAmount, totalPaid, balanceAmount, paymentStatus)
   - generatedAt (Date)

2. **Hotel** (`backend/src/models/Hotel.js`)
   - name
   - brandName
   - address (street, city, state, country)
   - phone
   - email
   - currency
   - currencySymbol

3. **Report** (`backend/src/models/Report.js`)
   - reportID
   - type
   - title
   - parameters (dateRange)
   - data
   - summary
   - status
   - createdAt
   - generatedBy

## Testing

### Test Revenue Report Generation
1. Ensure bills exist in database for test period
2. Generate report with date range covering bills
3. Verify summary calculations are correct
4. Check PDF download contains all bill data
5. Verify currency displays as Rs. (LKR)

### Test Edge Cases
1. **No Bills:** Select date range with no bills → Empty report
2. **Invalid Report Type:** Try to generate "occupancy" → Error message
3. **Large Dataset:** Generate report with 100+ bills → Only first 25 shown in PDF
4. **Missing Hotel Data:** Delete hotel record → PDF uses defaults

## Benefits of Revenue Report Only

✅ **Simplified UI:** Users see only one relevant report option  
✅ **Focused Data:** All reports use consistent Bill model  
✅ **Accurate Calculations:** Direct from payment records  
✅ **Performance:** No complex aggregations or multiple models  
✅ **Maintenance:** Less code to maintain and test  
✅ **Currency Consistency:** All amounts in LKR (Rs.)  
✅ **PDF Quality:** Professional layout with hotel branding  

## Future Enhancements

If you need to add more report types later:
1. Add new report type to `reportTypes` array in both frontend and backend
2. Create new `generate[ReportType]Data()` function
3. Update switch statement in `generateReport()` function
4. Add table layout in `downloadReport()` PDF generation
5. Update this documentation

## Files Modified

### Frontend
- `frontend/src/components/manager/ReportsCenter.js` (reportTypes array)

### Backend
- `backend/src/controllers/reports.js`:
  - `getReportsData()` - Updated reportTypes list
  - `generateReport()` - Only allows 'revenue' type
  - `generateRevenueReportData()` - Uses Bill model
  - `downloadReport()` - Only generates Revenue Report PDFs

## Support

For issues or questions:
1. Check that bills exist in the database
2. Verify date range includes bill.generatedAt dates
3. Check backend console logs for report generation details
4. Ensure Hotel record exists with currency settings

---

**Last Updated:** October 21, 2025  
**System:** HMS-ESOFT Hotel Management System  
**Report Type:** Revenue Report (Bills-based)
