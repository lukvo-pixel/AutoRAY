// Payment page with Stripe integration - supports cards, PayPal, Apple Pay
// Based on javascript_stripe blueprint
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CreditCard, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Load Stripe outside component to avoid recreating on every render
const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

function CheckoutForm() {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + '/payment?success=true',
      },
    });

    if (error) {
      toast({
        title: t('payment.paymentFailed'),
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    } else {
      setPaymentSuccess(true);
      toast({
        title: t('payment.paymentSuccess'),
        description: t('payment.paymentSuccess'),
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      
      {paymentSuccess && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertTitle>{t('payment.paymentSuccess')}</AlertTitle>
          <AlertDescription>
            Your payment has been processed successfully!
          </AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={!stripe || isProcessing || paymentSuccess}
        className="w-full"
        size="lg"
        data-testid="button-submit-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {t('payment.processing')}
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            {t('payment.payNow')}
          </>
        )}
      </Button>
    </form>
  );
}

export default function Payment() {
  const [clientSecret, setClientSecret] = useState("");
  const [amount, setAmount] = useState("50.00");
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const createPaymentIntent = async () => {
    setIsCreatingIntent(true);
    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", { 
        amount: parseFloat(amount) 
      });
      const data = await response.json();
      setClientSecret(data.clientSecret);
    } catch (error: any) {
      toast({
        title: "Payment Setup Error",
        description: error.message || "Failed to initialize payment",
        variant: "destructive",
      });
    } finally {
      setIsCreatingIntent(false);
    }
  };

  if (!stripePromise) {
    return (
      <div className="container mx-auto p-6 max-w-2xl">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Payment Not Configured</AlertTitle>
          <AlertDescription>
            Payment processing is not available. Please configure Stripe API keys.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="container mx-auto p-6 max-w-2xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <CreditCard className="h-8 w-8 text-primary" />
              <div>
                <CardTitle className="text-2xl">{t('payment.title')}</CardTitle>
                <CardDescription>{t('payment.subtitle')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="amount">{t('payment.amount')} (USD)</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.50"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="50.00"
                data-testid="input-payment-amount"
              />
            </div>

            <Alert>
              <CreditCard className="h-4 w-4" />
              <AlertTitle>{t('payment.methods')}</AlertTitle>
              <AlertDescription>
                <div className="mt-2 space-y-1">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{t('payment.card')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{t('payment.paypal')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span>{t('payment.applePay')}</span>
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            <Button
              onClick={createPaymentIntent}
              disabled={isCreatingIntent || !amount || parseFloat(amount) < 0.50}
              className="w-full"
              size="lg"
              data-testid="button-create-payment"
            >
              {isCreatingIntent ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t('common.loading')}
                </>
              ) : (
                `Continue to Payment - $${amount}`
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Render Stripe checkout form
  return (
    <div className="container mx-auto p-6 max-w-2xl">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <CreditCard className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="text-2xl">{t('payment.title')}</CardTitle>
              <CardDescription>
                Amount: ${amount} USD
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm />
          </Elements>
        </CardContent>
      </Card>
    </div>
  );
}
