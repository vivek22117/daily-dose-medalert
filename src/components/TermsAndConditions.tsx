import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { ModeToggle } from "./theme/mode-toggle";

export default function TermsAndConditions() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 dark:from-emerald-950 to-teal-50 dark:to-teal-950 p-4">
      {/* Top bar theme toggle */}
      <ModeToggle floating />
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="text-center bg-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-3xl font-bold">
              Terms and Conditions
            </CardTitle>
            <p className="text-emerald-100 mt-2">Last updated: July 2, 2025</p>
          </CardHeader>

          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Introduction
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Welcome to DoubleDigit Solutions. These Terms and Conditions
                (&quot;Terms&quot;) govern your use of our website and services.
                By accessing or using our services, you agree to be bound by
                these Terms.
              </p>
            </section>

            <Separator />

            {/* User Eligibility */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                User Eligibility
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                To use our services, you must:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Be at least 16 years of age</li>
                <li>
                  Have the legal capacity to enter into binding agreements
                </li>
                <li>
                  Provide accurate and complete information during registration
                </li>
                <li>
                  Maintain the confidentiality of your account credentials
                </li>
              </ul>
            </section>

            <Separator />

            {/* Privacy */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Privacy
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Your privacy is important to us. Our Privacy Policy explains how
                we collect, use, and protect your information. By using our
                services, you consent to the collection and use of information
                as described in our Privacy Policy.
              </p>
            </section>

            <Separator />

            {/* Service Evolution */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Service Evolution
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We continuously improve our services and may modify, update, or
                discontinue features at any time. We will provide reasonable
                notice of significant changes that may affect your use of our
                services.
              </p>
            </section>

            <Separator />

            {/* User Responsibilities */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                User Responsibilities
              </h2>
              <p className="text-muted-foreground mb-3">
                As a user of our services, you are responsible for:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Maintaining the security of your account</li>
                <li>Using our services in compliance with applicable laws</li>
                <li>Respecting the intellectual property rights of others</li>
                <li>
                  Not engaging in any prohibited activities as outlined in these
                  Terms
                </li>
                <li>
                  Providing accurate information and keeping it up to date
                </li>
              </ul>
            </section>

            <Separator />

            {/* Fees and Payments */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Fees and Payments
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                Some of our services may require payment. When applicable:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>All fees are clearly displayed before purchase</li>
                <li>
                  Payments are processed securely through third-party providers
                </li>
                <li>Refunds are subject to our refund policy</li>
                <li>You are responsible for any applicable taxes</li>
              </ul>
            </section>

            <Separator />

            {/* Permitted Use */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Permitted Use
              </h2>
              <p className="text-muted-foreground mb-3">
                You may use our services for lawful purposes only. Permitted
                uses include:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Accessing educational content and resources</li>
                <li>Participating in courses and training programs</li>
                <li>Communicating with instructors and other users</li>
                <li>Using tools and features as intended</li>
              </ul>
            </section>

            <Separator />

            {/* Intellectual Property */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Intellectual Property
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                All content, materials, and intellectual property on our
                platform are owned by DoubleDigit Solutions or our licensors.
                You may not reproduce, distribute, or create derivative works
                without our express written permission.
              </p>
            </section>

            <Separator />

            {/* Prohibited Activities */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Prohibited Activities
              </h2>
              <p className="text-muted-foreground mb-3">
                The following activities are strictly prohibited:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Violating any applicable laws or regulations</li>
                <li>Infringing on intellectual property rights</li>
                <li>Distributing malware or harmful code</li>
                <li>Attempting to gain unauthorized access to our systems</li>
                <li>Harassing or threatening other users</li>
                <li>Sharing inappropriate or offensive content</li>
                <li>
                  Using our services for commercial purposes without permission
                </li>
              </ul>
            </section>

            <Separator />

            {/* Third-Party Links */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Third-Party Links
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Our services may contain links to third-party websites or
                services. We are not responsible for the content, privacy
                practices, or terms of service of these third parties. Use of
                third-party services is at your own risk.
              </p>
            </section>

            <Separator />

            {/* Disclaimers */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Disclaimers
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Our services are provided &quot;as is&quot; without warranties
                of any kind. We do not guarantee that our services will be
                uninterrupted, error-free, or meet your specific requirements.
                Use of our services is at your own risk.
              </p>
            </section>

            <Separator />

            {/* Limitation of Liability */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Limitation of Liability
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                To the maximum extent permitted by law, DoubleDigit Solutions
                shall not be liable for any indirect, incidental, special, or
                consequential damages arising from your use of our services. Our
                total liability shall not exceed the amount paid by you for our
                services.
              </p>
            </section>

            <Separator />

            {/* Indemnification */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Indemnification
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                You agree to indemnify and hold harmless DoubleDigit Solutions
                from any claims, damages, or expenses arising from your use of
                our services, violation of these Terms, or infringement of any
                rights of another party.
              </p>
            </section>

            <Separator />

            {/* Termination */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Termination
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We may terminate or suspend your access to our services at any
                time, with or without cause, and with or without notice. You may
                also terminate your account at any time by contacting us.
              </p>
            </section>

            <Separator />

            {/* Monitoring */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Monitoring
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right to monitor user activity and content to
                ensure compliance with these Terms and to protect the safety and
                security of our platform and users.
              </p>
            </section>

            <Separator />

            {/* Dispute Resolution */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Dispute Resolution
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-3">
                Any disputes arising from these Terms or your use of our
                services shall be resolved as follows:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>These Terms are governed by the laws of India</li>
                <li>The courts in Pune, India have exclusive jurisdiction</li>
                <li>
                  We encourage good faith efforts to resolve disputes amicably
                </li>
                <li>Legal action should be a last resort</li>
              </ul>
            </section>

            <Separator />

            {/* Changes to Terms */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Changes to Terms
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update these Terms from time to time. We will notify you
                of any material changes by posting the new Terms on this page
                and updating the &quot;Last updated&quot; date. Your continued
                use of our services constitutes acceptance of the updated Terms.
              </p>
            </section>

            <Separator />

            {/* Contact Us */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Contact Us
              </h2>
              <p className="text-muted-foreground mb-3">
                If you have any questions about these Terms and Conditions,
                please contact us at:
              </p>
              <div className="bg-emerald-50 dark:bg-emerald-950/40 p-4 rounded-lg border border-emerald-200 dark:border-emerald-800">
                <p className="text-foreground/80">
                  <strong>Email:</strong>{" "}
                  <a
                    href="mailto:support@doubledigit-solutions.com"
                    className="text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 underline"
                  >
                    support@doubledigit-solutions.com
                  </a>
                </p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
