import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { PaymentSettingsCard } from '../../components/admin/PaymentSettingsCard';

/** Online payments: Razorpay keys used when patients pay the consultation fee while booking. */
export default function PaymentsAdmin() {
  useDocumentTitle('Payments');
  return (
    <div className="space-y-6">
      <PaymentSettingsCard />
    </div>
  );
}
