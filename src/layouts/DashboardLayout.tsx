import type { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
}

function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-secondary)",
      }}
    >
      {children}
    </div>
  );
}

export default DashboardLayout;