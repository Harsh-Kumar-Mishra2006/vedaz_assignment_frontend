import React, { useState, useEffect } from "react";
import { Calendar, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { authService } from "../../services/authservice";
import { bookingService } from "../../services/bookingService";

interface TimeSlotsProps {
  slots: Array<{
    date: string;
    slots: Array<{
      time: string;
      isBooked: boolean;
      canBook: boolean;
    }>;
  }>;
  onSelectSlot: (date: string, time: string) => void;
  expertId: number;
}

const TimeSlots: React.FC<TimeSlotsProps> = ({
  slots,
  onSelectSlot,
  expertId,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(
    slots[0]?.date || "",
  );
  const [hasExistingBooking, setHasExistingBooking] = useState<
    Record<string, boolean>
  >({});
  const [loadingDays, setLoadingDays] = useState<Record<string, boolean>>({});
  const user = authService.getCurrentUser();

  // Check if user already has a booking on a specific day
  const checkDayBooking = async (date: string) => {
    if (!user?._id) return false;

    setLoadingDays((prev) => ({ ...prev, [date]: true }));
    try {
      const response = await bookingService.checkDayBooking(
        expertId,
        date,
        user._id,
      );
      setHasExistingBooking((prev) => ({
        ...prev,
        [date]: response.hasBooking,
      }));
      return response.hasBooking;
    } catch (error) {
      console.error("Error checking day booking:", error);
      return false;
    } finally {
      setLoadingDays((prev) => ({ ...prev, [date]: false }));
    }
  };

  // Check bookings for all dates on component mount and when selected date changes
  useEffect(() => {
    const checkAllDates = async () => {
      for (const slot of slots) {
        await checkDayBooking(slot.date);
      }
    };

    if (user?._id) {
      checkAllDates();
    }
  }, [slots, user?._id, expertId]);

  // Re-check when selected date changes (to ensure fresh data)
  useEffect(() => {
    if (selectedDate && user?._id) {
      checkDayBooking(selectedDate);
    }
  }, [selectedDate]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === today.toDateString()) return "Today";
    if (date.toDateString() === tomorrow.toDateString()) return "Tomorrow";
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const selectedDaySlots = slots.find((day) => day.date === selectedDate);
  const isDayBooked = hasExistingBooking[selectedDate];

  return (
    <div>
      {/* Date Selector */}
      <div className="flex overflow-x-auto gap-3 mb-8 pb-3">
        {slots.map((day) => {
          const hasBooking = hasExistingBooking[day.date];
          const isLoading = loadingDays[day.date];

          return (
            <button
              key={day.date}
              onClick={() => setSelectedDate(day.date)}
              className={`group relative px-5 py-3 rounded-xl whitespace-nowrap transition-all duration-300 transform hover:scale-105 ${
                selectedDate === day.date
                  ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                  : hasBooking
                    ? "bg-orange-50 border-2 border-orange-300 text-orange-700 hover:bg-orange-100"
                    : "bg-white/80 backdrop-blur-sm text-gray-700 hover:bg-white hover:shadow-md"
              }`}
              disabled={isLoading}
            >
              <div className="flex items-center gap-2">
                <Calendar
                  className={`h-4 w-4 ${
                    selectedDate === day.date
                      ? "text-white"
                      : hasBooking
                        ? "text-orange-500"
                        : "text-gray-500"
                  }`}
                />
                <span className="font-medium">{formatDate(day.date)}</span>
                {hasBooking && (
                  <AlertCircle className="h-4 w-4 text-orange-500" />
                )}
                {isLoading && (
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-orange-500 border-t-transparent"></div>
                )}
              </div>
              {hasBooking && (
                <div className="absolute -top-2 -right-2">
                  <div className="bg-orange-500 text-white text-xs rounded-full px-2 py-0.5 animate-pulse">
                    Booked
                  </div>
                </div>
              )}
              {selectedDate === day.date && (
                <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-slide-in"></div>
              )}
            </button>
          );
        })}
      </div>

      {/* Day Booking Warning */}
      {isDayBooked && (
        <div className="mb-6 p-4 bg-orange-50 border-l-4 border-orange-500 rounded-lg animate-fade-in">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-orange-500 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-800">
                Already Booked This Day
              </p>
              <p className="text-sm text-orange-700">
                You already have a booking with this expert on{" "}
                {formatDate(selectedDate)}. You can only book one session per
                day with the same expert.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Time Slots Grid */}
      {selectedDaySlots && (
        <>
          <div className="mb-4 flex justify-between items-center">
            <p className="text-sm text-gray-500">
              {selectedDaySlots.slots.filter((s) => !s.isBooked).length} slots
              available
            </p>
            <div className="flex gap-3 text-xs">
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                Available
              </span>
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 bg-gray-300 rounded-full"></div>
                Booked
              </span>
              {isDayBooked && (
                <span className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  Your Day Booking
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {selectedDaySlots.slots.map((slot, idx) => {
              const isDisabled = slot.isBooked || isDayBooked;
              let statusText = "";
              let statusColor = "";

              if (slot.isBooked) {
                statusText = "Booked";
                statusColor = "bg-gray-100 text-gray-400 cursor-not-allowed";
              } else if (isDayBooked) {
                statusText = "Day Booked";
                statusColor =
                  "bg-orange-100 text-orange-400 cursor-not-allowed";
              } else {
                statusColor =
                  "bg-gradient-to-br from-green-50 to-emerald-50 text-green-700 hover:from-green-100 hover:to-emerald-100 hover:shadow-lg cursor-pointer";
              }

              return (
                <button
                  key={idx}
                  onClick={() =>
                    !isDisabled && onSelectSlot(selectedDate, slot.time)
                  }
                  disabled={isDisabled}
                  className={`
                    relative p-4 rounded-xl text-center transition-all duration-300 transform hover:scale-105
                    ${statusColor}
                  `}
                >
                  <Clock
                    className={`h-5 w-5 mx-auto mb-2 ${
                      slot.isBooked
                        ? "text-gray-400"
                        : isDayBooked
                          ? "text-orange-400"
                          : "text-green-600"
                    }`}
                  />
                  <span className="text-sm font-semibold">{slot.time}</span>
                  {slot.isBooked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-200/80 rounded-xl">
                      <CheckCircle className="h-6 w-6 text-gray-500" />
                    </div>
                  )}
                  {isDayBooked && !slot.isBooked && (
                    <div className="absolute inset-0 flex items-center justify-center bg-orange-100/80 rounded-xl">
                      <AlertCircle className="h-6 w-6 text-orange-500" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}

      <style>{`
        @keyframes slide-in {
          from { width: 0; opacity: 0; }
          to { width: 100%; opacity: 1; }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-slide-in { animation: slide-in 0.3s ease-out; }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default TimeSlots;
