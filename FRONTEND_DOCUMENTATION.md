# MacSupply Frontend Documentation

Dokumentasi lengkap untuk frontend React TypeScript aplikasi MacSupply Dashboard.

---

## 📚 Daftar Isi

1. [Project Structure](#project-structure)
2. [Teknologi yang Digunakan](#teknologi-yang-digunakan)
3. [Entry Point & Setup](#entry-point--setup)
4. [Context API (State Management)](#context-api-state-management)
5. [Pages (Halaman)](#pages-halaman)
6. [Components (Komponen Reusable)](#components-komponen-reusable)
7. [Services (API Integration)](#services-api-integration)
8. [Utilities (Helper Functions)](#utilities-helper-functions)
9. [Types & Interfaces](#types--interfaces)
10. [Styling](#styling)
11. [Data Flow Diagram](#data-flow-diagram)

---

## Project Structure

```
src/
├── main.tsx                    # Entry point aplikasi
├── App.tsx                     # Root component dengan routing
├── index.css                   # Global styles
│
├── context/                    # React Context untuk state management
│   ├── AuthContext.tsx         # Auth context (dihapus)
│   ├── AuthProvider.tsx        # Auth provider (tidak dipakai)
│   └── ThemeContext.tsx        # Dark/Light mode context
│
├── pages/                      # Halaman-halaman aplikasi
│   ├── Dashboard.tsx           # Halaman list mesin
│   ├── login/
│   │   └── Login.tsx           # Login page (tidak dipakai)
│   └── MachineDetail/
│       └── MachineDetail.tsx   # Detail halaman mesin
│
├── components/                 # Komponen reusable
│   ├── Header.tsx              # Header dengan logo & theme toggle
│   ├── MachineCategory.tsx     # Category navigation buttons
│   ├── cards/
│   │   ├── MachineMonitoringCard.tsx   # Machine card component
│   │   ├── MachineCard.tsx
│   │   ├── MaterialCard.tsx
│   │   └── StatusCard.tsx              # Status summary card
│   ├── common/                 # Common UI components
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── EmptyState.tsx
│   │   ├── Loading.tsx
│   │   ├── ProgressBar.tsx
│   │   └── searchbar.tsx
│   ├── charts/
│   │   └── UsageChart.tsx
│   ├── monitoring/
│   │   ├── MachineSelector.tsx
│   │   ├── MaterialList.tsx
│   │   ├── StorageList.tsx
│   │   └── SummaryPanel.tsx
│   ├── navbar/
│   │   ├── Navbar.tsx
│   │   └── UserMenu.tsx
│   └── styles/                 # Component-specific styles
│
├── services/                   # API calls & external services
│   ├── api.ts                  # Axios configuration
│   ├── machine.service.ts      # Machine API calls
│   ├── material.service.ts
│   ├── auth.service.ts
│   └── report.service.ts
│
├── utils/                      # Utility/helper functions
│   └── inventoryUtils.ts       # Stock calculation functions
│
├── types/                      # TypeScript interfaces
│   └── inventory.ts            # Machine, Material types
│
├── data/                       # Mock data (tidak dipakai)
│   ├── mockData.ts
│   ├── materialDummy.ts
│   └── userDummy.ts
│
├── hooks/                      # Custom React hooks
│   ├── useAuth.ts
│   ├── useFetch.ts
│   └── useMachine.ts
│
├── layouts/                    # Layout components
│   ├── AuthLayout.tsx
│   └── DashboardLayout.tsx
│
└── styles/                     # Global & page styles
    ├── theme.css
    ├── Dashboard.css
    ├── Header.css
    └── ...
```

---

## Teknologi yang Digunakan

| Teknologi | Versi | Fungsi |
|-----------|-------|--------|
| React | 19.2.8 | UI Library |
| TypeScript | 6.0.2 | Type-safe development |
| React Router | 7.18.2 | Client-side routing |
| Vite | 8.2.0 | Build tool & dev server |
| Axios | 1.19.0 | HTTP client |
| Lucide React | 1.29.0 | Icon library |
| Framer Motion | 13.0.0 | Animation library |
| CSS3 | - | Styling |

---

## Entry Point & Setup

### main.tsx
```typescript
// File: src/main.tsx
// Fungsi: Bootstrap aplikasi React

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/theme.css'
import App from './App.tsx'

// Render root component ke DOM element dengan id="root"
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

**Penjelasan:**
- `createRoot()`: Create React root untuk rendering
- `StrictMode`: Development wrapper untuk melihat potential issues
- Import CSS global dan theme

---

## Context API (State Management)

### ThemeContext.tsx
```typescript
// File: src/context/ThemeContext.tsx
// Fungsi: Manage dark/light mode theme

import { createContext, useState, useContext, type ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // State untuk theme (default: light)
  const [theme, setTheme] = useState<Theme>(() => {
    // Cek localStorage saat mount
    const saved = localStorage.getItem('theme') as Theme | null;
    return saved || 'light';
  });

  // Toggle theme function
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {/* Apply theme class ke wrapper div */}
      <div className={`theme-${theme}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

// Custom hook untuk menggunakan theme
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
```

**Penjelasan:**
- Context untuk manage theme state
- Persist theme ke localStorage
- `useTheme()` hook untuk access theme di components

---

## Pages (Halaman)

### Dashboard.tsx
```typescript
// File: src/pages/Dashboard.tsx
// Fungsi: Halaman utama - list semua mesin dengan filter

// STATE MANAGEMENT
const [machines, setMachines] = useState<Machine[]>([]);     // List mesin
const [loading, setLoading] = useState(true);                // Loading state
const [searchQuery, setSearchQuery] = useState("");          // Search query
const [statusFilter, setStatusFilter] = useState(null);      // Status filter
const [categoryFilter, setCategoryFilter] = useState(null);  // Category filter

// FETCH DATA - useEffect hook
useEffect(() => {
  const loadMachines = async () => {
    try {
      const data = await getMachines();  // Call API
      setMachines(data);
    } catch (err) {
      setError("Gagal memuat data mesin");
    } finally {
      setLoading(false);
    }
  };
  loadMachines();
}, []);

// FILTERING LOGIC
const filteredMachines = machines.filter((machine) => {
  // 1. Search filter
  const matchesSearch = machine.name.toLowerCase().includes(searchQuery);
  
  // 2. Category filter
  const groupCodes = getCategoryGroupCodes(categoryFilter);
  const matchesCategory = !groupCodes || groupCodes.includes(machine.groupCode);
  
  // 3. Status filter
  const machineStatus = getMachineStockStatus(machine);
  
  return matchesSearch && matchesCategory && matchStatus;
});

// STATUS SUMMARY
const statusSummary = {
  total: machines.length,
  critical: machines.filter(m => getMachineStockStatus(m).label === "CRITICAL").length,
  lowStock: machines.filter(m => getMachineStockStatus(m).label === "LOW STOCK").length,
  available: machines.filter(m => getMachineStockStatus(m).label === "AVAILABLE").length,
};
```

**Fitur:**
- ✅ Fetch data mesin dari API
- ✅ Real-time search
- ✅ Filter by status & category
- ✅ Navigate ke detail mesin
- ✅ Loading & error states

---

### MachineDetail.tsx
```typescript
// File: src/pages/MachineDetail/MachineDetail.tsx
// Fungsi: Halaman detail satu mesin

// STATE
const [machines, setMachines] = useState<Machine[]>([]);
const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
const [isDropdownOpen, setIsDropdownOpen] = useState(false);

// FETCH dari URL parameter
useEffect(() => {
  const { id } = useParams();
  const machine = machines.find(m => m.id === id);
  if (machine) {
    setSelectedMachine(machine);
  }
}, [id]);

// NAVIGATION
const goToPrevMachine = () => {
  const prevIndex = currentIndex > 0 ? currentIndex - 1 : machines.length - 1;
  navigate(`/machine/${machines[prevIndex].id}`);
};

const goToNextMachine = () => {
  const nextIndex = currentIndex < machines.length - 1 ? currentIndex + 1 : 0;
  navigate(`/machine/${machines[nextIndex].id}`);
};
```

**Fitur:**
- ✅ Lihat detail mesin tertentu
- ✅ Prev/Next navigation antar mesin
- ✅ Dropdown selection semua mesin
- ✅ Tampilkan material in building & storage

---

## Components (Komponen Reusable)

### Header.tsx
```typescript
// File: src/components/Header.tsx
// Fungsi: Header dengan logo dan theme toggle

import { useTheme } from "../context/ThemeContext";

export default function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo Section */}
        <div className="header-left">
          <div className="logo">
            <div className="logo-icon">{/* SVG Icon */}</div>
            <div className="logo-text">
              <div className="logo-title">Monitoring Stock Per Machine</div>
            </div>
          </div>
        </div>

        {/* Theme Toggle Button */}
        <div className="header-right">
          <button className="theme-toggle-btn" onClick={toggleTheme}>
            {theme === 'light' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
```

**Fitur:**
- Logo dengan icon
- Theme toggle button (light/dark)
- Responsive design

---

### MachineCategory.tsx
```typescript
// File: src/components/MachineCategory.tsx
// Fungsi: Category navigation untuk filter mesin

interface MachineCategoryProps {
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
}

export default function MachineCategory({
  selectedCategory,
  onCategoryChange,
}: MachineCategoryProps) {
  const categories = [
    { id: "building", label: "Building", groupCodes: ["RTB"] },
    { id: "curing", label: "Curing", groupCodes: ["RTC"] },
    { id: "material1", label: "Material 1", groupCodes: ["RTE", "RTL"] },
    { id: "material2", label: "Material 2", groupCodes: ["RBG", "RBF", "RSC"] },
  ];

  return (
    <nav className="machine-category-nav">
      <div className="category-container">
        {/* All Machines Button */}
        <button
          className={`category-item ${selectedCategory === null ? "active" : ""}`}
          onClick={() => onCategoryChange(null)}
        >
          All Machines
        </button>

        {/* Category Buttons */}
        {categories.map((category) => (
          <button
            key={category.id}
            className={`category-item ${selectedCategory === category.id ? "active" : ""}`}
            onClick={() => onCategoryChange(category.id)}
          >
            {category.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
```

**Fitur:**
- Navigation buttons untuk kategori
- Active state styling
- Map kategori ke group codes

---

### MachineMonitoringCard.tsx
```typescript
// File: src/components/cards/MachineMonitoringCard.tsx
// Fungsi: Card component untuk menampilkan info mesin

interface MachineMonitoringCardProps {
  machine: Machine;
  onClick: () => void;
}

export default function MachineMonitoringCard({
  machine,
  onClick,
  isNewCritical = false,
}: MachineMonitoringCardProps) {
  // Get status dari utility function
  const status = getMachineStockStatus(machine);
  
  // Get priority label
  const priorityLabel = getPriorityLabel(machine.priority);
  
  // Calculate minimum stock percentage
  const minStockPercentage = getMinimumStockPercentage(machine);

  return (
    <div
      className={`machine-card ${status.className}`}
      onClick={onClick}
    >
      {/* Machine Code (RTB-01) */}
      <div className="machine-card-code">
        {machine.groupCode}-{machine.id.padStart(2, "0")}
      </div>

      {/* Machine SKU */}
      <div className="machine-card-name">{machine.sku}</div>

      {/* Stock Percentage Bar */}
      <div className="machine-card-stock-bar-container">
        <div className={`machine-card-stock-bar`}>
          <div 
            className="machine-card-stock-bar-fill"
            style={{ width: `${minStockPercentage}%` }}
          />
          <span className="machine-card-stock-percentage">
            {minStockPercentage}%
          </span>
        </div>
      </div>

      {/* Status Badge */}
      <div className="machine-card-status">
        <span className="status-dot">●</span>
        {status.label}
      </div>

      {/* Priority Badge */}
      <div className="machine-card-priority-badge">
        {priorityLabel}
      </div>
    </div>
  );
}
```

**Fitur:**
- Menampilkan info mesin
- Stock percentage bar
- Status indicator (color-coded)
- Priority badge

---

### StatusCard.tsx
```typescript
// File: src/components/StatusCard.tsx
// Fungsi: Card untuk menampilkan status summary

interface StatusCardProps {
  count: number;
  label: string;
}

export default function StatusCard({ count, label }: StatusCardProps) {
  return (
    <div className="status-card">
      <div className="status-card-count">{count}</div>
      <div className="status-card-label">{label}</div>
    </div>
  );
}
```

**Fitur:**
- Display count & label
- Simple & reusable

---

## Services (API Integration)

### api.ts
```typescript
// File: src/services/api.ts
// Fungsi: Axios configuration

import axios from "axios";

// Create axios instance dengan base URL
const api = axios.create({
  baseURL: "http://localhost:5000",  // Backend URL
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
```

**Penjelasan:**
- Konfigurasi axios untuk API calls
- Base URL ke backend

---

### machine.service.ts
```typescript
// File: src/services/machine.service.ts
// Fungsi: API calls untuk machine data

import api from "./api";
import type { Machine } from "../types/inventory";

// Interface untuk API response
export interface MachineFromAPI {
  id: string;
  code: string;
  name: string;
  type: string;
  status: string;
  groupCode: string;
  sku: string;
  priority: string;
  inBuilding: Array<{
    name: string;
    current: number;
    max?: number;
    unit: string;
  }>;
  inStorage: Array<{
    name: string;
    current: number;
    unit: string;
  }>;
}

/**
 * Fetch semua mesin dari backend
 * Transform API response ke Machine type
 */
export async function getMachines(): Promise<Machine[]> {
  try {
    const response = await api.get("/api/machines");
    const data = response.data.data || [];
    
    // Transform MachineFromAPI → Machine
    return data.map((machine: MachineFromAPI): Machine => ({
      id: machine.id,
      code: machine.code,
      name: machine.name,
      type: machine.type,
      status: (machine.status as "running" | "stopped" | "maintenance") || "running",
      groupCode: machine.groupCode,
      sku: machine.sku,
      priority: (machine.priority as "PRIORITY" | "BO" | "REGULAR") || "REGULAR",
      inBuilding: machine.inBuilding || [],
      inStorage: machine.inStorage || [],
    }));
  } catch (error) {
    console.error("Error fetching machines:", error);
    throw error;
  }
}
```

**Fitur:**
- Fetch data dari backend
- Transform API response ke type yang sesuai
- Error handling

---

## Utilities (Helper Functions)

### inventoryUtils.ts
```typescript
// File: src/utils/inventoryUtils.ts
// Fungsi: Helper functions untuk kalkulasi stock

import type { Machine, Material, MaterialStatus } from "../types/inventory";

/**
 * calculateStockPercentage
 * Hitung persentase stock: (current / max) * 100
 * 
 * @param current - Jumlah saat ini
 * @param max - Jumlah maksimal
 * @returns Persentase (bisa > 100 jika overstock)
 */
export function calculateStockPercentage(
  current: number, 
  max: number | undefined
): number {
  if (!max || max === 0) return 0;
  if (current < 0) return 0;
  return (current / max) * 100;
}

/**
 * getStockStatus
 * Tentukan status berdasarkan persentase stock
 * 
 * @param current - Jumlah saat ini
 * @param max - Jumlah maksimal
 * @returns Status dengan label, color, dan percentage
 * 
 * Status:
 * - CRITICAL: 0-30% (merah)
 * - LOW STOCK: 30-60% (orange)
 * - AVAILABLE: 60%+ (hijau)
 */
export function getStockStatus(
  current: number, 
  max: number | undefined
): {
  label: "CRITICAL" | "LOW STOCK" | "AVAILABLE";
  color: string;
  bgColor: string;
  percentage: number;
} {
  const percentage = calculateStockPercentage(current, max);

  if (percentage <= 30) {
    return {
      label: "CRITICAL",
      color: "#ef4444",      // Red
      bgColor: "#fee2e2",
      percentage,
    };
  }

  if (percentage <= 60) {
    return {
      label: "LOW STOCK",
      color: "#f59e0b",      // Orange
      bgColor: "#fef3c7",
      percentage,
    };
  }

  return {
    label: "AVAILABLE",
    color: "#10b981",        // Green
    bgColor: "#d1fae5",
    percentage,
  };
}

/**
 * getMachineStockStatus
 * Hitung status keseluruhan mesin dari semua materialnya
 * 
 * Prioritas: CRITICAL > LOW STOCK > AVAILABLE
 * 
 * @param machine - Machine object
 * @returns Status keseluruhan mesin
 */
export function getMachineStockStatus(machine: Machine): {
  label: "CRITICAL" | "LOW STOCK" | "AVAILABLE";
  className: string;
  color: string;
  bgColor: string;
  dotColor: string;
} {
  // Hitung jumlah material per status
  const summary = calculateStatusSummary(machine.inBuilding);

  // Return status tertinggi priority
  if (summary.critical > 0) {
    return {
      label: "CRITICAL",
      className: "status-critical",
      color: "#ef4444",
      bgColor: "#fee2e2",
      dotColor: "#ef4444",
    };
  }

  if (summary.lowStock > 0) {
    return {
      label: "LOW STOCK",
      className: "status-lowstock",
      color: "#f59e0b",
      bgColor: "#fef3c7",
      dotColor: "#f59e0b",
    };
  }

  return {
    label: "AVAILABLE",
    className: "status-available",
    color: "#10b981",
    bgColor: "#d1fae5",
    dotColor: "#10b981",
  };
}

/**
 * calculateStatusSummary
 * Hitung jumlah material per status category
 * 
 * @param materials - Array of materials
 * @returns { critical, lowStock, normal }
 */
export function calculateStatusSummary(materials: Material[]): StatusSummary {
  const summary: StatusSummary = {
    critical: 0,
    lowStock: 0,
    normal: 0,
  };

  materials.forEach((material) => {
    const status = calculateMaterialStatus(material);
    if (status === "critical") summary.critical++;
    else if (status === "low") summary.lowStock++;
    else summary.normal++;
  });

  return summary;
}
```

**Fitur:**
- Stock percentage calculation
- Status determination (Critical/Low/Available)
- Color coding (Red/Orange/Green)
- Material status summary

---

## Types & Interfaces

### inventory.ts
```typescript
// File: src/types/inventory.ts
// Fungsi: TypeScript interfaces untuk type safety

/** Tipe status material */
export type MaterialStatus = "critical" | "low" | "normal" | "overstock";

/** Tipe status mesin */
export type MachineStatus = "running" | "stopped" | "maintenance";

/** Tipe prioritas */
export type PriorityClassification = "PRIORITY" | "BO" | "REGULAR";

/** Tipe status stock */
export type StockStatus = "NORMAL" | "LOW STOCK" | "CRITICAL";

/** Interface untuk Material */
export interface Material {
  name: string;
  current: number;           // Jumlah saat ini
  max?: number;              // Jumlah maksimal (untuk kalkulasi %)
  unit: string;              // Unit (kg, L, pcs, m, dll)
  status?: MaterialStatus;
}

/** Interface untuk Machine */
export interface Machine {
  id: string;
  code: string;              // Kode mesin ()
  name: string;
  type: string;              // Jenis mesin
  status: MachineStatus;     // Status mesin (running/stopped)
  groupCode: string;         // Group code (RTB, RTC, RTE, dll)
  sku: string;               // SKU untuk inventory
  priority: PriorityClassification;  // Priority level
  inBuilding: Material[];    // Material untuk produksi
  inStorage: Material[];     // Material di gudang
}

/** Status summary */
export interface StatusSummary {
  critical: number;
  lowStock: number;
  normal: number;
}
```

---

## Styling

### CSS Organization
```
styles/
├── theme.css               # Dark/Light theme variables
├── Dashboard.css           # Dashboard page styles
├── Header.css              # Header component styles
├── StatusCardFilter.css   # Status filter styles
└── MachineMonitoringCard.css  # Card component styles
```

### Theme Variables (theme.css)
```css
:root {
  /* Colors */
  --color-critical: #ef4444;    /* Red */
  --color-low-stock: #f59e0b;   /* Orange */
  --color-available: #10b981;   /* Green */
  --color-primary: #3b82f6;     /* Blue */
  
  /* Backgrounds */
  --color-bg-critical: #fee2e2;
  --color-bg-low: #fef3c7;
  --color-bg-available: #d1fae5;
  
  /* Typography */
  --font-family: 'Inter', sans-serif;
  --font-size-sm: 12px;
  --font-size-md: 14px;
  --font-size-lg: 16px;
}

/* Dark mode */
.theme-dark {
  --color-bg: #1f2937;
  --color-text: #f3f4f6;
}

/* Light mode */
.theme-light {
  --color-bg: #ffffff;
  --color-text: #111827;
}
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend React                         │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  User Browser (http://localhost:5173)                       │
│         ↓                                                    │
│  main.tsx (Entry point)                                    │
│         ↓                                                    │
│  App.tsx (Routing setup)                                   │
│    ├─ BrowserRouter                                        │
│    ├─ ThemeProvider                                        │
│    └─ Routes                                               │
│         ↓                                                    │
│  Dashboard.tsx (List mesin)                                │
│    ├─ useEffect → getMachines()                            │
│    ├─ State: machines, search, filter                      │
│    ├─ Filter logic (search + category + status)            │
│    └─ Render machine cards                                 │
│         ↓                                                    │
│  MachineMonitoringCard.tsx (Individual card)               │
│    ├─ Display machine info                                 │
│    ├─ Stock percentage bar                                 │
│    ├─ Status indicator                                     │
│    └─ onClick → navigate to detail                         │
│                                                             │
│  MachineDetail.tsx (Detail halaman)                        │
│    ├─ Get ID dari URL params                               │
│    ├─ Display machine details                              │
│    ├─ Show inBuilding & inStorage materials                │
│    └─ Prev/Next navigation                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                         ↓ (Axios HTTP)
┌─────────────────────────────────────────────────────────────┐
│                    Backend (Node.js/Express)               │
│              (http://localhost:5000)                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  api.ts (Axios configuration)                              │
│    └─ GET /api/machines                                    │
│         ↓                                                    │
│  machine.service.ts (API wrapper)                          │
│    └─ Transform response to Machine type                   │
│                                                             │
│  Backend: server.ts                                         │
│    └─ Query database                                       │
│         ↓                                                    │
│  MySQL Database                                            │
│    ├─ mastermcn (10 mesin)                                 │
│    ├─ txnmtl (transaksi material)                          │
│    ├─ monitor (monitoring data)                            │
│    └─ ... (7 tabel lainnya)                                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Component Tree

```
App
├── BrowserRouter
│   └── ThemeProvider
│       ├── Header
│       │   └── Theme toggle button
│       ├── MachineCategory
│       │   └── Category buttons
│       └── Routes
│           ├── /dashboard
│           │   └── Dashboard
│           │       ├── Search bar
│           │       ├── Status cards
│           │       └── Machine cards grid
│           │           └── MachineMonitoringCard (x10)
│           └── /machine/:id
│               └── MachineDetail
│                   ├── Machine selector
│                   ├── Detail info
│                   └── Materials lists
```

---

## State Management Summary

| Context | State | Fungsi |
|---------|-------|--------|
| ThemeContext | theme | Manage dark/light mode |
| Dashboard | machines | List mesin |
| Dashboard | searchQuery | Search filter |
| Dashboard | statusFilter | Status filter |
| Dashboard | categoryFilter | Category filter |
| Dashboard | loading | Loading state |
| Dashboard | error | Error message |
| MachineDetail | selectedMachine | Current machine |
| MachineDetail | isDropdownOpen | Dropdown state |

---

## Fitur Utama Frontend

✅ **Implemented:**
- Dashboard dengan list mesin
- Real-time search
- Filter by status (Critical/Low/Available)
- Filter by category (Building/Curing/Material)
- Machine detail page
- Prev/Next navigation antar mesin
- Dark/Light theme toggle
- Responsive design
- Error handling
- Loading states

⏳ **Siap Dikembangkan:**
- Machine stop tracking display
- Real-time updates dengan WebSocket
- Export data functionality
- Advanced analytics
- User preferences storage

---

## Cara Menjalankan

```bash
# Install dependencies
npm install

# Development mode
npm run dev
# Buka http://localhost:5173

# Build untuk production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

---

## Troubleshooting

### Frontend tidak terhubung ke backend?
- Pastikan backend running di `http://localhost:5000`
- Check CORS configuration di backend
- Lihat error di browser console (F12)

### Mesin tidak muncul?
- Check apakah database terisi data
- Verify database connection di backend
- Check API response di Network tab (F12)

### Theme tidak persisten?
- Check localStorage di browser console
- Verify `localStorage.getItem('theme')`

---

## Performance Optimization

1. **Code Splitting**: React Router lazy loading
2. **Memoization**: React.memo untuk components
3. **State Optimization**: Minimize re-renders
4. **Bundle Size**: Tree-shaking unused imports
5. **CSS Optimization**: CSS variables untuk theming

---

## Best Practices

1. ✅ Type-safe dengan TypeScript
2. ✅ Functional components dengan hooks
3. ✅ Centralized state management (Context)
4. ✅ Reusable components
5. ✅ DRY principle (utility functions)
6. ✅ Error handling
7. ✅ Loading states
8. ✅ Responsive design
9. ✅ Accessibility (semantic HTML, ARIA labels)
10. ✅ Performance monitoring

---

## File Checklist

- [x] App.tsx - Routing
- [x] Dashboard.tsx - List mesin
- [x] MachineDetail.tsx - Detail mesin
- [x] Header.tsx - Header component
- [x] MachineCategory.tsx - Category navigation
- [x] MachineMonitoringCard.tsx - Machine card
- [x] StatusCard.tsx - Status card
- [x] ThemeContext.tsx - Theme management
- [x] api.ts - Axios config
- [x] machine.service.ts - API calls
- [x] inventoryUtils.ts - Helper functions
- [x] inventory.ts - TypeScript types

---

**Dokumentasi terakhir diupdate:** August 18, 2026

