import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { expertService } from "../../services/expertService";
import socketService from "../../services/socketService";
import TimeSlots from "./TimeSlots";
import BookingForm from "../Bookings/BookingForm";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage";
import { useNotification } from "../common/NotificationProvider";
import {
  Star,
  Briefcase,
  Mail,
  Calendar,
  ArrowLeft,
  Sparkles,
  Award,
  Clock,
} from "lucide-react";
import toast from "react-hot-toast";
import { authService } from "../../services/authservice";

const ExpertDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [expert, setExpert] = useState<any>(null);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{
    date: string;
    time: string;
  } | null>(null);
  const user = authService.getCurrentUser();
  const { showNotification } = useNotification(); // Get the function, don't call it here

  useEffect(() => {
    fetchExpertDetails();

    socketService.connect();
    socketService.joinExpertRoom(parseInt(id!));

    socketService.onSlotBooked((data) => {
      if (data.expertId === parseInt(id!)) {
        updateSlotInUI(data.date, data.timeSlot, true);
        toast(
          `${data.timeSlot} on ${data.date} was just booked by someone else`,
          { icon: "🔴" },
        );
      }
    });

    socketService.onSlotFreed((data) => {
      if (data.expertId === parseInt(id!)) {
        updateSlotInUI(data.date, data.timeSlot, false);
        toast(`${data.timeSlot} on ${data.date} is now available again`, {
          icon: "🟢",
        });
      }
    });

    return () => {
      socketService.offSlotBooked();
      socketService.offSlotFreed();
    };
  }, [id]);

  const fetchExpertDetails = async () => {
    try {
      const response = await expertService.getExpertById(parseInt(id!));
      setExpert(response.data.expert);
      setAvailableSlots(response.data.availableSlots);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to load expert details");
    } finally {
      setLoading(false);
    }
  };

  const updateSlotInUI = (
    date: string,
    timeSlot: string,
    isBooked: boolean,
  ) => {
    setAvailableSlots((prevSlots) =>
      prevSlots.map((day) => {
        if (day.date === date) {
          return {
            ...day,
            slots: day.slots.map((slot: any) =>
              slot.time === timeSlot
                ? { ...slot, isBooked, canBook: !isBooked }
                : slot,
            ),
          };
        }
        return day;
      }),
    );
  };

  const handleSlotSelect = (date: string, time: string) => {
    if (!user) {
      toast.error("Please login to book a session");
      navigate("/login");
      return;
    }
    setSelectedSlot({ date, time });
    setShowBookingForm(true);
  };

  const handleBookingSuccess = () => {
    setShowBookingForm(false);
    setSelectedSlot(null);
    fetchExpertDetails();
    // Show notification on successful booking
    showNotification(
      "success",
      "Booking Successful!",
      "Your session has been confirmed",
    );
  };

  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} />;
  if (!expert) return <ErrorMessage message="Expert not found" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-white rounded-full opacity-40 animate-float"
            style={{
              width: `${Math.random() * 6 + 2}px`,
              height: `${Math.random() * 6 + 2}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 10 + 5}s`,
            }}
          />
        ))}
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="group flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-gray-600 mb-6 hover:bg-white hover:shadow-md transition-all duration-300"
        >
          <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back
        </button>

        {/* Expert Profile */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 mb-8 animate-fade-in-up">
          <div className="flex flex-col md:flex-row gap-8">
            {/* Avatar */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-2xl opacity-50 animate-pulse"></div>
              <img
                src={
                  expert.avatar ||
                  `https://ui-avatars.com/api/?name=${expert.name}&background=3b82f6&color=fff&size=150&bold=true`
                }
                alt={expert.name}
                className="relative w-40 h-40 rounded-full object-cover border-4 border-white shadow-xl"
              />
              <div className="absolute -bottom-2 -right-2 bg-green-500 rounded-full p-1.5 border-2 border-white">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                {expert.name}
              </h1>
              <div className="flex flex-wrap gap-4 mb-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 rounded-full text-blue-700 text-sm font-medium">
                  <Award className="h-4 w-4" />
                  {expert.category}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 rounded-full text-purple-700 text-sm font-medium">
                  <Briefcase className="h-4 w-4" />
                  {expert.experience} years
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 rounded-full text-yellow-700 text-sm font-medium">
                  <Star className="h-4 w-4 fill-current" />
                  {expert.rating} / 5.0
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 rounded-full text-gray-600 text-sm">
                  <Mail className="h-4 w-4" />
                  {expert.email}
                </span>
              </div>
              <p className="text-gray-700 leading-relaxed">{expert.bio}</p>
            </div>
          </div>
        </div>

        {/* Time Slots */}
        <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-8 animate-fade-in-up animation-delay-200">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg">
                <Calendar className="h-5 w-5 text-white" />
              </div>
              Available Time Slots
            </h2>
            <div className="text-sm text-gray-500 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              All sessions are 1 hour long
            </div>
          </div>
          <TimeSlots
            slots={availableSlots}
            onSelectSlot={handleSlotSelect}
            expertId={expert.expertId}
          />
        </div>
      </div>

      {/* Booking Form Modal */}
      {showBookingForm && selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto animate-scale-in">
            <BookingForm
              expert={expert}
              selectedDate={selectedSlot.date}
              selectedTime={selectedSlot.time}
              onSuccess={handleBookingSuccess}
              onCancel={() => setShowBookingForm(false)}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
          100% { transform: translateY(0px); }
        }
        
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scale-in {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        
        .animate-blob { animation: blob 7s infinite; }
        .animate-float { animation: float ease-in-out infinite; }
        .animate-fade-in-up { animation: fade-in-up 0.6s ease-out forwards; opacity: 0; }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animate-scale-in { animation: scale-in 0.3s ease-out; }
        .animation-delay-200 { animation-delay: 0.2s; }
        .animation-delay-2000 { animation-delay: 2s; }
        .animation-delay-4000 { animation-delay: 4s; }
      `}</style>
    </div>
  );
};

export default ExpertDetail;
