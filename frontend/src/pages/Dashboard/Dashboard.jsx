import DashboardLayout from "../../layouts/DashboardLayout";
import DashboardStats from "./components/DashboardStats";
import DashboardMain from "./components/DashboardMain";

const Dashboard = () => {
  return (
    <DashboardLayout>
      <DashboardStats />
      <DashboardMain />
    </DashboardLayout>
  );
};

export default Dashboard;
