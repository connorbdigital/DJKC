// @ts-nocheck
"use client";
import { useState, useEffect } from "react";

export function useCalendar() {
  const [selectedDate, setSelectedDate] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      const isCurrentMonth = date.getMonth() === month;
      const isPast = date < today;
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const isToday = date.toDateString() === today.toDateString();

      days.push({
        date: date,
        day: date.getDate(),
        isCurrentMonth,
        isPast,
        isWeekend,
        isToday,
        isAvailable: isCurrentMonth && !isPast && !isWeekend,
      });
    }

    return days;
  };

  const fetchAvailableSlots = async (date) => {
    if (!date) return;

    setLoadingSlots(true);
    try {
      const dateString = date.toISOString().split("T")[0];
      const response = await fetch(
        `/api/bookings/availability?date=${dateString}`,
      );

      if (!response.ok) {
        throw new Error("Failed to fetch availability");
      }

      const data = await response.json();
      setAvailableSlots(data.availableSlots || []);
    } catch (error) {
      console.error("Error fetching availability:", error);
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  const handleDateSelect = (date) => {
    if (!date.isAvailable) return;
    setSelectedDate(date.date);
    fetchAvailableSlots(date.date);
  };

  const goToPreviousMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1),
    );
  };

  const goToNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1),
    );
  };

  return {
    selectedDate,
    availableSlots,
    loadingSlots,
    currentMonth,
    generateCalendarDays,
    handleDateSelect,
    goToPreviousMonth,
    goToNextMonth,
  };
}
