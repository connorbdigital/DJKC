// @ts-nocheck
"use client";
export function GuestCheckoutForm({ guestInfo, setGuestInfo, onSubmit, onCancel }) {
  return (
    <div className="mb-6 p-4 bg-white/10 rounded-xl border border-white/20">
      <h4 className="text-white font-semibold mb-3 text-sm">
        Complete Your Purchase
      </h4>
      <div className="space-y-3">
        <input
          type="text"
          placeholder="Your Name"
          value={guestInfo.name}
          onChange={(e) =>
            setGuestInfo((prev) => ({
              ...prev,
              name: e.target.value,
            }))
          }
          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
        />
        <input
          type="email"
          placeholder="Your Email"
          value={guestInfo.email}
          onChange={(e) =>
            setGuestInfo((prev) => ({
              ...prev,
              email: e.target.value,
            }))
          }
          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-white/60 text-sm focus:outline-hidden focus:ring-2 focus:ring-[#9333EA]"
        />
        <div className="flex space-x-2">
          <button
            onClick={onSubmit}
            className="flex-1 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white py-2 px-4 rounded-lg text-sm font-semibold hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-300"
          >
            Continue to Payment
          </button>
          <button
            onClick={onCancel}
            className="px-4 py-2 text-white/60 hover:text-white text-sm transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
