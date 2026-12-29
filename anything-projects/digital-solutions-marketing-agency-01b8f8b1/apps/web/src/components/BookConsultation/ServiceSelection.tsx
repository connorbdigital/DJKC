// @ts-nocheck
"use client";
export function ServiceSelection({
  services,
  selectedServices,
  onServiceSelect,
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6 text-center">
        Which services are you interested in? (Select all that apply)
      </h2>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {services.map((service) => {
          const isSelected = selectedServices?.some((s) => s.id === service.id);

          return (
            <div
              key={service.id}
              onClick={() => onServiceSelect(service.id, service.name)}
              className={`p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 hover:scale-105 ${
                isSelected
                  ? "border-[#9333EA] bg-[#9333EA]/20"
                  : "border-white/20 bg-white/5 hover:border-white/40"
              }`}
            >
              <div className="text-3xl mb-3 text-center">{service.icon}</div>
              <h3 className="text-white font-semibold text-center mb-2">
                {service.name}
              </h3>
              <p className="text-white/70 text-sm text-center mb-2">
                {service.description}
              </p>
              <p className="text-[#9333EA] text-xs text-center font-medium">
                {service.duration}
              </p>
              {isSelected && (
                <div className="mt-2 text-center">
                  <span className="inline-block bg-[#9333EA] text-white text-xs px-2 py-1 rounded-full">
                    ✓ Selected
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {selectedServices && selectedServices.length > 0 && (
        <div className="mt-6 text-center">
          <p className="text-white/80 text-sm">
            {selectedServices.length} service
            {selectedServices.length > 1 ? "s" : ""} selected
          </p>
        </div>
      )}
    </div>
  );
}
