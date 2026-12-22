// @ts-nocheck
import { CreditCard, Shield, CheckCircle } from "lucide-react";

export function CheckoutHeader() {
  return (
    <div className="sticky top-0 bg-linear-to-r from-[#0a0a1e]/95 via-[#1a1a3e]/95 to-[#1a1245]/95 backdrop-blur-xl border-b border-white/10 p-8">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-16 h-16 bg-linear-to-r from-[#9333EA] to-[#4F46E5] rounded-xl flex items-center justify-center">
          <CreditCard size={32} className="text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-white">Enterprise Checkout</h2>
          <p className="text-white/70 text-lg">
            Secure payment processing • Enterprise-grade security • SSL
            protected
          </p>
        </div>
      </div>

      {/* Security Badges */}
      <div className="flex items-center space-x-6 text-sm">
        <div className="flex items-center space-x-2 text-green-400">
          <Shield size={16} />
          <span className="font-semibold">256-bit SSL Encryption</span>
        </div>
        <div className="flex items-center space-x-2 text-green-400">
          <CheckCircle size={16} />
          <span className="font-semibold">PCI DSS Compliant</span>
        </div>
        <div className="flex items-center space-x-2 text-green-400">
          <Shield size={16} />
          <span className="font-semibold">Stripe Certified</span>
        </div>
      </div>
    </div>
  );
}
