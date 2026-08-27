import { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, ChevronDown, Search } from "lucide-react";
import type { Machine } from "../types/inventory";
import { getMachineStockStatus } from "../utils/inventoryUtils";
import "../styles/MachineSelector.css";

interface MachineSelectorProps {
  machines: Machine[];
  selectedMachine: Machine;
  onMachineChange: (machine: Machine) => void;
}

export default function MachineSelector({
  machines,
  selectedMachine,
  onMachineChange,
}: MachineSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentIndex = machines.findIndex((m) => m.id === selectedMachine.id);

  const handlePrevious = () => {
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : machines.length - 1;
    onMachineChange(machines[prevIndex]);
  };

  const handleNext = () => {
    const nextIndex = currentIndex < machines.length - 1 ? currentIndex + 1 : 0;
    onMachineChange(machines[nextIndex]);
  };

  const filteredMachines = machines.filter((machine) => {
    const query = searchQuery.toLowerCase();
    return (
      machine.name.toLowerCase().includes(query) ||
      machine.code.toLowerCase().includes(query) ||
      machine.type.toLowerCase().includes(query)
    );
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="machine-selector">
      <button
        className="nav-button"
        onClick={handlePrevious}
        aria-label="Previous machine"
      >
        <ChevronLeft size={20} />
      </button>

      <div className="machine-dropdown-container" ref={dropdownRef}>
        <button
          className="machine-dropdown-trigger"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div 
            className="machine-status-indicator"
            style={{ backgroundColor: getMachineStockStatus(selectedMachine).dotColor }}
          ></div>
          <div className="machine-trigger-info">
            <span className="machine-trigger-name">{selectedMachine.name}</span>
            <span className="machine-trigger-code">{selectedMachine.code}</span>
          </div>
          <ChevronDown size={18} className={`dropdown-icon ${isOpen ? "open" : ""}`} />
        </button>

        {isOpen && (
          <div className="machine-dropdown-menu">
            <div className="dropdown-search">
              <Search size={16} className="dropdown-search-icon" />
              <input
                type="text"
                className="dropdown-search-input"
                placeholder="Search machine..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            <div className="dropdown-list">
              {filteredMachines.map((machine) => {
                const stockStatus = getMachineStockStatus(machine);
                const isSelected = machine.id === selectedMachine.id;

                return (
                  <button
                    key={machine.id}
                    className={`dropdown-item ${isSelected ? "selected" : ""}`}
                    onClick={() => {
                      onMachineChange(machine);
                      setIsOpen(false);
                      setSearchQuery("");
                    }}
                  >
                    <div
                      className="dropdown-stock-dot"
                      style={{ backgroundColor: stockStatus.dotColor }}
                      title={stockStatus.label}
                    ></div>
                    
                    <div className="dropdown-item-info">
                      <div className="dropdown-item-name">{machine.name}</div>
                      <div className="dropdown-item-type">{machine.type}</div>
                    </div>

                    <span
                      className="dropdown-item-status"
                      style={{ color: stockStatus.color, background: stockStatus.bgColor }}
                    >
                      {stockStatus.label}
                    </span>

                    {isSelected && (
                      <div className="dropdown-item-selected">
                        <div className="selected-indicator"></div>
                      </div>
                    )}
                  </button>
                );
              })}

              {filteredMachines.length === 0 && (
                <div className="dropdown-empty">No machines found</div>
              )}
            </div>

            <div className="dropdown-footer">
              {filteredMachines.length} of {machines.length} machines
            </div>
          </div>
        )}
      </div>

      <button
        className="nav-button"
        onClick={handleNext}
        aria-label="Next machine"
      >
        <ChevronRight size={20} />
      </button>
    </div>
  );
}
