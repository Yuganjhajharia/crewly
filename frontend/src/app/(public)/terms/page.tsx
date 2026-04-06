export const metadata = {
  title: "Terms of Service – Crewly",
  description: "Crewly Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="py-20">
      <div className="max-w-3xl mx-auto px-4 md:px-6 lg:px-8">
        <h1 className="text-4xl font-semibold text-text-primary mb-8">
          Terms of Service
        </h1>
        <div className="prose prose-gray max-w-none space-y-6 text-text-secondary leading-relaxed">
          <p className="text-sm text-text-muted">Last updated: February 2026</p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using the Crewly platform (&ldquo;Service&rdquo;), you agree to be
            bound by these Terms of Service. If you do not agree to these terms,
            do not use the Service.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            2. Description of Service
          </h2>
          <p>
            Crewly is a B2B Resource Marketplace platform that connects companies
            needing skilled resources with staffing agencies and companies that
            have available resources. The platform enables real-time contractor
            availability visibility, transparent day-rate pricing, and instant
            digital booking.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            3. User Accounts
          </h2>
          <p>
            Users may register as Vendors, Clients, or Both. You are responsible
            for maintaining the confidentiality of your account credentials and
            for all activities that occur under your account.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            4. Booking & Payments
          </h2>
          <p>
            All bookings made through Crewly are agreements between the Client
            and Vendor parties. Crewly facilitates the connection but is not a
            party to the employment or service agreement between users.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            5. User Conduct
          </h2>
          <p>
            Users agree not to misuse the platform, post inaccurate information,
            or engage in fraudulent activity. All resource listings must be
            accurate and reflect real available personnel.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            6. Limitation of Liability
          </h2>
          <p>
            Crewly provides the platform &ldquo;as is&rdquo; and shall not be liable for any
            indirect, incidental, or consequential damages arising from the use
            of the Service.
          </p>

          <h2 className="text-xl font-semibold text-text-primary mt-8 mb-3">
            7. Contact
          </h2>
          <p>
            For any questions about these Terms, please contact us at{" "}
            <a href="mailto:legal@crewly.io" className="text-primary hover:underline">
              legal@crewly.io
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
