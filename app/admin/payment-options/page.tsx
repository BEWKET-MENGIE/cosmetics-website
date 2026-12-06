import { AdminHeading } from '@/components/admin/AdminUi';
import { PaymentOptionsManager } from '@/components/admin/PaymentOptionsManager';
import { db } from '@/lib/db';

export default async function PaymentOptionsPage() {
  const options = await db.paymentOption.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    select: {
      id: true,
      name: true,
      accountName: true,
      accountNumber: true,
      instructions: true,
      sortOrder: true,
      isEnabled: true,
    },
  });

  return (
    <div>
      <AdminHeading title="Payment methods" description="Manage the manual transfer accounts shown at checkout." />
      <PaymentOptionsManager initialOptions={options} />
    </div>
  );
}
