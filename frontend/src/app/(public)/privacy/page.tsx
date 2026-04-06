export const metadata = {
  title: "Privacy Policy – Crewly",
  description: "Crewly Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="py-20">
      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
        <h1 className="text-4xl font-semibold text-text-primary mb-8">
          Privacy Policy
        </h1>
        <div className="prose prose-gray max-w-none space-y-6 text-text-secondary leading-relaxed">
          <p className="text-sm text-text-muted">Last updated: February 2026</p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            1. Information We Collect
          </h2>
          <p>
            We collect information you provide when creating an account, listing
            contractors, or making booking requests. This includes names, email
            addresses, company details, and resource information.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            2. How We Use Information
          </h2>
          <p>
            We use your information to operate the platform, facilitate bookings,
            send notifications, improve our service, and communicate with you
            about your account and bookings.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            3. Information Sharing
          </h2>
          <p>
            We share resource information with clients who are browsing the
            marketplace and booking information between parties involved in a
            booking. We do not sell your personal data to third parties.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            4. Data Security
          </h2>
          <p>
            We implement industry-standard security measures to protect your data,
            including encryption in transit and at rest, regular security audits,
            and access controls.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            5. Your Rights
          </h2>
          <p>
            Under GDPR, you have the right to access, correct, delete, or export
            your personal data. You can exercise these rights by contacting us at{" "}
            <a href="mailto:privacy@crewly.io" className="text-primary hover:underline">
              privacy@crewly.io
            </a>
            .
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            6. Cookies
          </h2>
          <p>
            We use essential cookies to operate the platform and analytics cookies
            to understand usage patterns. You can manage your cookie preferences
            in your browser settings.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            7. Contact
          </h2>
          <p>
            For privacy-related inquiries, contact our Data Protection Officer at{" "}
            <a href="mailto:privacy@crewly.io" className="text-primary hover:underline">
              privacy@crewly.io
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
