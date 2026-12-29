// @ts-nocheck
"use client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlogPostSchema from "@/components/seo/BlogPostSchema";
import {
  Calendar,
  Clock,
  User,
  ArrowLeft,
  CheckCircle,
  ArrowRight,
  Shield,
  AlertTriangle,
} from "lucide-react";

export default function SecureWebAuthPage() {
  return (
    <div className="min-h-screen bg-[#050510]">
      <BlogPostSchema
        slug="secure-web-authentication"
        title="Web Authentication Best Practices 2025: Protect Your Business Website from Attacks"
        description="74% of UK data breaches involve weak credentials. Here's how to secure your website before it becomes a target."
      />
      <Header />
      <article className="max-w-4xl mx-auto px-4 sm:px-6 pt-32 pb-20">
        <a
          href="/blog"
          className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-10 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </a>

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 bg-[#10B981]/10 border border-[#10B981]/20 rounded-full px-4 py-1.5 text-sm text-[#10B981] font-medium mb-6">
            Security
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight mb-6">
            Web Authentication Best Practices 2025: Protect Your Business
            Website from Attacks
          </h1>
          <p className="text-xl text-white/60 leading-relaxed mb-8">
            74% of UK data breaches involve weak credentials. Here's how to
            secure your website before it becomes a target.
          </p>
          <div className="flex flex-wrap gap-6 text-sm text-white/40">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" /> SiteBuildUp Security Team
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" /> September 2025
            </span>
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4" /> 10 min read
            </span>
          </div>
        </div>

        <div
          className="w-full h-64 rounded-2xl mb-12 flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #0d2218, #0d1a2e)" }}
        >
          <div className="text-center">
            <Shield className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <p className="text-white/40 text-sm">
              Securing Your Web Applications
            </p>
          </div>
        </div>

        <div className="space-y-8 text-white/75 leading-relaxed">
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 flex gap-4">
            <AlertTriangle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-white block mb-1">
                The Threat is Real
              </strong>
              <p className="text-white/70 text-sm">
                The NCSC reported 2.4 million cyber incidents in the UK in 2024.
                Small businesses were targeted in 39% of cases. The average cost
                of a breach for a UK SME: £16,100.
              </p>
            </div>
          </div>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              1. Stop Using Password-Only Authentication
            </h2>
            <p>
              If your website still relies solely on username/password for
              access, you're one data breach away from a serious problem.
              Passwords alone are insufficient — they get reused, guessed, or
              stolen through phishing.
            </p>
            <p className="mt-4">
              <strong className="text-white">What to implement instead:</strong>
            </p>
            <ul className="space-y-3 mt-3">
              {[
                {
                  title: "Multi-Factor Authentication (MFA)",
                  desc: "Add a second verification step (SMS, authenticator app, or hardware key). Blocks 99.9% of automated attacks.",
                },
                {
                  title: "Passkeys",
                  desc: "The future of authentication — biometric-based login that's phishing-resistant and easier for users. Supported by all major browsers.",
                },
                {
                  title: "OAuth 2.0 / Social Login",
                  desc: "Let users sign in with Google, Apple, or Microsoft — trusted providers who handle the security complexity.",
                },
              ].map(({ title, desc }) => (
                <li
                  key={title}
                  className="bg-white/3 border border-white/8 rounded-xl p-4"
                >
                  <strong className="text-white block mb-1">{title}</strong>
                  <span className="text-white/60 text-sm">{desc}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              2. Implement Proper Session Management
            </h2>
            <p>
              Many authentication vulnerabilities aren't in the login process —
              they're in how sessions are managed after login.
            </p>
            <ul className="space-y-2 mt-4">
              {[
                "Use HTTP-only, Secure, SameSite cookies for session tokens",
                "Implement session expiration (30 minutes idle, 24 hours absolute)",
                "Invalidate all sessions on password change",
                "Use rotating refresh tokens for longer-lived sessions",
                "Implement concurrent session limits for sensitive applications",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-1 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              3. Rate Limiting & Brute Force Protection
            </h2>
            <p>
              Without rate limiting, an attacker can try thousands of password
              combinations per minute. Here's what to implement:
            </p>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {[
                {
                  title: "Login Attempts",
                  desc: "Lock accounts for 15 minutes after 5 failed attempts. Alert the user via email.",
                },
                {
                  title: "IP Rate Limiting",
                  desc: "Block IPs making more than 100 requests per minute to auth endpoints.",
                },
                {
                  title: "CAPTCHA",
                  desc: "Add invisible reCAPTCHA v3 after 3 failed attempts without disrupting legitimate users.",
                },
                {
                  title: "Credential Stuffing Detection",
                  desc: "Check logins against known breached passwords using HaveIBeenPwned API.",
                },
              ].map(({ title, desc }) => (
                <div
                  key={title}
                  className="bg-white/3 border border-white/8 rounded-xl p-4"
                >
                  <h4 className="text-white font-bold text-sm mb-1">{title}</h4>
                  <p className="text-white/60 text-xs">{desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              4. Password Storage Done Right
            </h2>
            <p>
              If you store user passwords, you must hash them correctly. Many UK
              businesses are still using MD5 or SHA-1 — both considered broken.
            </p>
            <div className="space-y-3 mt-4">
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                <strong className="text-red-400 block mb-1">
                  ❌ Never use:
                </strong>
                <p className="text-white/60 text-sm">
                  MD5, SHA-1, SHA-256 (without salt), plain text, reversible
                  encryption
                </p>
              </div>
              <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-4">
                <strong className="text-green-400 block mb-1">
                  ✅ Use instead:
                </strong>
                <p className="text-white/60 text-sm">
                  bcrypt (cost factor 12+), Argon2id (recommended for new
                  projects), scrypt
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              5. HTTPS and Security Headers
            </h2>
            <p>
              These are table stakes in 2025, but you'd be surprised how many UK
              business websites are still missing them:
            </p>
            <ul className="space-y-2 mt-4">
              {[
                "HTTPS everywhere — no exceptions (use HSTS headers)",
                "Content Security Policy (CSP) to prevent XSS attacks",
                "X-Frame-Options to prevent clickjacking",
                "Referrer-Policy to control information leakage",
                "Subresource Integrity (SRI) for CDN-hosted scripts",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-[#9333EA] mt-1 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-4">
              Quick Security Audit Checklist
            </h2>
            <div className="space-y-2">
              {[
                "✅ MFA enabled for admin accounts",
                "✅ Passwords hashed with bcrypt/Argon2",
                "✅ HTTPS enforced with HSTS",
                "✅ Rate limiting on login endpoints",
                "✅ Session tokens in HTTP-only cookies",
                "✅ Regular dependency updates",
                "✅ Security headers configured",
                "✅ Backup and disaster recovery plan",
              ].map((item) => (
                <div
                  key={item}
                  className="bg-white/3 border border-white/8 rounded-lg px-4 py-2 text-sm text-white/70"
                >
                  {item}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="mt-16 bg-linear-to-r from-[#10B981]/20 to-[#4F46E5]/20 border border-[#10B981]/30 rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-black text-white mb-3">
            Get a Free Security Audit for Your Website
          </h3>
          <p className="text-white/60 mb-6">
            Our team will review your current authentication setup and identify
            vulnerabilities before attackers do.
          </p>
          <a
            href="/book-consultation"
            className="inline-flex items-center gap-2 text-white px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-opacity"
            style={{ background: "linear-gradient(135deg, #10B981, #4F46E5)" }}
          >
            Book Free Security Review <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </article>
      <Footer />
    </div>
  );
}
