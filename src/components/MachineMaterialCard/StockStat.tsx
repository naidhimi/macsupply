import type { StockStatProps } from "../../types/machine-material";
import "../styles/MachineMaterialCard.css";

export default function StockStat({ value, label, type }: StockStatProps) {
  const getColors = () => {
    switch (type) {
      case "critical":
        return {
          bgColor: "linear-gradient(135deg, rgba(254, 202, 202, 0.5) 0%, rgba(252, 165, 165, 0.5) 100%)",
          textColor: "#dc2626",
          borderColor: "rgba(252, 86, 86, 0.3)",
        };
      case "low":
        return {
          bgColor: "linear-gradient(135deg, rgba(254, 243, 199, 0.5) 0%, rgba(253, 224, 71, 0.5) 100%)",
          textColor: "#d97706",
          borderColor: "rgba(217, 119, 6, 0.3)",
        };
      case "normal":
        return {
          bgColor: "linear-gradient(135deg, rgba(187, 247, 208, 0.5) 0%, rgba(134, 239, 172, 0.5) 100%)",
          textColor: "#059669",
          borderColor: "rgba(5, 150, 105, 0.3)",
        };
      default:
        return {
          bgColor: "linear-gradient(135deg, rgba(243, 244, 246, 0.5) 0%, rgba(229, 231, 235, 0.5) 100%)",
          textColor: "#6b7280",
          borderColor: "rgba(107, 114, 128, 0.3)",
        };
    }
  };

  const colors = getColors();

  return (
    <div
      className="stock-stat"
      style={{
        background: colors.bgColor,
        backdropFilter: "blur(10px)",
        borderColor: colors.borderColor,
      }}
    >
      <div className="stock-stat-value" style={{ color: colors.textColor }}>
        {value}
      </div>
      <div className="stock-stat-label">{label}</div>
    </div>
  );
}
