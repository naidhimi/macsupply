/**
 * @file App.tsx
 * @description Entry point aplikasi MacSupply Dashboard
 * @author MacSupply Team
 * 
 * Fitur Utama:
 * - Setup routing dengan React Router
 * - Setup theme provider (dark/light mode)
 * - Define semua route aplikasi
 */

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import Dashboard from "./pages/Dashboard";
import MachineDetail from "./pages/MachineDetail/MachineDetail";

/**
 * AppRoutes Component
 * 
 * Mendefinisikan semua route yang tersedia di aplikasi
 * 
 * Routes:
 * - "/" → Redirect ke /dashboard
 * - "/dashboard" → Halaman utama dengan list mesin
 * - "/machines" → Alias untuk /dashboard
 * - "/machine/:id" → Detail halaman mesin berdasarkan ID
 * - "*" → Catch-all route, redirect ke home
 */
function AppRoutes() {
  return (
    <Routes>
      {/* Root path redirect ke dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      
      {/* Main dashboard page */}
      <Route path="/dashboard" element={<Dashboard />} />
      
      {/* Alias untuk dashboard */}
      <Route path="/machines" element={<Dashboard />} />
      
      {/* Machine detail page dengan dynamic ID */}
      <Route path="/machine/:id" element={<MachineDetail />} />
      
      {/* Catch-all route untuk path yang tidak terdaftar */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

/**
 * App Component
 * 
 * Root component aplikasi yang membungkus:
 * 1. BrowserRouter - Enable client-side routing
 * 2. ThemeProvider - Provide dark/light mode context
 * 3. AppRoutes - All application routes
 */
function App() {
  return (
    <BrowserRouter>
      {/* Theme context untuk dark/light mode */}
      <ThemeProvider>
        {/* Route definitions */}
        <AppRoutes />
      </ThemeProvider>
    </BrowserRouter>
  );
}

export default App;