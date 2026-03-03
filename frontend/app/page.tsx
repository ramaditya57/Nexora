import DashboardLayout from "./(dashboard)/layout";
import Dashboard from "./(dashboard)/page";

// Gets dashboard on main route
export default function Home() {
  return (
    <DashboardLayout>
      <Dashboard />
    </DashboardLayout>
  );
}
