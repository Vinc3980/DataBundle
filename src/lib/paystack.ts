const PAYSTACK_SECRET_KEY = process.env.PAYSTACK_SECRET_KEY;

const PAYSTACK_API = "https://api.paystack.co";

interface InitializePaymentParams {
  email: string;
  amount: number; // Amount in kobo (GHS * 100)
  reference: string;
  metadata?: Record<string, unknown>;
  callback_url?: string;
}

interface PaystackResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

interface VerifyPaymentResponse {
  status: boolean;
  message: string;
  data: {
    status: string;
    reference: string;
    amount: number;
    metadata: Record<string, unknown>;
  };
}

export async function initializePayment(params: InitializePaymentParams): Promise<PaystackResponse> {
  const body: Record<string, unknown> = {
    email: params.email,
    amount: params.amount,
    reference: params.reference,
    metadata: params.metadata,
    channels: ["mobile_money"],
  };

  if (params.callback_url) {
    body.callback_url = params.callback_url;
  }

  const response = await fetch(`${PAYSTACK_API}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Payment initialization failed");
  }

  return response.json();
}

export async function verifyPayment(reference: string): Promise<VerifyPaymentResponse> {
  const response = await fetch(`${PAYSTACK_API}/transaction/verify/${reference}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || "Payment verification failed");
  }

  return response.json();
}

export function generateReference(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `DG-${timestamp}-${random}`.toUpperCase();
}
