import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { BookingConfirmation, PaymentCheckout } from '../types';
import { patientApi } from '../services/patientApi';
import { publicApi } from '../services/publicApi';
import { openRazorpay } from '../utils/razorpay';
import { patientKeys } from './usePatientData';

/** Whether the booking page offers "Pay online" (Razorpay set up and switched on in Admin -> Settings). */
export function usePaymentConfig() {
  return useQuery({ queryKey: ['public', 'payments', 'config'], queryFn: publicApi.getPaymentConfig, staleTime: 60_000 });
}

export type PaymentResult =
  | { kind: 'settled'; confirmation: BookingConfirmation }
  | { kind: 'dismissed'; message?: string };

type Busy = false | 'paying' | 'verifying' | 'switching' | 'cancelling';

/**
 * Pays for a booking that is holding its slot (PAYMENT_PENDING): opens Razorpay Checkout, then lets the server verify
 * the payment and confirm the appointment. Also switches a held booking to "pay at clinic" or gives it up.
 * Errors are thrown to the caller.
 */
export function useBookingPayment() {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState<Busy>(false);

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: patientKeys.appointments });
    queryClient.invalidateQueries({ queryKey: ['public', 'availability'] });
  };

  const run = async <T,>(state: Busy, task: () => Promise<T>): Promise<T> => {
    setBusy(state);
    try {
      return await task();
    } finally {
      setBusy(false);
    }
  };

  const pay = (checkout: PaymentCheckout): Promise<PaymentResult> =>
    run('paying', async () => {
      const outcome = await openRazorpay(checkout);
      if (outcome.kind === 'dismissed') return outcome;
      setBusy('verifying');
      const confirmation = await patientApi.verifyPayment(checkout.appointmentId, outcome.result);
      refresh();
      return { kind: 'settled', confirmation };
    });

  /** Re-opens checkout from the server (e.g. from the profile page). */
  const resume = async (appointmentId: number): Promise<PaymentResult> => {
    const checkout = await run('paying', () => patientApi.resumeCheckout(appointmentId));
    return pay(checkout);
  };

  const payAtClinic = (appointmentId: number) =>
    run('switching', async () => {
      const confirmation = await patientApi.payAtClinic(appointmentId);
      refresh();
      return confirmation;
    });

  const cancel = (appointmentId: number) =>
    run('cancelling', async () => {
      await patientApi.cancelHold(appointmentId);
      refresh();
    });

  return { busy, pay, resume, payAtClinic, cancel };
}
