import "../styles/ProgressBar.css";

interface ProgressBarProps {
  progress: number;
  color: string;
}

export default function ProgressBar({ progress, color }: ProgressBarProps) {
  return (
    <div className="progress-bar-container">
      <div
        className="progress-bar-fill"
        style={{
          width: `${progress}%`,
          background: color,
        }}
      ></div>
    </div>
  );
}
