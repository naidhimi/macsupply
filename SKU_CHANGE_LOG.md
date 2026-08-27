# 📝 SKU Format Change Log

**Date:** August 18, 2026
**Status:** ✅ COMPLETED

## Summary

Format SKU telah diubah dari format numerik `SKU-00001` menjadi format yang lebih meaningful berdasarkan process group dan size.

## Format SKU Baru

### Pattern: `R[LETTER][SIZE]`

Contoh:
- `RA300` - Process RTA, Size 300
- `RB300` - Process RTB, Size 300
- `RB310` - Process RTB, Size 310
- `RC300` - Process RTC, Size 300

### Mapping Reference

#### Process Group → Letter Code
| MCN | Process | Letter | SKU Example |
|-----|---------|--------|-------------|
| RTA01 | RTA | A | RA300 |
| RTA02 | RTA | A | RA310 |
| RTA03 | RTA | A | RA320 |
| RTB01 | RTB | B | RB300 |
| RTB02 | RTB | B | RB310 |
| RTB03 | RTB | B | RB320 |
| RTC01 | RTC | C | RC300 |
| RTC02 | RTC | C | RC310 |
| RTC03 | RTC | C | RC320 |
| RTE01 | RTE | E | RE300 |
| RTL01 | RTL | L | RL300 |
| RBG01 | RBG | G | RG300 |
| RBF01 | RBF | F | RF300 |
| RSC01 | RSC | C | RC300 |

#### Machine Number → Size
| MCN Number | Size Code |
|------------|-----------|
| 01 | 300 |
| 02 | 310 |
| 03 | 320 |
| 04 | 300 |
| 05 | 310 |
| 06 | 320 |

## Changes Made

### Backend (server.ts)
✅ Updated `/api/machines` endpoint to generate new SKU format
- Maps process group to letter code
- Maps machine number to size
- Generates SKU in format `R[LETTER][SIZE]`

**Example transformation:**
```
Database: MCN = "RTB02", process = "RTB"
↓
API Response: sku = "RB310"

Database: MCN = "RTA01", process = "RTA"
↓
API Response: sku = "RA300"
```

### Frontend (No changes needed)
✅ Display component automatically uses new SKU format from API
- `MachineMonitoringCard.tsx` displays `machine.sku` as-is
- `MachineCard.tsx` displays `machine.sku` as-is
- No additional frontend changes required

## API Response Example

**Before:**
```json
{
  "id": "1",
  "code": "RTB01",
  "sku": "SKU-00001",
  "groupCode": "RTB"
}
```

**After:**
```json
{
  "id": "1",
  "code": "RTB01",
  "sku": "RB300",
  "groupCode": "RTB"
}
```

## Testing Status

✅ Backend API tested - SKU generation working correctly
```
GET /api/machines
RTB01 → RB300 ✅
RTB02 → RB310 ✅
RTB03 → RB320 ✅
RTC01 → RC300 ✅
RTA01 → RA300 ✅
```

## How to Use

### Start Backend Server
```bash
cd backend
npm run start
```

### Start Frontend Dev Server
```bash
npm run dev
```

### API Endpoint
```
GET http://localhost:5000/api/machines
```

Returns list of machines with new SKU format.

## Future Enhancements

### Option: Dynamic Size from Database
If you want sizes to be dynamic from `schppc` table instead of hardcoded:

1. Modify `/api/machines` to JOIN with `schppc` table
2. Get size directly from database
3. Generate SKU dynamically based on database data

**Example:**
```sql
SELECT m.mcn, m.process, s.size
FROM mastermcn m
LEFT JOIN schppc s ON m.mcn = s.mcn
```

### Option: Custom SKU Rules
If you want more complex SKU generation:
- Add column `sku_prefix` to `mastermcn` table
- Add column `sku_mapping` to store custom rules
- Update API to use database-driven SKU generation

## Rollback Instructions

If you need to revert to old format `SKU-00001`:

**File: backend/src/server.ts**
```typescript
// Line ~38: Change from
sku: sku, // R[LETTER][SIZE] format

// Back to:
sku: `SKU-${String(machine.id).padStart(5, "0")}`, // SKU-XXXXX format
```

Then restart backend server.

---

**Status:** ✅ Implemented & Tested
**Last Updated:** August 18, 2026
