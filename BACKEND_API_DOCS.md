# MacSupply Backend API Documentation

## Overview
Backend API untuk MacSupply Dashboard yang mengambil data dari MySQL database dan menyajikannya ke frontend.

## Database Configuration
```typescript
// File: backend/src/db.ts
Database: macsupply
Host: localhost
Port: 3306
User: root
Password: Fahimi123.
```

## Tabel Database yang Digunakan

### 1. **mastermcn** (Mesin/Machine)
Tabel utama untuk data mesin yang diproduksi
```
Columns:
- recid (int, PK) - ID mesin
- process (varchar) - Group process (RTB, RTC, RTE, dll)
- type (varchar) - Tipe mesin
- mcn (varchar) - Kode mesin (RTB01, RTB02, dll)
- mcnside (varchar) - Side info (L/R)

Rows: 10 mesin
```

### 2. **master_matl** (Material Master)
Data master material/barang
```
Columns:
- id (int, PK)
- item_code (varchar) - Kode barang
- process (varchar) - Process terkait

Rows: 0 (kosong)
```

### 3. **txnmtl** (Transaction Material)
Transaksi/pergerakan material antar mesin
```
Columns:
- recid (bigint, PK)
- txnkey (varchar)
- parent (varchar)
- text (varchar) - Deskripsi barang
- qty (decimal) - Jumlah
- fl_status (varchar) - Status
- txndate (varchar) - Tanggal transaksi
- mcn (varchar) - Mesin terkait
- status (varchar) - Status transaksi

Rows: 0 (kosong)
```

### 4. **monitor** (Monitoring Data)
Data monitoring produksi
```
Columns:
- recid (int)
- bc_entried (varchar, PK)
- bld_date (varchar)
- bld_mcn01, bld_mcn02 (varchar)
- cur_mcn (varchar) - Current mesin
- status (varchar, PK) - Status
- lastUpdate (varchar)
... dan kolom lainnya

Rows: 0 (kosong)
```

### 5. **mcstop** (Machine Stop Log)
Log ketika mesin berhenti
```
Columns:
- recid (int, PK)
- reason (varchar) - Alasan stop
- tstart, tstop (varchar) - Waktu mulai/stop
- mcn (varchar) - Mesin
- status (varchar) - Status

Rows: 0 (kosong)
```

### 6. **bomorc** (Bill of Materials)
Struktur BOM untuk produk
```
Columns:
- recid (int, PK)
- parent (char)
- child (char)
- qty (decimal)
- uom (char) - Unit of Measure
- item_type (char)

Rows: 0 (kosong)
```

### 7. **schppc** (Schedule/Planning)
Schedule produksi/perencanaan
```
Columns:
- recid (int, PK)
- tanggal (varchar)
- shift (varchar)
- mcn (varchar)
- qtysch (int) - Qty scheduled
- mcngrp (varchar)

Rows: 0 (kosong)
```

---

## API Endpoints

### 1. **GET /** - Health Check
```
URL: http://localhost:5000/
Response:
{
  "message": "MacSupply Backend Running"
}
```

### 2. **GET /api/test-db** - Test Database Connection
```
URL: http://localhost:5000/api/test-db
Response (Success):
{
  "success": true,
  "message": "MySQL berhasil terhubung",
  "data": [{ "connected": 1 }]
}

Response (Error):
{
  "success": false,
  "message": "MySQL gagal terhubung"
}
```

### 3. **GET /api/machines** - Get All Machines ⭐ UTAMA
```
URL: http://localhost:5000/api/machines
Method: GET
Response:
{
  "success": true,
  "count": 10,
  "data": [
    {
      "id": "1",
      "code": "RTB01",
      "name": "RTB L",
      "type": "RTB",
      "status": "running",
      "groupCode": "RTB",
      "sku": "SKU-00001",
      "priority": "REGULAR",
      "inBuilding": [],
      "inStorage": []
    },
    ...
  ]
}

Transform dari database:
- recid → id
- process → groupCode
- mcn → code
- Tambah default values untuk status, priority
- inBuilding & inStorage dari tabel lain (txnmtl/monitor)
```

