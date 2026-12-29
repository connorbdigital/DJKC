// @ts-nocheck
"use client";
import { Clock } from "lucide-react";

export function TimeSlotSelection({
  selectedDate,
  availableSlots,
  loadingSlots,
  selectedTime,
  onTimeSelect,
}) {
  return (
    <div>
      <h3 className="text-white font-semibold mb-4">Select Time</h3>
      {selectedDate ? (
        <div className="bg-white/5 rounded-lg p-4">
          <p className="text-white/80 mb-4">
            Available times for{" "}
            {selectedDate.toLocaleDateString("en-GB", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
            :
          </p>
          {loadingSlots ? (
            <div className="flex justify-center py-8">
              <div className="w-8 h-8 border-2 border-[#9333EA] border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : availableSlots.length > 0 ? (
            <div className="grid grid-cols-2 gap-2">
              {availableSlots.map((time) => (
                <button
                  key={time}
                  onClick={() => onTimeSelect(time)}
                  className={`p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                    selectedTime === time
                      ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-white/60 text-center py-8">
              No available time slots for this date. Please select another date.
            </p>
          )}
        </div>
      ) : (
        <div className="bg-white/5 rounded-lg p-8 text-center">
          <Clock className="w-12 h-12 text-white/40 mx-auto mb-4" />
          <p className="text-white/60">Select a date to see available times</p>
        </div>
      )}
    </div>
  );
}
