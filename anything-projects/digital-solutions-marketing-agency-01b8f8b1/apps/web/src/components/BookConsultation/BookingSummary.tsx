// @ts-nocheck
export function BookingSummary({ formData, services }) {
  return (
    <div className="bg-white/5 rounded-lg p-6">
      <h3 className="text-white font-semibold mb-4">Booking Summary</h3>
      <div className="space-y-3 text-sm">
        <div>
          <span className="text-white/60">Service:</span>
          <span className="text-white ml-2">{formData.service}</span>
        </div>
        <div>
          <span className="text-white/60">Date:</span>
          <span className="text-white ml-2">
            {formData.preferredDate
              ? new Date(formData.preferredDate).toLocaleDateString("en-GB", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : "Not selected"}
          </span>
        </div>
        <div>
          <span className="text-white/60">Time:</span>
          <span className="text-white ml-2">
            {formData.preferredTime || "Not selected"}
          </span>
        </div>
        <div>
          <span className="text-white/60">Duration:</span>
          <span className="text-white ml-2">
            {services.find((s) => s.name === formData.service)?.duration ||
              "45 min"}
          </span>
        </div>
        <div>
          <span className="text-white/60">Name:</span>
          <span className="text-white ml-2">
            {formData.name || "Not provided"}
          </span>
        </div>
        <div>
          <span className="text-white/60">Email:</span>
          <span className="text-white ml-2">
            {formData.email || "Not provided"}
          </span>
        </div>
        {formData.budget && (
          <div>
            <span className="text-white/60">Budget:</span>
            <span className="text-white ml-2">{formData.budget}</span>
          </div>
        )}
      </div>
    </div>
  );
}
