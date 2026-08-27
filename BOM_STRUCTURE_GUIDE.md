# 📦 BOM TABLE STRUCTURE & SETUP GUIDE

**Last Updated:** August 19, 2026

---

## 📋 BOM Table Overview

**Table Name:** `bomorc` (Bill of Materials)

**Purpose:** Menyimpan struktur material/komponen yang diperlukan untuk setiap mesin

**Usage:** Dashboard query material dari BOM untuk menampilkan "IN BUILDING" stock

---

## 🗄️ BOM Table Columns

| Column | Type | Key | Description |
|--------|------|-----|-------------|
| `recid` | int | PK | Record ID |
| `parent` | varchar | | Parent machine code (RTB01, RTC02, dll) |
| `alt` | varchar | | Alternate code |
| `rev` | varchar | | Revision |
| `seq` | int | | Sequence/order |
| `child` | varchar | | Child material code (MAT001, MAT002, dll) |
| `qty` | decimal | | Quantity required |
| `item_type` | varchar | | Item type |
| `uom` | varchar | | Unit of Measure (kg, pcs, m, dll) |
| `lastupdt` | datetime | | Last update timestamp |
| `flag` | varchar | | Flag status |
| `die_number` | varchar | | Die/mold number |

---

## 📝 Example BOM Data

Untuk Mesin RTB01, diperlukan materials:

```sql
INSERT INTO bomorc (recid, parent, alt, rev, seq, child, qty, item_type, uom, flag, die_number) VALUES
(1, 'RTB01', 'A', '1', 1, 'MAT001', 25.5, 'RUBBER', 'kg', 'A', NULL),
(2, 'RTB01', 'A', '1', 2, 'MAT002', 15.3, 'COMPOUND', 'kg', 'A', NULL),
(3, 'RTB01', 'A', '1', 3, 'MAT004', 6.8, 'ADDITIVE', 'kg', 'A', NULL),

(4, 'RTB02', 'A', '1', 1, 'MAT001', 30.0, 'RUBBER', 'kg', 'A', NULL),
(5, 'RTB02', 'A', '1', 2, 'MAT002', 18.5, 'COMPOUND', 'kg', 'A', NULL),

(6, 'RTC01', 'A', '1', 1, 'MAT001', 20.0, 'RUBBER', 'kg', 'A', NULL),
(7, 'RTC01', 'A', '1', 2, 'MAT003', 12.0, 'OIL', 'kg', 'A', NULL),

-- Tambah untuk mesin lain sesuai kebutuhan
```

---

## 🔄 How Backend Queries BOM

### Current Query (server.ts):

```typescript
const [bomData] = await db.query(`
  SELECT 
    child as name,
    qty as current,
    qty * 1.5 as max,
    COALESCE(uom, 'kg') as unit
  FROM bomorc
  WHERE parent = ?
  ORDER BY seq
`, [machine.code]);
```

**Explanation:**
- `child` → Material name (MAT001, MAT002)
- `qty` → Current/required quantity
- `qty * 1.5` → Calculated max (1.5x dari qty)
- `uom` → Unit of measure
- `WHERE parent = ?` → Get materials untuk specific machine
- `ORDER BY seq` → Sort by sequence

---

## 📊 Frontend Display Result

**For RTB01:**

```
IN BUILDING
├─ MAT001: 25 / 38 kg (66%)
├─ MAT002: 15 / 23 kg (65%)
└─ MAT004: 7 / 10 kg (70%)
```

---

## 🛠️ Setup Instructions

### **Step 1: Populate BOM Table**

```sql
-- Clear existing data (if any)
DELETE FROM bomorc;

-- Insert sample data untuk semua machines
INSERT INTO bomorc (parent, alt, rev, seq, child, qty, item_type, uom, flag) VALUES

-- RTB01 (Banbury Mixer - Building)
('RTB01', 'A', '1', 1, 'MAT001', 25.5, 'RUBBER', 'kg', 'A'),
('RTB01', 'A', '1', 2, 'MAT002', 15.3, 'COMPOUND', 'kg', 'A'),
('RTB01', 'A', '1', 3, 'MAT004', 6.8, 'ADDITIVE', 'kg', 'A'),

-- RTB02 (Extruder L - Building)
('RTB02', 'A', '1', 1, 'MAT001', 30.0, 'RUBBER', 'kg', 'A'),
('RTB02', 'A', '1', 2, 'MAT002', 18.5, 'COMPOUND', 'kg', 'A'),

-- RTB03 (Extruder R - Building)
('RTB03', 'A', '1', 1, 'MAT001', 28.0, 'RUBBER', 'kg', 'A'),
('RTB03', 'A', '1', 2, 'MAT002', 17.0, 'COMPOUND', 'kg', 'A'),

-- RTC01 (Curing Press - Curing)
('RTC01', 'A', '1', 1, 'MAT001', 20.0, 'RUBBER', 'kg', 'A'),
('RTC01', 'A', '1', 2, 'MAT003', 12.0, 'OIL', 'kg', 'A'),

-- RTC02 (Curing Press - Curing)
('RTC02', 'A', '1', 1, 'MAT001', 20.5, 'RUBBER', 'kg', 'A'),
('RTC02', 'A', '1', 2, 'MAT003', 11.5, 'OIL', 'kg', 'A'),

-- RTC03 (Curing Press - Curing)
('RTC03', 'A', '1', 1, 'MAT001', 19.5, 'RUBBER', 'kg', 'A'),
('RTC03', 'A', '1', 2, 'MAT003', 11.0, 'OIL', 'kg', 'A'),

-- RTA01 (Material 1)
('RTA01', 'A', '1', 1, 'MAT005', 50.0, 'MATERIAL', 'kg', 'A'),

-- RTA02 (Material 1)
('RTA02', 'A', '1', 1, 'MAT005', 50.0, 'MATERIAL', 'kg', 'A'),

-- RTA03 (Material 1)
('RTA03', 'A', '1', 1, 'MAT005', 50.0, 'MATERIAL', 'kg', 'A'),

-- RTA04 (Material 1)
('RTA04', 'A', '1', 1, 'MAT005', 50.0, 'MATERIAL', 'kg', 'A');
```

