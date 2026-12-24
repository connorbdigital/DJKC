// @ts-nocheck
"use client";
export function PaymentMethodOption({
  id,
  title,
  description,
  isSelected,
  onSelect,
}) {
  return (
    <div
      className={`cursor-pointer border rounded-xl p-4 transition-all duration-300 ${
        isSelected
          ? "border-[#9333EA] bg-[#9333EA]/20 ring-2 ring-[#9333EA]/20"
          : "border-white/20 bg-white/5 hover:border-white/30"
      }`}
      onClick={onSelect}
    >
      <div className="flex items-center space-x-3">
        <div
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
            isSelected ? "border-[#9333EA]" : "border-white/40"
          }`}
        >
          {isSelected && <div className="w-2 h-2 bg-[#9333EA] rounded-full" />}
        </div>
        <div>
          <h4 className="text-white font-medium">{title}</h4>
          <p className="text-white/70 text-sm">{description}</p>
        </div>
      </div>
    </div>
  );
}
