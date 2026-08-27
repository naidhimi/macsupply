import StockStat from "./StockStat";
import "../styles/MachineMaterialCard.css";

interface StockSummaryProps {
  criticalCount: number;
  lowStockCount: number;
  normalCount: number;
}

export default function StockSummary({
  criticalCount,
  lowStockCount,
  normalCount,
}: StockSummaryProps) {
  return (
    <div className="stock-summary">
      <StockStat value={criticalCount} label="Critical" type="critical" />
      <StockStat value={lowStockCount} label="Low Stock" type="low" />
      <StockStat value={normalCount} label="Normal" type="normal" />
    </div>
  );
}