### **Step 2: Verify Data**

```sql
SELECT * FROM bomorc WHERE parent = 'RTB01';
```

Expected output:
```
recid | parent | seq | child   | qty   | uom
------|--------|-----|---------|-------|-----
1     | RTB01  | 1   | MAT001  | 25.5  | kg
2     | RTB01  | 2   | MAT002  | 15.3  | kg
3     | RTB01  | 3   | MAT004  | 6.8   | kg
```

### **Step 3: Restart Backend**

```bash
cd backend
npm run start
```

### **Step 4: Test API**

```bash
curl http://localhost:5000/api/machines | jq '.[0].inBuilding'
```

Expected output:
```json
[
  { "name": "MAT001", "current": 25, "max": 38, "unit": "kg" },
  { "name": "MAT002", "current": 15, "max": 23, "unit": "kg" },
  { "name": "MAT004", "current": 7, "max": 10, "unit": "kg" }
]
```

---

## 🔧 Backend Logic Explanation

### Current Implementation (server.ts):

```typescript
// Query BOM untuk material requirements
const [bomData] = await db.query(`
  SELECT 
    child as name,           // Material code
    qty as current,          // Required quantity
    qty * 1.5 as max,        // Max = 1.5x required
    COALESCE(uom, 'kg') as unit
  FROM bomorc
  WHERE parent = ?           // Get for specific machine
  ORDER BY seq               // Order by sequence
`, [machine.code]);

// Transform untuk frontend
const inBuilding = (bomData as any[])
  .filter(item => item.current > 0)
  .map((item) => ({
    name: item.name,
    current: Math.round(item.current),
    max: Math.round(item.max),
    unit: item.unit || "kg",
  }));
```

### Data Flow:

```
BOM Table
├─ recid: 1
├─ parent: RTB01 (machine code)
├─ child: MAT001 (material)
├─ qty: 25.5 (required quantity)
└─ uom: kg
    ↓
Backend Query:
├─ SELECT child, qty, qty*1.5 as max
├─ WHERE parent = 'RTB01'
    ↓
Transform:
├─ name: "MAT001"
├─ current: 25
├─ max: 38 (25 * 1.5)
├─ unit: "kg"
    ↓
Frontend Display:
├─ MAT001: 25 / 38 kg (66%)
```

---

## 📌 Important Notes

### **1. Max Value Calculation:**
Current: `max = qty * 1.5`

**If you want different calculation:**
- Add `max_qty` column to bomorc
- Or use different multiplier

### **2. Unit of Measure:**
- Default: 'kg'
- From BOM: Use uom column
- Can be: kg, pcs, m, l, etc.

### **3. Filtering:**
Current query shows all materials where `qty > 0`

**To filter active only:**
```sql
AND flag = 'A'  -- Active items only
```

### **4. Multiple Versions:**
BOM supports `alt` (alternate) and `rev` (revision)

**Current query uses all revisions**

**To use specific revision:**
```sql
WHERE parent = ? AND rev = ?
```

---

## ✅ Checklist

- [ ] BOM table populated dengan data
- [ ] Backend restarted
- [ ] Frontend showing stock dari BOM
- [ ] All machines showing materials
- [ ] Stock percentage calculating correctly
- [ ] Unit of measure displaying correctly

---

## 🚀 Next Steps

1. Populate BOM table dengan data lengkap
2. Restart backend
3. Test dashboard
4. Verify stock displaying correctly
5. (Optional) Add IN STORAGE dari table lain

---

**Status:** ✅ Ready to implement
**Created:** August 19, 2026
