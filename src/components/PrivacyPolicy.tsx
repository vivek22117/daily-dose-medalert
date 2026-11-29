import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { ModeToggle } from "./theme/mode-toggle";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 dark:from-emerald-950 to-teal-50 dark:to-teal-950 p-4">
      {/* Top bar theme toggle */}
      <ModeToggle floating />
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="text-center bg-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-3xl font-bold">Privacy Policy</CardTitle>
            <p className="text-emerald-100 mt-2">Last updated: July 2, 2025</p>
          </CardHeader>

          <CardContent className="p-8 space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Introduction
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                At Cloud Engineer Academy, we take your privacy seriously. This
                Privacy Policy explains how we collect, use, disclose, and
                safeguard your information when you visit our website and use
                our services.
              </p>
            </section>

            <Separator />

            {/* Information We Collect */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Information We Collect
              </h2>

              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-medium text-foreground/80 mb-3">
                    Personal Information
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    We may collect personal information that you voluntarily
                    provide, including but not limited to:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>Name and email address</li>
                    <li>Billing information and payment details</li>
                    <li>Account credentials</li>
                    <li>Course progress and completion data</li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-xl font-medium text-foreground/80 mb-3">
                    Automatically Collected Information
                  </h3>
                  <p className="text-muted-foreground mb-3">
                    When you visit our website, we automatically collect certain
                    information, including:
                  </p>
                  <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                    <li>Device and browser information</li>
                    <li>IP address and location data</li>
                    <li>Usage patterns and preferences</li>
                    <li>Cookies and similar tracking technologies</li>
                  </ul>
                </div>
              </div>
            </section>

            <Separator />

            {/* How We Use Your Information */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                How We Use Your Information
              </h2>
              <p className="text-muted-foreground mb-3">
                We use the collected information for various purposes,
                including:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Providing and maintaining our services</li>
                <li>Processing your purchases and payments</li>
                <li>Sending you important updates and communications</li>
                <li>Improving our course content and user experience</li>
                <li>Analyzing usage patterns and optimizing our website</li>
                <li>Preventing fraud and ensuring security</li>
              </ul>
            </section>

            <Separator />

            {/* Information Sharing */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Information Sharing
              </h2>
              <p className="text-muted-foreground mb-3">
                We do not sell, trade, or rent your personal information to
                third parties. We may share your information with:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>
                  Service providers who assist in operating our website and
                  services
                </li>
                <li>Payment processors for secure transaction handling</li>
                <li>Legal authorities when required by law</li>
              </ul>
            </section>

            <Separator />

            {/* Data Security */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Data Security
              </h2>
              <p className="text-muted-foreground mb-3">
                We implement appropriate security measures to protect your
                personal information, including:
              </p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Encryption of sensitive data</li>
                <li>Regular security assessments</li>
                <li>Secure data storage practices</li>
                <li>Limited access to personal information</li>
              </ul>
            </section>

            <Separator />

            {/* Your Rights */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Your Rights
              </h2>
              <p className="text-muted-foreground mb-3">You have the right to:</p>
              <ul className="list-disc list-inside text-muted-foreground space-y-1 ml-4">
                <li>Access your personal information</li>
                <li>Correct inaccurate data</li>
                <li>Request deletion of your data</li>
                <li>Opt-out of marketing communications</li>
                <li>Data portability</li>
              </ul>
            </section>

            <Separator />

            {/* Cookies */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Cookies
              </h2>
              <p className="text-muted-foreground">
                We use cookies and similar tracking technologies to enhance your
                experience on our website. You can control cookie settings
                through your browser preferences.
              </p>
            </section>

            <Separator />

            {/* Children's Privacy */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Children's Privacy
              </h2>
              <p className="text-muted-foreground">
                Our services are not intended for individuals under the age of
                16. We do not knowingly collect personal information from
                children.
              </p>
            </section>

            <Separator />

            {/* Changes to Privacy Policy */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Changes to Privacy Policy
              </h2>
              <p className="text-muted-foreground">
                We may update this Privacy Policy from time to time. We will
                notify you of any changes by posting the new Privacy Policy on
                this page and updating the &quot;Last updated&quot; date.
              </p>
            </section>

            <Separator />

            {/* Contact Us */}
            <section>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                Contact Us
              </h2>
              <p className="text-muted-foreground mb-3">
                If you have any questions about this Privacy Policy, please
                contact us at:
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
