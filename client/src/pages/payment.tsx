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
import { CreditCard, Loader2, CheckCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

// Load Stripe outside component to avoid recreating on every render
const stripePromise = import.meta.env.VITE_STRIPE_PUBLIC_KEY 
  ? loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY)
  : null;

function CheckoutForm({ amount, onBack }: { amount: string; onBack: () => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Check for success in URL (after redirect) and clear it
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      setPaymentSuccess(true);
      toast({
        title: t('payment.paymentSuccess'),
        description: 'Your payment has been processed successfully!',
      });
      // Clear the success parameter from URL to allow new payments
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [t, toast]);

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
        description: 'Your payment has been processed successfully!',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        onClick={onBack}
        className="hover-elevate"
        data-testid="button-back-payment"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Change Amount
      </Button>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-4 rounded-lg border border-primary/20 bg-card/50">
          <PaymentElement />
        </div>
        
        {paymentSuccess && (
          <Alert className="border-green-500/50 bg-green-500/10">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <AlertTitle className="text-green-500">{t('payment.paymentSuccess')}</AlertTitle>
            <AlertDescription className="text-foreground/80">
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
          ) : paymentSuccess ? (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Payment Complete
            </>
          ) : (
            <>
              <CreditCard className="mr-2 h-4 w-4" />
              {t('payment.payNow')} ${amount}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

export default function Payment() {
  const [clientSecret, setClientSecret] = useState("");
  const [amount, setAmount] = useState("50.00");
  const [isCreatingIntent, setIsCreatingIntent] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  // Check for success in URL on page load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('success') === 'true') {
      setShowSuccessMessage(true);
      toast({
        title: t('payment.paymentSuccess'),
        description: 'Your payment has been processed successfully!',
      });
      // Clear the success parameter from URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [t, toast]);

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

  const resetPayment = () => {
    setClientSecret("");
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
        <Card className="border-primary/20 bg-card/95 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle className="text-3xl">{t('payment.title')}</CardTitle>
                <CardDescription className="text-lg">{t('payment.subtitle')}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {showSuccessMessage && (
              <Alert className="border-green-500/50 bg-green-500/10">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <AlertTitle className="text-green-500">{t('payment.paymentSuccess')}</AlertTitle>
                <AlertDescription className="text-foreground/80">
                  Your payment has been processed successfully! You can make another payment below.
                </AlertDescription>
              </Alert>
            )}
            <div className="space-y-3">
              <Label htmlFor="amount" className="text-base font-medium">
                {t('payment.amount')} (USD)
              </Label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-bold text-foreground/60">
                  $
                </span>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.50"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="50.00"
                  className="pl-10 text-2xl h-14 font-bold border-primary/30"
                  data-testid="input-payment-amount"
                />
              </div>
              <p className="text-sm text-muted-foreground">
                Minimum amount: $0.50
              </p>
            </div>

            <Alert className="border-primary/30 bg-primary/5">
              <CreditCard className="h-4 w-4 text-primary" />
              <AlertTitle className="text-primary">{t('payment.methods')}</AlertTitle>
              <AlertDescription>
                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-foreground/80">{t('payment.card')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-foreground/80">{t('payment.paypal')}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-foreground/80">{t('payment.applePay')}</span>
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
                <>
                  Continue to Payment - ${amount}
                </>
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
      <Card className="border-primary/20 bg-card/95 backdrop-blur-sm">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-primary/10 border border-primary/20">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-3xl">{t('payment.title')}</CardTitle>
              <CardDescription className="text-lg">
                Amount: ${amount} USD
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm amount={amount} onBack={resetPayment} />
          </Elements>
        </CardContent>
      </Card>
    </div>
  );
}
