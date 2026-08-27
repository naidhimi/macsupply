# 📦 BOM Implementation - Stock Material dari BOM Table

**Updated:** August 19, 2026
**Status:** Ready to implement

---

## 🎯 Change Summary

**Before:** Stock dari `txnmtl` table
**After:** Stock dari `bomorc` (BOM) table

**Reason:** BOM adalah struktur sebenarnya dari material yang diperlukan per machine

---

## 📋 What Changed

### **Backend (server.ts):**

**Old Query:**
```typescript
SELECT text as name, qty as current
FROM txnmtl
WHERE mcn = ? AND fl_status != 'C'
```

**New Query:**
```typescript
SELECT child as name, qty as current, qty * 1.5 as max
FROM bomorc
WHERE parent = ?
ORDER BY seq
```

### **Benefits:**
- ✅ Stock dari BOM (structure of materials)
- ✅ Not from transactions (txnmtl)
- ✅ More accurate for "IN BUILDING" materials
- ✅ Better represents required materials per machine

---

## 🚀 Implementation Steps

### **Step 1: Insert BOM Data (You need to do this)**

Run SQL from `SAMPLE_BOM_INSERT.sql`:

```bash
# Option A: Via MySQL CLI
mysql -u root -p macsupply < SAMPLE_BOM_INSERT.sql

# Option B: Via MySQL Workbench
# Copy & paste SQL into query editor and execute

# Option C: Via DBeaver
# Copy & paste SQL into query editor and execute
```

### **Step 2: Verify Data Inserted**

```sql
SELECT COUNT(*) FROM bomorc;
-- Should show: 25 rows (or similar)

SELECT * FROM bomorc WHERE parent = 'RTB01' LIMIT 3;
-- Should show 3 materials for RTB01
```

### **Step 3: Backend Already Updated ✅**

Backend code sudah updated di `backend/src/server.ts` untuk query dari BOM.

### **Step 4: Restart Backend**

```bash
cd backend
npm run start
```

### **Step 5: Test API**

```bash
# Test 1: Check machines endpoint
curl http://localhost:5000/api/machines

# Test 2: Check first machine has inBuilding data
curl http://localhost:5000/api/machines | jq '.[0]'
```

Expected response:
```json
{
  "id": "1",
  "code": "RTB01",
  "sku": "RB300",
  "inBuilding": [
    { "name": "MAT001", "current": 25, "max": 38, "unit": "kg" },
    { "name": "MAT002", "current": 15, "max": 23, "unit": "kg" },
    { "name": "MAT004", "current": 7, "max": 10, "unit": "kg" }
  ]
}
```

### **Step 6: Refresh Browser**

```
1. Open: http://localhost:5173
2. Ctrl+Shift+R (hard refresh)
3. See materials in dashboard
```

---

## 📊 BOM Table Structure

**Table:** `bomorc`

| Column | Type | Example |
|--------|------|---------|
| `recid` | int | 1, 2, 3 |
| `parent` | varchar | RTB01, RTB02, RTC01 |
| `child` | varchar | MAT001, MAT002, MAT003 |
| `qty` | decimal | 25.5, 15.3, 6.8 |
| `uom` | varchar | kg, pcs, m |
| `seq` | int | 1, 2, 3 (order) |
| `flag` | varchar | A (active) |

---

## 📈 Data Flow

```
Step 1: SQL Insert
├─ BOM data inserted into bomorc
├─ Each row: parent machine + child material + qty
└─ Example: RTB01 requires 25.5kg MAT001

Step 2: Backend Query
├─ GET /api/machines
├─ For each machine
├─ SELECT FROM bomorc WHERE parent = machine.code
└─ Get materials required for that machine

Step 3: Backend Transform
├─ Convert qty to current
├─ Calculate max = qty * 1.5
├─ Create inBuilding array
└─ Return to frontend

Step 4: Frontend Display
├─ Receive machines with inBuilding
├─ Calculate percentage = current / max * 100
├─ Display: "MAT001: 25 / 38 kg (66%)"
└─ Show progress bar
```

---

## 🔍 Sample BOM Data Included

File: `SAMPLE_BOM_INSERT.sql`

Contains BOM for all 10 machines:
- RTB01, RTB02, RTB03 (Building)
- RTC01, RTC02, RTC03 (Curing)
- RTA01, RTA02, RTA03, RTA04 (Material 1)

**Total: 25 BOM records**

---

## ✅ Checklist

- [ ] Read `BOM_STRUCTURE_GUIDE.md`
- [ ] Understand BOM table structure
- [ ] Insert SQL from `SAMPLE_BOM_INSERT.sql`
- [ ] Verify data in MySQL: `SELECT COUNT(*) FROM bomorc`
- [ ] Restart backend: `npm run start`
- [ ] Test API: `curl http://localhost:5000/api/machines`
- [ ] Refresh frontend: `http://localhost:5173` (Ctrl+Shift+R)
- [ ] See materials displaying on dashboard

---

## 🎯 Expected Result After Implementation

**Dashboard Machine Card:**

```
RTB01
├─ SKU: RB300
├─ Status: Running
│
├─ IN BUILDING (3 materials)
│ ├─ MAT001: 25 / 38 kg ████████░ 66%
│ ├─ MAT002: 15 / 23 kg ████████░ 65%
│ └─ MAT004: 7 / 10 kg  ███████░░ 70%
│
└─ Overall: 66% (minimum stock level)
```

---

## 🔧 If You Want Different Calculations

### **Option 1: Different Max Multiplier**

Current: `max = qty * 1.5`

Change in server.ts:
```typescript
max: Math.round(qty * 2.0)   // Change to 2x
// or
max: Math.round(qty * 1.2)   // Change to 1.2x
```

### **Option 2: Max from Column**

If BOM has separate `max_qty` column:

```typescript
SELECT 
  child as name,
  qty as current,
  max_qty as max          // From column instead
FROM bomorc
WHERE parent = ?
```

### **Option 3: Add Actual Stock**

Join with inventory/stock table:

```sql
SELECT 
  b.child as name,
  b.qty as required,
  COALESCE(s.current, 0) as current,
  b.qty * 1.5 as max
FROM bomorc b
LEFT JOIN stock_table s ON s.material = b.child
WHERE b.parent = ?
```

---

## 📝 Files Reference

- **Backend Code:** `backend/src/server.ts` (already updated ✅)
- **BOM Insert SQL:** `SAMPLE_BOM_INSERT.sql` (ready to run)
- **Guide:** `BOM_STRUCTURE_GUIDE.md` (detailed explanation)
- **This File:** `BOM_IMPLEMENTATION_STEPS.md` (step-by-step instructions)

---

## 🚀 Next Actions

1. **Insert BOM data** using SQL file
2. **Restart backend**
3. **Test and verify** materials displaying
4. **Optional:** Customize calculations if needed

---

## 📞 Summary

✅ Backend updated to query BOM
✅ SQL sample data ready
✅ Documentation complete
❌ You need to: Insert BOM data into database

**Once you insert the data, everything should work automatically!**

---

**Status:** 🟢 READY TO GO
**Created:** August 19, 2026 - 11:30 AM
