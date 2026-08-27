import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import MachineCategory from "../components/MachineCategory";
import StatusCard from "../components/StatusCard";
import MachineMonitoringCard from "../components/cards/MachineMonitoringCard";
import { getMachines } from "../services/machine.service";
import { getMachineStockStatus } from "../utils/inventoryUtils";
import type { Machine } from "../types/inventory";
import "../styles/Dashboard.css";
import "../styles/StatusCardFilter.css";

export default function Dashboard() {
  const navigate = useNavigate();
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);

  // Fetch data dari API
  useEffect(() => {
    const loadMachines = async () => {
      try {
        setLoading(true);
        const data = await getMachines();
        setMachines(data as Machine[]);
        setError(null);
      } catch (err) {
        console.error("Failed to load machines:", err);
        setError("Gagal memuat data mesin dari server");
        // Fallback to empty array jika error
        setMachines([]);
      } finally {
        setLoading(false);
      }
    };

    loadMachines();
  }, []);

  // Map category ID to group codes
  const getCategoryGroupCodes = (category: string | null) => {
    const categoryMap: { [key: string]: string[] } = {
      building: ["RTB"],
      curing: ["RTC"],
      material1: ["RTE", "RTL"],
      material2: ["RBG", "RBF", "RSC"],
    };
    return category ? categoryMap[category] || [] : null;
  };

  // Filter machines based on search, status, and category
  const filteredMachines = machines.filter((machine) => {
    const matchesSearch =
      machine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      machine.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      machine.type.toLowerCase().includes(searchQuery.toLowerCase());

    // Filter by category (group codes)
    const groupCodes = getCategoryGroupCodes(categoryFilter);
    const matchesCategory = !groupCodes || groupCodes.includes(machine.groupCode);

    if (!matchesSearch || !matchesCategory) return false;

    if (!statusFilter) return true;

    // Get machine status using centralized helper
    const machineStatus = getMachineStockStatus(machine);
    
    // Map status to filter
    if (statusFilter === "available" && machineStatus.label === "AVAILABLE") return true;
    if (statusFilter === "lowStock" && machineStatus.label === "LOW STOCK") return true;
    if (statusFilter === "critical" && machineStatus.label === "CRITICAL") return true;

    return false;
  });

  // Calculate status summary using centralized helper
  const statusSummary = {
    total: machines.length,
    available: 0,
    lowStock: 0,
    critical: 0,
  };

  machines.forEach((machine) => {
    const machineStatus = getMachineStockStatus(machine);
    
    if (machineStatus.label === "CRITICAL") {
      statusSummary.critical++;
    } else if (machineStatus.label === "LOW STOCK") {
      statusSummary.lowStock++;
    } else {
      statusSummary.available++;
    }
  });

  const handleMachineClick = (machineId: string) => {
    navigate(`/machine/${machineId}`);
  };

  const handleStatusFilterClick = (filter: string | null) => {
    setStatusFilter(statusFilter === filter ? null : filter);
  };

  return (
    <div className="dashboard">
      <Header />
      <MachineCategory
        selectedCategory={categoryFilter}
        onCategoryChange={setCategoryFilter}
      />

      <main className="dashboard-main">
        <div className="dashboard-container">
          {/* Loading State */}
          {loading && (
            <div className="loading-state">
              <p>Memuat data mesin...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="error-state">
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>Coba Lagi</button>
            </div>
          )}

          {/* Main Content */}
          {!loading && !error && (
            <>
              <div className="dashboard-top-wrapper">
                {/* Search and Status Container */}
                <div className="dashboard-search-status">
                  {/* Search Bar */}
                  <div className="search-container">
                    <svg
                      className="search-icon"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        cx="11"
                        cy="11"
                        r="8"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M21 21L16.65 16.65"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Cari mesin..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  {/* Status Summary Cards - Clickable Filters */}
                  <div className="status-summary-grid">
                    <div
                      className={`status-card-wrapper ${statusFilter === null ? "active" : ""}`}
                      onClick={() => handleStatusFilterClick(null)}
                    >
                      <StatusCard
                        count={statusSummary.total}
                        label="Total Machines"
                      />
                    </div>
                    <div
                      className={`status-card-wrapper ${statusFilter === "available" ? "active" : ""}`}
                      onClick={() => handleStatusFilterClick("available")}
                    >
                      <StatusCard
                        count={statusSummary.available}
                        label="Available"
                      />
                    </div>
                    <div
                      className={`status-card-wrapper ${statusFilter === "lowStock" ? "active" : ""}`}
                      onClick={() => handleStatusFilterClick("lowStock")}
                    >
                      <StatusCard
                        count={statusSummary.lowStock}
                        label="Low Stock"
                      />
                    </div>
                    <div
                      className={`status-card-wrapper ${statusFilter === "critical" ? "active" : ""}`}
                      onClick={() => handleStatusFilterClick("critical")}
                    >
                      <StatusCard
                        count={statusSummary.critical}
                        label="Critical"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Machine Cards Grid */}
              <div className="machine-cards-grid">
                {filteredMachines.map((machine) => (
                  <MachineMonitoringCard
                    key={machine.id}
                    machine={machine}
                    onClick={() => handleMachineClick(machine.id)}
                  />
                ))}
              </div>

              {/* Empty State */}
              {filteredMachines.length === 0 && (
                <div className="empty-state">
                  <p>Tidak ada mesin yang ditemukan</p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}
