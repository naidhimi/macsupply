import "../styles/StatusCard.css";

interface StatusCardProps {
  count: number;
  label: string;
  color?: string;
  bgColor?: string;
}

export default function StatusCard({ count, label }: StatusCardProps) {
  return (
    <div className="status-card">
      <div className="status-count">
        {count}
      </div>
      <div className="status-label">
        {label}
      </div>
    </div>
  );
}
