import Stripe from 'stripe';

let stripeClient: Stripe | null = null;

export function isStripeConfigured(): boolean {
  return !!process.env.STRIPE_SECRET_KEY;
}

export function getStripeClient(): Stripe | null {
  if (!stripeClient && process.env.STRIPE_SECRET_KEY) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: '2025-08-27.basil',
    });
  }
  return stripeClient;
}

export function getStripeClientOrThrow(): Stripe {
  const client = getStripeClient();
  if (!client) {
    throw new Error('STRIPE_SECRET_KEY environment variable is not set');
  }
  return client;
}

export async function getUncachableStripeClient(): Promise<Stripe | null> {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }
  return new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2025-08-27.basil',
  });
}

export function getStripePublishableKey(): string | null {
  return process.env.STRIPE_PUBLISHABLE_KEY || process.env.VITE_STRIPE_PUBLISHABLE_KEY || null;
}

export function getStripeSecretKey(): string | null {
  return process.env.STRIPE_SECRET_KEY || null;
}

export async function getStripeSync(): Promise<any> {
  console.warn('stripe-replit-sync is not available outside of Replit environment');
  return null;
}
