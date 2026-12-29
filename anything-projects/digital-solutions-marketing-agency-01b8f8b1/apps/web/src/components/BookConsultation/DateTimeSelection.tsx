// @ts-nocheck
"use client";
import { CalendarView } from "./CalendarView";
import { TimeSlotSelection } from "./TimeSlotSelection";

export function DateTimeSelection({
  currentMonth,
  calendarDays,
  selectedDate,
  availableSlots,
  loadingSlots,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  onPreviousMonth,
  onNextMonth,
}) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-6 text-center">
        Choose your preferred date and time
      </h2>
      <div className="grid lg:grid-cols-2 gap-8">
        <CalendarView
          currentMonth={currentMonth}
          calendarDays={calendarDays}
          selectedDate={selectedDate}
          onDateSelect={onDateSelect}
          onPreviousMonth={onPreviousMonth}
          onNextMonth={onNextMonth}
        />
        <TimeSlotSelection
          selectedDate={selectedDate}
          availableSlots={availableSlots}
          loadingSlots={loadingSlots}
          selectedTime={selectedTime}
          onTimeSelect={onTimeSelect}
        />
      </div>
    </div>
  );
}
