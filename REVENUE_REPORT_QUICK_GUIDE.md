# Revenue Report - Quick Reference Guide

## ✅ What Changed

### Before
- 6 different report types (Occupancy, Revenue, Customer, Operational, Financial, Maintenance)
- Used Billing model (which may not exist or have data)
- Complex switch statements for different report types

### After
- **1 report type only: Revenue Report**
- **Uses Bill model** (your actual bills with payment data)
- **Simple, focused implementation**

## 🎯 How It Works

### Generate a Revenue Report

1. **Go to:** Reports Center → Generate Reports tab
2. **Click:** "Generate" button on Revenue Report card
3. **Select:** Date range (From Date → To Date)
4. **Click:** "Generate Report"

### What Gets Generated

**Data Source:** All bills from the Bill collection where `generatedAt` is between your selected dates

**Summary Includes:**
- Total Bills Count
- Total Revenue (Rs.)
- Total Paid (Rs.)
- Total Balance (Rs.)
- Average Bill Amount (Rs.)

**Details Include:**
- Bill Number
- Customer Name
- Room Number
- Date
- Total Amount
- Paid Amount
- Balance
- Payment Status

### Download PDF Report

1. **Go to:** Reports Center → Generated Reports tab
2. **Find:** Your report in the list
3. **Click:** Download icon (⬇️)
4. **Get:** Professional PDF with:
   - Hotel header (name, address, contact)
   - Report title and period
   - Summary section
   - Data table with all bills
   - Totals row at bottom
   - Currency in Rs. (LKR)

## 📊 Report Features

### PDF Contains:
```
┌─────────────────────────────────────┐
│         LUX HOTEL                   │
│    Galle, Sri Lanka                 │
│    Tel: XXX | Email: XXX            │
├─────────────────────────────────────┤
│       Revenue Report                │
│  Report ID: RPT17609...             │
│  Period: 1/1/2025 - 1/31/2025       │
├─────────────────────────────────────┤
│         SUMMARY                     │
│  Total Bills: 25                    │
│  Total Revenue: Rs. 125,000.00      │
│  Total Paid: Rs. 100,000.00         │
│  Total Balance: Rs. 25,000.00       │
├─────────────────────────────────────┤
│      DETAILED DATA                  │
│  ┌────┬──────┬────┬────┬──────┐    │
│  │Bill│Cust  │Room│Date│Total │    │
│  ├────┼──────┼────┼────┼──────┤    │
│  │001 │John  │101 │1/15│5,000 │    │
│  │002 │Jane  │102 │1/16│6,000 │    │
│  │... │...   │... │... │...   │    │
│  ├────┴──────┴────┴────┼──────┤    │
│  │           TOTAL     │125,000│   │
│  └─────────────────────┴──────┘    │
└─────────────────────────────────────┘
```

## 🔧 Technical Details

### API Endpoints

**Generate Report:**
```http
POST /api/reports/generate
Content-Type: application/json

{
  "type": "revenue",
  "dateFrom": "2025-10-01",
  "dateTo": "2025-10-21"
}
```

**Download PDF:**
```http
GET /api/reports/:reportId/download
```

**Delete Report:**
```http
DELETE /api/reports/:reportId
```

### Database Query

Reports use this query to fetch bills:
```javascript
Bill.find({
  generatedAt: { 
    $gte: startDate, 
    $lte: endDate 
  }
})
.populate('customerDetails.customer', 'name email phone')
.populate('reservationID', 'roomNumber')
.sort({ generatedAt: 1 })
```

## ⚠️ Important Notes

### Only Revenue Reports Allowed
- Trying to generate other report types → Error message
- All existing reports can be viewed/downloaded
- Only new Revenue reports can be generated

### Bill Data Required
- Reports pull from actual Bill collection
- If no bills exist in date range → Empty report
- PDF still generates with "No data available" message

### Currency
- All amounts display in **Rs. (Sri Lankan Rupee)**
- Format: Rs. X,XXX.XX
- Taken from hotel setup (LKR)

### PDF Limits
- Maximum 25 bills shown per report
- If more bills exist, only first 25 appear
- Summary includes ALL bills, table shows first 25

## 🐛 Troubleshooting

### Report Shows Zero/Empty
**Problem:** No bills in selected date range  
**Solution:** 
- Check bills exist in database
- Verify `generatedAt` dates fall within range
- Try wider date range

### PDF Not Downloading
**Problem:** Download fails  
**Solution:**
- Check report exists in database
- Verify report type is "Revenue Report"
- Check browser popup blocker

### Currency Shows $ Instead of Rs.
**Problem:** Currency not set correctly  
**Solution:**
- Check hotel setup has currency = "LKR"
- Verify currencySymbol = "Rs."
- Restart backend after hotel update

### "Only Revenue Report Supported" Error
**Problem:** Trying to generate other report types  
**Solution:**
- System only supports Revenue Report now
- Use type: "revenue" in API requests
- Use Revenue Report card in frontend

## 📁 Files Modified

**Frontend:**
- `frontend/src/components/manager/ReportsCenter.js`

**Backend:**
- `backend/src/controllers/reports.js`

**Documentation:**
- `REVENUE_REPORT_ONLY.md` (detailed guide)
- `REVENUE_REPORT_QUICK_GUIDE.md` (this file)

## 🎓 Quick Start

1. Make sure you have bills in your database
2. Go to Reports Center
3. Click "Generate Reports" tab
4. Click "Generate" on Revenue Report
5. Select last 30 days
6. Click "Generate Report"
7. Go to "Generated Reports" tab
8. Click Download icon
9. Open PDF

Done! You now have a professional revenue report with all your bill data.

---

**Need More Details?** See `REVENUE_REPORT_ONLY.md` for comprehensive documentation.
