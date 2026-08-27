import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Header from "../../components/Header";
import { getMachines } from "../../services/machine.service";
import { calculateStatusSummary, calculateStockPercentage } from "../../utils/inventoryUtils";
import type { Machine } from "../../types/inventory";
import "../../styles/MachineDetail.css";

export default function MachineDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [machines, setMachines] = useState<Machine[]>([]);
  const [selectedMachine, setSelectedMachine] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch machines
  useEffect(() => {
    const loadMachines = async () => {
      try {
        const data = await getMachines();
        setMachines(data as Machine[]);
        
        // Find machine by ID
        const machine = (data as Machine[]).find((m) => m.id === id);
        if (machine) {
          setSelectedMachine(machine);
        } else if (data.length > 0) {
          setSelectedMachine(data[0]);
        }
      } catch (error) {
        console.error("Failed to load machines:", error);
      } finally {
        setLoading(false);
      }
    };

    loadMachines();
  }, [id]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (loading) {
    return (
      <div className="machine-detail-page">
        <Header />
        <main className="machine-detail-main">
          <div className="machine-detail-container">
            <p>Memuat data mesin...</p>
          </div>
        </main>
      </div>
    );
  }

  if (!selectedMachine) {
    return (
      <div className="machine-detail-page">
        <Header />
        <main className="machine-detail-main">
          <div className="machine-detail-container">
            <div className="empty-message">
              <p>Mesin tidak ditemukan</p>
              <button onClick={() => navigate("/dashboard")}>Kembali ke Dashboard</button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Calculate status summary
  const statusSummary = calculateStatusSummary(selectedMachine.inBuilding);

  // Find current machine index
  const currentIndex = machines.findIndex((m) => m.id === selectedMachine.id);

  // Navigation functions
  const goToPrevMachine = () => {
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : machines.length - 1;
    navigate(`/machine/${machines[prevIndex].id}`);
  };

  const goToNextMachine = () => {
    const nextIndex = currentIndex < machines.length - 1 ? currentIndex + 1 : 0;
    navigate(`/machine/${machines[nextIndex].id}`);
  };

  // Filter machines based on search
  const filteredMachines = machines.filter((m) =>
    m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    m.type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get status label for machine
  const getMachineStatusLabel = (m: Machine) => {
    const summary = calculateStatusSummary(m.inBuilding);
    if (summary.critical > 0) return "Critical";
    if (summary.lowStock > 0) return "Low";
    return "Normal";
  };

  // Get status color for machine
  const getMachineStatusColor = (m: Machine) => {
    const summary = calculateStatusSummary(m.inBuilding);
    if (summary.critical > 0) return "#ef4444";
    if (summary.lowStock > 0) return "#f59e0b";
    return "#10b981";
  };

  return (
    <div className="machine-detail-page">
      <Header />

      <main className="machine-detail-main">
        <div className="machine-detail-container">
          {/* Back Button */}
          <button 
            className="back-to-machines" 
            onClick={() => navigate("/dashboard")}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path
                d="M19 12H5M5 12L12 19M5 12L12 5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Back to All Machines
          </button>

          {/* Page Title */}
          <h1 className="page-title-detail">Machine Detail</h1>

          {/* Machine Info Card */}
          <div className="machine-info-card-simple">
            {/* Machine Selector with Navigation */}
            <div className="machine-selector-row" ref={dropdownRef}>
              <button className="selector-nav-arrow" onClick={goToPrevMachine}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>

              <div className="machine-selector-dropdown-container">
                <button 
                  className={`machine-selector-trigger ${isDropdownOpen ? 'active' : ''}`}
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                >
                  <div className="status-dot-selector-simple" style={{ 
                    backgroundColor: selectedMachine.status === 'running' ? '#10b981' : '#ef4444' 
                  }}></div>
                  <span className="machine-selector-name">{selectedMachine.name}</span>
                  <span className="machine-selector-code">{selectedMachine.code}</span>
                  <svg className={`dropdown-icon-simple ${isDropdownOpen ? 'open' : ''}`} width="20" height="20" viewBox="0 0 24 24" fill="none">
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="machine-dropdown-menu">
                    {/* Search Input */}
                    <div className="dropdown-search">
                      <svg className="dropdown-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                        <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      </svg>
                      <input
                        type="text"
                        className="dropdown-search-input"
                        placeholder="Search machine..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        autoFocus
                      />
                    </div>

                    {/* Machines List */}
                    <div className="machine-list">
                      {filteredMachines.map((m) => {
                        const statusLabel = getMachineStatusLabel(m);
                        const statusColor = getMachineStatusColor(m);
                        const isSelected = m.id === selectedMachine.id;

                        return (
                          <button
                            key={m.id}
                            className={`machine-list-item ${isSelected ? 'selected' : ''}`}
                            onClick={() => {
                              navigate(`/machine/${m.id}`);
                              setIsDropdownOpen(false);
                              setSearchQuery("");
                            }}
                          >
                            <div className="item-left">
                              <div className="item-dot" style={{
                                backgroundColor: m.status === 'running' ? '#10b981' : '#ef4444'
                              }}></div>
                              <div className="item-info">
                                <div className="item-name">{m.name}</div>
                                <div className="item-type">{m.type.split(' - ')[0]} · {m.type.split(' - ')[1] || 'Factory'}</div>
                              </div>
                            </div>
                            <div className="item-status" style={{ color: statusColor }}>
                              {statusLabel}
                            </div>
                            {isSelected && (
                              <div className="selected-indicator">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                  <circle cx="12" cy="12" r="10" fill="currentColor"/>
                                </svg>
                              </div>
                            )}
                          </button>
                        );
                      })}

                      {filteredMachines.length === 0 && (
                        <div className="machine-list-empty">No machines found</div>
                      )}

                      {/* Total count */}
                      <div className="machine-list-footer">
                        {filteredMachines.length} of {machines.length} machines
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button className="selector-nav-arrow" onClick={goToNextMachine}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Machine Info Header */}
            <div className="machine-info-header-new">
              <div className="machine-info-top-row">
                <div className="machine-info-left-section">
                  <h2 className="machine-info-title-new">{selectedMachine.groupCode}-{String(currentIndex + 1).padStart(2, '0')} {selectedMachine.name}</h2>
                </div>
                <span className={`status-badge-new ${selectedMachine.status === 'running' ? 'status-running' : 'status-stopped'}`}>
                  {selectedMachine.status === 'running' ? 'Running' : 'Stopped'}
                </span>
              </div>
              <div className="machine-info-bottom-row">
                <p className="machine-info-sku-new">{selectedMachine.sku}</p>
                <p className="machine-info-priority-new">{selectedMachine.priority}</p>
              </div>
              <div className="machine-info-divider-new"></div>
            </div>

            {/* Status Summary Cards */}
            <div className="status-summary-cards-simple">
              <div className="summary-card-simple summary-card-critical">
                <div className="summary-number-simple">{statusSummary.critical}</div>
                <div className="summary-label-simple">Critical</div>
              </div>
              <div className="summary-card-simple summary-card-lowstock">
                <div className="summary-number-simple">{statusSummary.lowStock}</div>
                <div className="summary-label-simple">Low Stock</div>
              </div>
              <div className="summary-card-simple summary-card-normal">
                <div className="summary-number-simple">{statusSummary.normal}</div>
                <div className="summary-label-simple">Normal</div>
              </div>
            </div>

            {/* Materials Container - Side by Side */}
            <div className="materials-container-sidebyside">
              {/* IN BUILDING Section */}
              <div className="materials-section-side">
                <div className="section-header-simple">
                  <h3 className="section-title-simple">IN BUILDING</h3>
                  <p className="section-subtitle-simple">Required for production</p>
                </div>
                <div className="materials-list-simple">
                  {selectedMachine.inBuilding.map((material, idx) => {
                    const percentage = calculateStockPercentage(material.current, material.max);
                    const statusClass = percentage <= 30 ? 'critical' : percentage <= 60 ? 'low-stock' : 'normal';
                    
                    return (
                      <div key={idx} className="material-row-simple">
                        <div className="material-row-left-simple">
                          <div className={`material-dot-simple material-dot-${statusClass}`}></div>
                          <span className="material-name-simple">{material.name}</span>
                        </div>
                        <div className="material-row-right-simple">
                          <span className="material-values-simple">
                            {material.current.toLocaleString()} / {material.max?.toLocaleString()} {material.unit}
                          </span>
                          <div className="material-progress-simple">
                            <div 
                              className={`material-progress-bar-simple material-progress-${statusClass}`}
                              style={{ width: `${Math.min(percentage, 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* IN STORAGE Section */}
              <div className="materials-section-side">
                <div className="section-header-simple">
                  <h3 className="section-title-simple">IN STORAGE</h3>
                  <p className="section-subtitle-simple">Available warehouse stock</p>
                </div>
                <div className="storage-list-simple">
                  {selectedMachine.inStorage.map((material, idx) => (
                    <div key={idx} className="storage-row-simple">
                      <div className="storage-dot-simple"></div>
                      <span className="storage-name-simple">{material.name}</span>
                      <span className="storage-value-simple">
                        {material.current.toLocaleString()} {material.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
