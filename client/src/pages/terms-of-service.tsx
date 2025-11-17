import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { useLocation } from "wouter";

export default function TermsOfService() {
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
              <FileText className="h-8 w-8 text-primary" />
              <CardTitle className="text-3xl">Terms of Service</CardTitle>
            </div>
            <p className="text-muted-foreground mt-2">Last updated: November 17, 2025</p>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none dark:prose-invert space-y-6">
            <section>
              <h2 className="text-xl font-semibold mb-3">Agreement to Terms</h2>
              <p>
                By accessing or using AutoRAY, you agree to be bound by these Terms of Service. If you disagree with 
                any part of these terms, you may not access the service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Description of Service</h2>
              <p>
                AutoRAY provides an AI-powered vehicle maintenance tracking platform that includes features such as 
                multi-vehicle management, maintenance record tracking, AI-powered insights, parts finder, car finder, 
                3D holographic vehicle visualization, and user-generated content sharing (Reels).
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">User Accounts</h2>
              <p className="mb-2">When creating an account, you agree to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Provide accurate, current, and complete information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Promptly update any changes to your information</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Notify us immediately of any unauthorized use of your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">User Content and Conduct</h2>
              <p className="mb-2">You are responsible for the content you upload. You agree NOT to:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Upload content that is illegal, harmful, threatening, abusive, or hateful</li>
                <li>Infringe on intellectual property rights of others</li>
                <li>Upload content containing viruses or malicious code</li>
                <li>Harass, stalk, or harm other users</li>
                <li>Spam or engage in fraudulent activity</li>
                <li>Impersonate another person or entity</li>
                <li>Upload content depicting illegal activities or dangerous vehicle modifications</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Intellectual Property Rights</h2>
              <p className="mb-2">
                <strong>Your Content:</strong> You retain ownership of content you upload. By uploading content to AutoRAY, 
                you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and display your 
                content in connection with operating and promoting the service.
              </p>
              <p>
                <strong>Our Content:</strong> The AutoRAY platform, including its design, features, and functionality, 
                is owned by us and protected by copyright, trademark, and other intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">AI-Powered Features</h2>
              <p>
                AutoRAY uses AI technology to provide maintenance insights and recommendations. While we strive for accuracy, 
                AI-generated suggestions should not replace professional mechanical advice. Always consult qualified mechanics 
                for critical vehicle issues. We are not liable for decisions made based on AI recommendations.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Payment and Subscriptions</h2>
              <p>
                Some features may require payment. By subscribing to paid services, you agree to pay all fees and charges 
                associated with your account. Payments are processed securely through Stripe. Subscriptions automatically 
                renew unless cancelled before the renewal date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Disclaimer of Warranties</h2>
              <p>
                THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT GUARANTEE 
                THAT THE SERVICE WILL BE UNINTERRUPTED, SECURE, OR ERROR-FREE. MAINTENANCE DATA AND AI INSIGHTS ARE PROVIDED 
                FOR INFORMATIONAL PURPOSES ONLY.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Limitation of Liability</h2>
              <p>
                TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, 
                CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF PROFITS, DATA, OR OTHER INTANGIBLE LOSSES ARISING 
                FROM YOUR USE OF THE SERVICE.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Third-Party Services</h2>
              <p>
                Our service integrates with third-party services (OpenAI, Stripe, NHTSA, Google Cloud). Your use of these 
                services is subject to their respective terms and privacy policies. We are not responsible for third-party 
                services.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Termination</h2>
              <p>
                We may terminate or suspend your account immediately, without prior notice, for any reason, including 
                violation of these Terms. Upon termination, your right to use the service will cease immediately. You 
                may also delete your account at any time from your profile settings.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Changes to Terms</h2>
              <p>
                We reserve the right to modify these Terms at any time. We will notify you of material changes by updating 
                the "Last updated" date. Continued use of the service after changes constitutes acceptance of the new Terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Governing Law</h2>
              <p>
                These Terms shall be governed by and construed in accordance with applicable laws, without regard to 
                conflict of law provisions. Any disputes shall be resolved through binding arbitration.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Contact Information</h2>
              <p>
                For questions about these Terms of Service, please contact us through the platform's support features 
                or by using the contact information provided in your account settings.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
