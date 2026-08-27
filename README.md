# MacSupply - Industrial Machine Stock Dashboard

Dashboard monitoring stok material mesin industri yang modern, responsive, dan real-time.

![MacSupply Dashboard](https://img.shields.io/badge/Status-Production%20Ready-success)
![React](https://img.shields.io/badge/React-19.2.8-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0.2-blue)
![Vite](https://img.shields.io/badge/Vite-8.2.0-purple)

## 🎯 Fitur Utama

- **Real-time Monitoring**: Monitor stok material mesin industri secara real-time dengan auto-refresh
- **Multi-Machine Support**: Dukungan monitoring untuk 10+ mesin di 5 lokasi produksi
- **Status Summary**: Visualisasi status material (Critical, Low Stock, Normal)
- **Inventory Tracking**: Tracking material IN BUILDING (untuk produksi) dan IN STORAGE (gudang)
- **Progress Indicators**: Progress bar untuk visualisasi level stok material
- **Fully Responsive**: Optimized untuk desktop, tablet, dan mobile devices
- **Clean UI/UX**: Desain modern, minimalist, dan professional

## 🛠 Tech Stack

- **React 19.2.8** - UI Library
- **TypeScript 6.0.2** - Type-safe development
- **Vite 8.2.0** - Fast build tool
- **Lucide React** - Modern icon library
- **CSS3** - Styling dengan responsive design
- **Component-based Architecture** - Modular dan maintainable

## 📦 Installation

```bash
# Clone repository
git clone <repository-url>
cd macsupply-1

# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🚀 Usage

Aplikasi akan berjalan di `http://localhost:5173` (atau port lain jika 5173 sedang digunakan).

### Development Mode

```bash
npm run dev
```

### Production Build

```bash
npm run build
```

Build output akan berada di folder `dist/`.

## 📱 Responsive Breakpoints

- **Desktop**: >= 1200px
- **Tablet**: 768px - 1199px  
- **Mobile**: <= 767px

Aplikasi telah dioptimasi untuk berbagai device:
- Desktop monitors (1440x900, 1280x800, 1024x768)
- Tablets (iPad, Android tablets)
- Mobile phones (iPhone, Android phones)

## 🎨 Design System

### Colors

- **Critical Status**: #ef4444 (Red)
- **Low Stock Status**: #f59e0b (Orange)
- **Normal Status**: #10b981 (Green)
- **Primary Brand**: #3b82f6 (Blue)
- **Background**: #f9fafb (Light Gray)
- **Text Primary**: #111827 (Dark Gray)
- **Text Secondary**: #6b7280 (Medium Gray)

### Typography

- **Font Family**: Inter
- **Page Title**: 32px / 600 weight
- **Section Title**: 13px / 600 weight
- **Body Text**: 14px / 500 weight
- **Labels**: 11-12px / 500-600 weight

## 📂 Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Header.tsx
│   ├── PageHeader.tsx
│   ├── MachineSelector.tsx
│   ├── MachineCard.tsx
│   ├── StatusSummary.tsx
│   ├── StatusCard.tsx
│   ├── InventorySection.tsx
│   ├── MaterialRow.tsx
│   └── ProgressBar.tsx
├── data/               # Mock data
│   └── mockData.ts
├── pages/              # Page components
│   └── Dashboard.tsx
├── styles/             # CSS files
│   ├── Header.css
│   ├── PageHeader.css
│   ├── MachineSelector.css
│   ├── MachineCard.css
│   ├── StatusSummary.css
│   ├── StatusCard.css
│   ├── InventorySection.css
│   ├── MaterialRow.css
│   ├── ProgressBar.css
│   └── Dashboard.css
├── types/              # TypeScript types
│   └── inventory.ts
├── utils/              # Utility functions
│   └── inventoryUtils.ts
├── App.tsx             # Main app component
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## 🔧 Key Components

### Header
- Logo dan branding
- Refresh button
- Notification dengan badge counter
- User profile menu

### MachineSelector
- Dropdown untuk memilih mesin
- Previous/Next navigation
- Status indicator (Running/Stopped)

### MachineCard
- Informasi detail mesin
- Machine code badge
- Status badge (Running/Stopped/Maintenance)

### StatusSummary
- Card untuk Critical materials
- Card untuk Low Stock materials
- Card untuk Normal materials

### InventorySection
- IN BUILDING - Material untuk produksi
- IN STORAGE - Stock gudang
- Material list dengan progress bars

### MaterialRow
- Nama material
- Current quantity vs maximum
- Progress bar (untuk IN BUILDING)
- Status indicator color

## 📊 Data Structure

```typescript
interface Material {
  name: string;
  current: number;
  max?: number;
  unit: string;
  status?: "critical" | "low" | "normal" | "overstock";
}

interface Machine {
  id: string;
  code: string;
  name: string;
  type: string;
  status: "running" | "stopped" | "maintenance";
  inBuilding: Material[];
  inStorage: Material[];
}
```

## 🎯 Features Implementation

### Auto-Refresh
- Toggle button untuk enable/disable auto-refresh
- Update timestamp setiap 5 detik saat enabled
- Visual indicator (pulsing dot) saat active

### Machine Navigation
- Dropdown selection untuk semua machines
- Previous/Next buttons untuk quick navigation
- Current machine highlight

### Status Calculation
- **Critical**: < 25% dari maximum
- **Low Stock**: 25% - 50% dari maximum
- **Normal**: 50% - 100% dari maximum
- **Overstock**: > 100% dari maximum

### Progress Bar
- Dynamic width berdasarkan percentage
- Color sesuai status (red/orange/green)
- Smooth animation transitions
- Maximum 100% width

## 🌐 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📝 Mock Data

Aplikasi menggunakan static mock data untuk demonstrasi. Data meliputi:
- 5 machines (Banbury Mixer, Extruder, Calendering, Curing Press)
- 6-10 materials per machine
- Variasi status (Critical, Low, Normal)
- Realistic industrial material names (Natural Rubber, Synthetic Rubber, Carbon Black, dll)

## 🔐 Security & Best Practices

- Type-safe dengan TypeScript strict mode
- No console errors atau warnings
- Accessible dengan semantic HTML
- ARIA labels untuk buttons
- Keyboard navigation support
- Focus states untuk better UX
- No horizontal overflow
- Proper responsive images

## 📈 Performance

- Fast initial load dengan Vite
- Optimized re-renders dengan React best practices
- CSS animations menggunakan GPU acceleration
- Lazy loading untuk better performance
- Minimal bundle size

## 🤝 Contributing

Untuk development:
1. Fork repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

This project is private and proprietary.

## 👥 Team

- **Development**: MacSupply Team
- **Design**: Based on Figma design specification

## 📞 Support

Untuk bantuan atau pertanyaan, hubungi tim development.

---

**MacSupply** - Industrial IoT Dashboard for Smart Manufacturing
