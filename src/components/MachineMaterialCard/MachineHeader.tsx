import "../styles/MachineMaterialCard.css";

interface MachineHeaderProps {
  machineCode: string;
  machineName: string;
  department: string;
  location: string;
  machineStatus: "running" | "stopped" | "warning";
}

export default function MachineHeader({
  machineCode,
  machineName,
  department,
  location,
  machineStatus,
}: MachineHeaderProps) {
  const getStatusColor = () => {
    switch (machineStatus) {
      case "running":
        return "#10b981";
      case "stopped":
        return "#ef4444";
      default:
        return "#6b7280";
    }
  };

  const getStatusLabel = () => {
    switch (machineStatus) {
      case "running":
        return "Running";
      case "stopped":
        return "Stop";
      default:
        return "Running";
    }
  };

  return (
    <div className="machine-header">
      <div className="machine-header-left">
        <div className="machine-info">
          <h3 className="machine-name">
            {machineCode} - {machineName}
          </h3>
          <p className="machine-details">
            {department} <span className="detail-separator">·</span> {location}
          </p>
        </div>
      </div>
      <div className="machine-status-badge" style={{ color: getStatusColor() }}>
        <span className="status-dot-badge">●</span>
        {getStatusLabel()}
      </div>
    </div>
  );
}
