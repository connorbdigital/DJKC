// @ts-nocheck
export function ProgressSteps({ currentStep }) {
  return (
    <div className="flex justify-center mb-12">
      <div className="flex items-center space-x-4">
        {[1, 2, 3, 4].map((step) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all duration-200 ${
                currentStep >= step
                  ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                  : "bg-white/10 text-white/50"
              }`}
            >
              {step}
            </div>
            {step < 4 && (
              <div
                className={`w-12 h-1 mx-2 transition-all duration-200 ${
                  currentStep > step
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5]"
                    : "bg-white/20"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
