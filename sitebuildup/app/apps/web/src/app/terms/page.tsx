// @ts-nocheck
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BUSINESS } from "@/data/business";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-linear-to-br from-black via-[#050510] to-[#050510] text-white">
      <Header />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-5xl font-bold mb-6 bg-linear-to-r from-[#9333EA] to-[#4F46E5] bg-clip-text text-transparent">
            Terms of Service
          </h1>
          <p className="text-white/70 text-lg">
            Last updated: December 2026
          </p>
        </div>

        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-8 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Who we are
            </h2>
            <p className="text-white/80 leading-relaxed">
              SiteBuildUp is an unincorporated sole-trader business operated
              by {BUSINESS.proprietor}, trading as SiteBuildUp from{" "}
              {BUSINESS.address.full}. There is no company number, because
              SiteBuildUp is not a limited company.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Acceptance of Terms
            </h2>
            <p className="text-white/80 leading-relaxed">
              By accessing and using our website and services, you accept and
              agree to be bound by the terms and provision of this agreement. If
              you do not agree to abide by the above, please do not use this
              service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Services Provided
            </h2>
            <p className="text-white/80 leading-relaxed mb-4">
              We provide digital services including but not limited to:
            </p>
            <ul className="list-disc list-inside text-white/80 space-y-2">
              <li>Website design and development</li>
              <li>E-commerce solutions</li>
              <li>Mobile application development</li>
              <li>AI and automation integration</li>
              <li>SEO and digital marketing services</li>
              <li>Business process automation</li>
              <li>Technical consulting and support</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Use License
            </h2>
            <p className="text-white/80 leading-relaxed mb-4">
              Permission is granted to temporarily download one copy of the
              materials on our website for personal, non-commercial transitory
              viewing only. This is the grant of a license, not a transfer of
              title, and under this license you may not:
            </p>
            <ul className="list-disc list-inside text-white/80 space-y-2">
              <li>Modify or copy the materials</li>
              <li>Use the materials for any commercial purpose</li>
              <li>Attempt to decompile or reverse engineer any software</li>
              <li>Remove any copyright or other proprietary notations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Client Responsibilities
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">
                  Content and Materials
                </h3>
                <ul className="list-disc list-inside text-white/80 space-y-2">
                  <li>Provide accurate and timely content for projects</li>
                  <li>
                    Ensure all provided materials are legally owned or licensed
                  </li>
                  <li>Obtain necessary permissions for copyrighted content</li>
                  <li>
                    Review and approve deliverables within agreed timeframes
                  </li>
                </ul>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">
                  Communication and Cooperation
                </h3>
                <ul className="list-disc list-inside text-white/80 space-y-2">
                  <li>Respond to requests for information promptly</li>
                  <li>Provide clear project requirements and feedback</li>
                  <li>Maintain professional communication standards</li>
                  <li>Honor payment terms and schedules</li>
                </ul>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Payment Terms
            </h2>
            <div className="space-y-4">
              <p className="text-white/80 leading-relaxed">
                Payment terms will be specified in individual project
                agreements. General terms include:
              </p>
              <ul className="list-disc list-inside text-white/80 space-y-2">
                <li>{BUSINESS.paymentSchedule}</li>
                <li>Invoices are due within 30 days unless otherwise agreed</li>
                <li>Late payments may incur additional fees</li>
                <li>Work may be suspended for overdue accounts</li>
                <li>All prices are exclusive of applicable taxes</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Cancellation and refunds
            </h2>
            <p className="text-white/80 leading-relaxed">
              {BUSINESS.cancellation}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              If we deliver late
            </h2>
            <div className="space-y-4">
              <p className="text-white/80 leading-relaxed">
                {BUSINESS.guarantee}
              </p>
              <p className="text-white/80 leading-relaxed">
                {BUSINESS.liabilityCap} These terms are governed by the law of{" "}
                {BUSINESS.governingLaw}.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Intellectual Property
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">
                  Client Ownership
                </h3>
                <p className="text-white/80 leading-relaxed">
                  Upon full payment, clients retain ownership of
                  custom-developed websites, applications, and original content
                  created specifically for their project.
                </p>
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2 text-white">
                  Our Ownership
                </h3>
                <p className="text-white/80 leading-relaxed">
                  We retain ownership of our methodologies, techniques, general
                  knowledge, and any pre-existing intellectual property used in
                  delivering services.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Project Timelines
            </h2>
            <p className="text-white/80 leading-relaxed mb-4">
              Project timelines are estimates based on the scope of work and
              client cooperation. Delays may occur due to:
            </p>
            <ul className="list-disc list-inside text-white/80 space-y-2">
              <li>Late delivery of client materials or feedback</li>
              <li>Changes to project scope or requirements</li>
              <li>Technical complexities or third-party dependencies</li>
              <li>Force majeure events beyond our control</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Limitation of Liability
            </h2>
            <p className="text-white/80 leading-relaxed mb-4">
              Our liability for any claim arising from our services shall not
              exceed the total amount paid by the client for the specific
              project. We are not liable for:
            </p>
            <ul className="list-disc list-inside text-white/80 space-y-2">
              <li>Indirect, incidental, or consequential damages</li>
              <li>Loss of profits, data, or business opportunities</li>
              <li>Third-party actions or content</li>
              <li>Issues arising from client-provided materials</li>
              <li>Downtime or technical issues beyond our control</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Warranty and Support
            </h2>
            <div className="space-y-4">
              <p className="text-white/80 leading-relaxed">
                We provide a limited warranty on our deliverables:
              </p>
              <ul className="list-disc list-inside text-white/80 space-y-2">
                <li>
                  30-90 days warranty on technical functionality (as specified
                  in project agreement)
                </li>
                <li>Bug fixes for issues present at delivery</li>
                <li>Basic technical support during warranty period</li>
                <li>
                  Warranty void if client modifies delivered code without
                  authorization
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Termination
            </h2>
            <p className="text-white/80 leading-relaxed mb-4">
              Either party may terminate a project agreement with written
              notice. Upon termination:
            </p>
            <ul className="list-disc list-inside text-white/80 space-y-2">
              <li>Client pays for work completed up to termination date</li>
              <li>We deliver completed work portions upon payment</li>
              <li>Confidential information remains protected</li>
              <li>Each party returns the other's proprietary materials</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Confidentiality
            </h2>
            <p className="text-white/80 leading-relaxed">
              We respect the confidentiality of client information and maintain
              strict confidentiality agreements. We will not disclose sensitive
              business information, data, or proprietary details without
              explicit written consent.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Governing Law
            </h2>
            <p className="text-white/80 leading-relaxed">
              These terms and conditions are governed by and construed in
              accordance with the laws of England and Wales, and you irrevocably
              submit to the exclusive jurisdiction of the courts of England and
              Wales.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Changes to Terms
            </h2>
            <p className="text-white/80 leading-relaxed">
              We reserve the right to revise these terms at any time. Updated
              terms will be posted on this page with the revision date.
              Continued use of our services constitutes acceptance of revised
              terms.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4 text-[#9333EA]">
              Contact Information
            </h2>
            <p className="text-white/80 leading-relaxed mb-4">
              For questions about these terms of service, please contact us:
            </p>
            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <p className="text-white/80">
                <strong>Email:</strong> hello@sitebuildup.co.uk
                <br />
                <strong>Address:</strong> 71-75 Shelton Street, London, WC2H
                9JQ, United Kingdom
                <br />
                <strong>Phone:</strong> +44 7842 630368
              </p>
            </div>
          </section>
        </div>

        {/* Cross-links to related pages */}
        <div className="mt-8 text-center text-white/50 text-sm">
          <p>
            See also our{" "}
            <a
              href="/privacy"
              className="text-[#9333EA] hover:text-[#C084FC] underline"
            >
              Privacy Policy
            </a>{" "}
            and{" "}
            <a
              href="/cookies"
              className="text-[#9333EA] hover:text-[#C084FC] underline"
            >
              Cookie Policy
            </a>
            .
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
