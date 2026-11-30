import { PaymentMethodId } from '../types/models';

export interface PaymentIntentRequest {
  amountZAR: number;
  currency: 'ZAR';
  method: PaymentMethodId;
  customerEmail: string;
  orderReference: string;
}

export interface PaymentIntentResult {
  status: 'authorized_sandbox' | 'redirect_required';
  provider: 'PayFast' | 'Peach Payments' | 'Stripe' | 'Apple Pay' | 'Google Pay';
  reference: string;
  maskedSummary: string;
  integrationNote: string;
}

/**
 * Payment Layer Integration Boundary.
 *
 * Raw card numbers, CVV, and expiry data are NEVER persisted in client state or storage.
 * Replace `createPaymentIntent` with a server-side call to your backend endpoint that signs
 * PayFast ITN forms, Peach Payments Checkout IDs, or Stripe PaymentIntents.
 */
export async function createPaymentIntent(
  req: PaymentIntentRequest
): Promise<PaymentIntentResult> {
  // Simulate lightweight network handshake to payment orchestration endpoint
  await new Promise((resolve) => setTimeout(resolve, 450));

  const providerMap: Record<PaymentMethodId, PaymentIntentResult['provider']> = {
    card: 'Peach Payments',
    payfast: 'PayFast',
    apple_pay: 'Apple Pay',
    google_pay: 'Google Pay',
  };

  const provider = providerMap[req.method];
  const tokenSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();

  return {
    status: 'authorized_sandbox',
    provider,
    reference: `${provider.replace(/\s+/g, '').toUpperCase()}-${req.orderReference}-${tokenSuffix}`,
    maskedSummary:
      req.method === 'card'
        ? 'Tokenized Card Checkout (PCI-DSS Hosted Field Ready)'
        : `${provider} Express Token`,
    integrationNote:
      'Sandbox confirmation via KIT LOCKER Payment Adapter. Connect backend signing keys for live ZAR settlement.',
  };
}
