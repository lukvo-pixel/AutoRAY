import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";
import { useLocation } from "wouter";

export default function PrivacyPolicy() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container max-w-4xl mx-auto px-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-6"
          data-testid="button-back-home"
        >
          ← Back to Home
        </Button>

        <Card className="glass-elevated">
          <CardHeader>
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              <CardTitle className="text-3xl">Privacy Policy</CardTitle>
            </div>
            <p className="text-muted-foreground mt-2">Last updated: November 17, 2025</p>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none dark:prose-invert space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">Introduction</h2>
              <p>
                Welcome to AutoRAY. We are committed to protecting your personal information and your right to privacy. 
                This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our vehicle maintenance tracking platform.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Information We Collect</h2>
              <p className="mb-2">We collect information that you provide directly to us:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>Account Information:</strong> Name, email address, profile picture</li>
                <li><strong>Contact Information:</strong> Phone number, work email, social media handles, location</li>
                <li><strong>Vehicle Information:</strong> Make, model, year, VIN, mileage, and maintenance records</li>
                <li><strong>User-Generated Content:</strong> Photos, videos, and text you upload to Reels</li>
                <li><strong>Payment Information:</strong> Processed securely through Stripe (we do not store payment card details)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">How We Use Your Information</h2>
              <ul className="list-disc pl-6 space-y-1">
                <li>Provide, maintain, and improve our services</li>
                <li>Process your transactions and send related information</li>
                <li>Send you technical notices, updates, and support messages</li>
                <li>Respond to your comments and questions</li>
                <li>Provide AI-powered maintenance insights and recommendations</li>
                <li>Enable social features like Reels sharing and community interaction</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Information Sharing</h2>
              <p className="mb-2">We may share your information in the following situations:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li><strong>With Your Consent:</strong> We may share your information when you give us permission</li>
                <li><strong>Service Providers:</strong> Third-party vendors who perform services on our behalf (hosting, analytics, payment processing)</li>
                <li><strong>Public Content:</strong> Information you choose to make public through Reels is visible to other users</li>
                <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">AI and Data Processing</h2>
              <p>
                AutoRAY uses AI (OpenAI GPT) to provide maintenance insights and analyze uploaded receipts. 
                When you use AI features, your queries and uploaded images are sent to OpenAI for processing. 
                This data is used solely to provide you with service recommendations and is not used for AI model training.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Data Storage and Security</h2>
              <p>
                We use industry-standard security measures to protect your information. Your data is stored on secure servers 
                (Neon Database for structured data, Google Cloud Storage for uploaded media). However, no method of transmission 
                over the Internet is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Your Rights</h2>
              <p className="mb-2">You have the right to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Access and receive a copy of your personal data</li>
                <li>Correct inaccurate or incomplete information</li>
                <li>Request deletion of your personal data</li>
                <li>Object to or restrict certain processing of your data</li>
                <li>Withdraw consent at any time</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Children's Privacy</h2>
              <p>
                Our service is not directed to children under 13 years of age. We do not knowingly collect personal 
                information from children under 13. If you become aware that a child has provided us with personal data, 
                please contact us.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Changes to This Policy</h2>
              <p>
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the 
                new Privacy Policy on this page and updating the "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Contact Us</h2>
              <p>
                If you have questions about this Privacy Policy, please contact us through the platform's support features 
                or by using the contact information provided in your account settings.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
