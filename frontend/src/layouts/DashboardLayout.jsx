import { useState } from "react";
import DashboardSidebar from "../pages/Dashboard/components/DashboardSidebar";
import DashboardHeader from "../pages/Dashboard/components/DashboardHeader";
import CommandPalette from "../components/ui/CommandPalette";
import RecruiterCopilotDrawer from "../components/ui/RecruiterCopilotDrawer";

const DashboardLayout = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200">
      <DashboardSidebar
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
      />

      <main className="min-h-screen lg:ml-68">
        <DashboardHeader
          setIsSidebarOpen={setIsSidebarOpen}
          onOpenCommand={() => setIsCommandOpen(true)}
        />

        <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </div>
      </main>

      <CommandPalette isOpen={isCommandOpen} setIsOpen={setIsCommandOpen} />
      <RecruiterCopilotDrawer />
    </div>
  );
};

export default DashboardLayout;
