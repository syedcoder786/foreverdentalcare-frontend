import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence } from 'motion/react';
import { CheckCircle2, CircleDashed, Copy, CreditCard, KeyRound, PlugZap, Save } from 'lucide-react';
import type { PaymentSettingsPayload } from '../../types';
import { usePaymentSettings, useSavePaymentSettings, useTestPaymentSettings } from '../../hooks/useAdminData';
import { resolveApiBaseUrl } from '../../services/apiClient';
import { getErrorMessage, parseApiError } from '../../utils/errors';
import { Checkbox, Input } from '../ui/FormField';
import { Button } from '../ui/Button';
import { Alert, ErrorMessage } from '../ui/Alert';
import { Skeleton } from '../ui/Spinner';
import { cn } from '../../utils/cn';
import { toast } from '../ui/Toast';

const EMPTY: PaymentSettingsPayload = { enabled: false, razorpayKeyId: '', razorpayKeySecret: '', razorpayWebhookSecret: '' };

function webhookUrl(): string {
  try {
    return new URL(`${resolveApiBaseUrl()}/api/public/payments/razorpay/webhook`, window.location.origin).href;
  } catch {
    return '/api/public/payments/razorpay/webhook';
  }
}

/** Razorpay keys for online consultation-fee payments. Secrets are write-only. */
export function PaymentSettingsCard() {
  const query = usePaymentSettings();
  const save = useSavePaymentSettings();
  const test = useTestPaymentSettings();
  const [form, setForm] = useState<PaymentSettingsPayload>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);
  const hook = webhookUrl();

  useEffect(() => {
    const d = query.data;
    if (!d) return;
    setForm({ enabled: d.enabled, razorpayKeyId: d.razorpayKeyId ?? '', razorpayKeySecret: '', razorpayWebhookSecret: '' });
  }, [query.data]);

  const set = <K extends keyof PaymentSettingsPayload>(key: K, value: PaymentSettingsPayload[K]) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    setMessage(null);
    try {
      await save.mutateAsync(form);
      setForm((f) => ({ ...f, razorpayKeySecret: '', razorpayWebhookSecret: '' }));
      setMessage({ tone: 'success', text: 'Payment settings saved.' });
      toast.success('Payment settings saved.');
    } catch (err) {
      const parsed = parseApiError(err);
      setErrors(parsed.fieldErrors);
      setMessage({ tone: 'error', text: parsed.message });
    }
  };

  const runTest = async () => {
    setMessage(null);
    try {
      const res = await test.mutateAsync();
      const text = res.data.message || 'Razorpay accepted these keys.';
      setMessage({ tone: 'success', text });
      toast.success(text);
    } catch (err) {
      setMessage({ tone: 'error', text: getErrorMessage(err) });
    }
  };

  const copyHook = async () => {
    try {
      await navigator.clipboard.writeText(hook);
      toast.success('Webhook URL copied.');
    } catch {
      toast.error('Could not copy. Select the URL and copy it manually.');
    }
  };

  const data = query.data;

  return (
    <section className="rounded-2xl border border-slate-200 bg-surface p-5 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:text-brand-300">
            <CreditCard className="size-5" aria-hidden />
          </span>
          <div>
            <h2 className="font-semibold text-ink">Online payments (Razorpay)</h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Patients can pay the consultation fee when booking. Only online payments get the first-visit and treatment offers; &quot;Pay at the clinic&quot; bookings pay the full fee.
            </p>
          </div>
        </div>
        {data && (
          <span className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold', data.ready ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600')}>
            {data.ready ? <CheckCircle2 className="size-3.5" aria-hidden /> : <CircleDashed className="size-3.5" aria-hidden />}
            {data.ready ? (data.testMode ? 'Active · test mode' : 'Active · live') : 'Not active'}
          </span>
        )}
      </div>

      {query.isLoading ? (
        <div className="mt-6 space-y-3">
          <Skeleton className="h-11 rounded-xl" />
          <Skeleton className="h-11 rounded-xl" />
        </div>
      ) : query.isError ? (
        <ErrorMessage className="mt-6" message={getErrorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <form onSubmit={submit} noValidate className="space-y-5 lg:col-span-2">
            <Checkbox label="Accept online payments when patients book" checked={form.enabled} onChange={(e) => set('enabled', e.target.checked)} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Key ID"
                required
                placeholder="rzp_live_..."
                autoComplete="off"
                value={form.razorpayKeyId}
                onChange={(e) => set('razorpayKeyId', e.target.value.trim())}
                error={errors.razorpayKeyId}
                hint="Starts with rzp_test_ (no real money) or rzp_live_."
              />
              <Input
                label="Key Secret"
                required={!data?.keySecretSet}
                type="password"
                autoComplete="new-password"
                placeholder={data?.keySecretSet ? `Saved secret ending ••••${data.keySecretLast4 ?? ''}` : 'Key secret'}
                value={form.razorpayKeySecret}
                onChange={(e) => set('razorpayKeySecret', e.target.value.trim())}
                error={errors.razorpayKeySecret}
                hint={data?.keySecretSet ? 'Leave empty to keep the saved secret.' : 'Stored on the server and never shown again.'}
              />
            </div>
            <Input
              label="Webhook secret"
              optional
              type="password"
              autoComplete="new-password"
              placeholder={data?.webhookSecretSet ? 'Saved. Leave empty to keep it.' : 'The secret you set on the Razorpay webhook'}
              value={form.razorpayWebhookSecret}
              onChange={(e) => set('razorpayWebhookSecret', e.target.value.trim())}
              error={errors.razorpayWebhookSecret}
              hint="Recommended: confirms bookings even if the patient closes the page right after paying."
            />
            <AnimatePresence>{message && <Alert tone={message.tone}>{message.text}</Alert>}</AnimatePresence>
            <div className="flex flex-wrap gap-3">
              <Button type="submit" loading={save.isPending} icon={<Save className="size-4" aria-hidden />}>Save payment settings</Button>
              <Button type="button" variant="outline" loading={test.isPending} disabled={!data?.razorpayKeyId || !data.keySecretSet}
                onClick={runTest} icon={<PlugZap className="size-4" aria-hidden />}>
                Test keys
              </Button>
            </div>
          </form>

          <aside className="h-fit space-y-4 rounded-2xl bg-slate-50 p-5 text-sm text-slate-600 dark:bg-white/[0.03]">
            <h3 className="flex items-center gap-2 font-semibold text-ink"><KeyRound className="size-4" aria-hidden /> Setup</h3>
            <ol className="list-decimal space-y-2 pl-4">
              <li>In the Razorpay Dashboard open <strong>Account &amp; Settings → API Keys</strong> and generate a key. Paste the Key ID and Key Secret here.</li>
              <li>Under <strong>Payment capture</strong>, keep <strong>automatic capture</strong> on.</li>
              <li>
                Under <strong>Webhooks</strong>, add this URL with the events <strong>payment.captured</strong> and <strong>order.paid</strong>, choose a secret and paste it above:
                <span className="mt-1.5 flex items-center gap-1.5">
                  <code className="min-w-0 flex-1 truncate rounded-lg bg-surface px-2 py-1 text-xs ring-1 ring-slate-200" title={hook}>{hook}</code>
                  <button type="button" onClick={copyHook} aria-label="Copy webhook URL" className="rounded-lg p-1.5 text-slate-500 hover:bg-surface hover:text-brand-700">
                    <Copy className="size-4" aria-hidden />
                  </button>
                </span>
              </li>
              <li>Tick <strong>Accept online payments</strong>, save, then use <strong>Test keys</strong>.</li>
            </ol>
            <p className="text-xs">Unpaid bookings hold their slot for 10 minutes. A payment that arrives after the slot was taken is refunded automatically. Refunds for cancelled appointments are made from the Razorpay Dashboard.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