### 4. **GET /api/materials** - Get All Materials
```
URL: http://localhost:5000/api/materials
Method: GET
Response:
{
  "success": true,
  "count": 0,
  "data": []
}

Kolom: id, item_code, process
```

### 5. **GET /api/transactions** - Get Material Transactions
```
URL: http://localhost:5000/api/transactions
Method: GET
Response:
{
  "success": true,
  "count": 0,
  "data": []
}

Query: SELECT * FROM txnmtl ORDER BY txndate DESC LIMIT 100
```

### 6. **GET /api/monitor** - Get Monitor Data
```
URL: http://localhost:5000/api/monitor
Method: GET
Response:
{
  "success": true,
  "count": 0,
  "data": []
}

Query: SELECT ... FROM monitor ORDER BY lastUpdate DESC LIMIT 50
```

### 7. **GET /api/machine/:id** - Get Machine Detail
```
URL: http://localhost:5000/api/machine/1
Method: GET
Response (Success):
{
  "success": true,
  "data": {
    "id": 1,
    "groupCode": "RTB",
    "type": "RTB",
    "code": "RTB01",
    "sideInfo": "L",
    "transactions": [
      {
        "text": "...",
        "qty": 123,
        "txndate": "...",
        "status": "..."
      },
      ...
    ]
  }
}

Response (Not Found):
{
  "success": false,
  "message": "Mesin tidak ditemukan"
}

Query: 
- GET mesin dari mastermcn WHERE recid = ?
- GET transaksi dari txnmtl WHERE mcn = ? LIMIT 20
```

---

## Frontend Integration

### Machine Service (src/services/machine.service.ts)
```typescript
// Fetch semua mesin
const machines = await getMachines();

// Setiap mesin ditransform ke format Machine interface:
{
  id: string
  code: string
  name: string
  type: string
  status: "running" | "stopped" | "maintenance"
  groupCode: string
  sku: string
  priority: "PRIORITY" | "REGULAR" | "BO"
  inBuilding: Material[]
  inStorage: Material[]
}
```

### Axios Configuration (src/services/api.ts)
```typescript
const api = axios.create({
  baseURL: "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});
```

---

## Data Flow

```
Frontend (React)
    ↓
Axios API Call
    ↓
Backend (Express.js)
    ↓
MySQL Database (7 Tabel)
    ↓
Query & Transform
    ↓
JSON Response
    ↓
Frontend Components
```

---

## Fitur yang Tersedia

✅ **Implemented**:
- Get all machines dari mastermcn (10 data)
- Transform data ke format yang sesuai
- Test DB connection
- Health check endpoint

⏳ **Ready untuk Development**:
- Integrate master_matl (material master)
- Integrate txnmtl (stock levels)
- Real-time monitoring dengan monitor tabel
- Machine stop tracking dari mcstop

---

## Error Handling

```typescript
// Database Error
{
  "success": false,
  "message": "Gagal mengambil data..."
}

// Not Found (404)
{
  "success": false,
  "message": "Mesin tidak ditemukan"
}
```

---

## Testing APIs

### Menggunakan Postman/curl:
```bash
# Test connection
curl http://localhost:5000/api/test-db

# Get machines
curl http://localhost:5000/api/machines

# Get machine detail
curl http://localhost:5000/api/machine/1
```

---

## Development Notes

1. **Current Status**: Frontend sudah berhasil mengambil 10 mesin dari database
2. **Data yang Kosong**: txnmtl, monitor, master_matl belum diisi data
3. **Konfigurasi Database**: Sudah fix di backend/src/db.ts
4. **Login**: Sudah dihapus, langsung ke dashboard
5. **Default Values**: Status='running', priority='REGULAR' (bisa disesuaikan)

---

## Langkah Selanjutnya

1. ✅ Hapus login system
2. ✅ Koneksi ke MySQL database
3. ✅ Query dari mastermcn (10 mesin)
4. ⏳ Tambahkan data stock ke inBuilding/inStorage dari txnmtl
5. ⏳ Implementasi machine detail dengan transaction history
6. ⏳ Real-time monitoring dari monitor tabel
