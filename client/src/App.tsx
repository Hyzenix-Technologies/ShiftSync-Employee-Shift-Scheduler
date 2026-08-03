import { useEffect } from 'react';
import { Layout } from './components/Layout';
import { useNavigation } from './lib/navigation';
import { DashboardPage } from './pages/DashboardPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { ShiftsPage } from './pages/ShiftsPage';

export default function App() {
  const { pathname, navigate } = useNavigation();

  useEffect(() => {
    if (!['/', '/employees', '/shifts'].includes(pathname)) navigate('/', { replace: true });
  }, [pathname, navigate]);

  const page = pathname === '/employees' ? <EmployeesPage /> : pathname === '/shifts' ? <ShiftsPage /> : <DashboardPage />;

  return (
    <Layout>
      {page}
    </Layout>
  );
}
