import { getDistinctJournals, getDistinctYears } from '@/lib/data';
import DashboardManager from '@/components/dashboard-manager';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const journals = await getDistinctJournals();
  const years = await getDistinctYears();

  return <DashboardManager journals={journals} years={years} />;
}
