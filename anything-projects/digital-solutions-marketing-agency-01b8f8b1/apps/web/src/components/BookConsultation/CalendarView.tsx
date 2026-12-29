// @ts-nocheck
"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function CalendarView({
  currentMonth,
  calendarDays,
  selectedDate,
  onDateSelect,
  onPreviousMonth,
  onNextMonth,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">Select Date</h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={onPreviousMonth}
            className="p-2 text-white/70 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-white font-medium min-w-[120px] text-center">
            {currentMonth.toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}
          </span>
          <button
            onClick={onNextMonth}
            className="p-2 text-white/70 hover:text-white transition-colors"
          >
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

      <div className="bg-white/5 rounded-lg p-4">
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div
              key={day}
              className="text-center text-white/60 text-sm py-2 font-medium"
            >
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, index) => (
            <button
              key={index}
              onClick={() => onDateSelect(day)}
              disabled={!day.isAvailable}
              className={`
                aspect-square p-2 text-sm rounded-lg transition-all duration-200
                ${!day.isCurrentMonth ? "text-white/20" : ""}
                ${day.isPast || day.isWeekend ? "text-white/30 cursor-not-allowed" : ""}
                ${day.isToday ? "ring-2 ring-[#9333EA]" : ""}
                ${day.isAvailable ? "text-white hover:bg-white/10 cursor-pointer" : ""}
                ${
                  selectedDate &&
                  day.date.toDateString() === selectedDate.toDateString()
                    ? "bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white"
                    : ""
                }
              `}
            >
              {day.day}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 text-xs text-white/60">
        <p>• Weekends are not available</p>
        <p>• Consultations are held Monday-Friday, 9 AM - 6 PM GMT</p>
      </div>
    </div>
  );
}
