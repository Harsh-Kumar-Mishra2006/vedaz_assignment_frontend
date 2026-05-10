import React, { useState } from "react";
import { bookingService } from "../../services/bookingService";
import { authService } from "../../services/authservice";
import {
  X,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  FileText,
  Sparkles,
  CheckCircle,
  Shield,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

interface BookingFormProps {
  expert: any;
  selectedDate: string;
  selectedTime: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const BookingForm: React.FC<BookingFormProps> = ({
  expert,
  selectedDate,
  selectedTime,
  onSuccess,
  onCancel,
}) => {
  const navigate = useNavigate();
  const user = authService.getCurrentUser();
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const validateForm = () => {
    const newErrors: any = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = "Invalid email format";
    if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, "")))
      newErrors.phone = "Invalid phone number (10 digits required)";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      await bookingService.createBooking({
        expertId: expert.expertId,
        expertName: expert.name,
        userName: formData.name,
        userEmail: formData.email,
        userPhone: formData.phone,
        date: selectedDate,
        timeSlot: selectedTime,
        notes: formData.notes,
      });

      toast.success("Booking successful! Status: Pending");
      setTimeout(() => {
        onSuccess();
        navigate(`/expert/${expert.expertId}`);
      }, 1500);
    } catch (err: any) {
      // In the catch block, add specific handling for day booking error
      if (err.response?.data?.error === "DUPLICATE_BOOKING") {
        toast.error(
          "This slot was just booked by someone else. Please choose another time.",
        );
      } else if (err.response?.data?.error === "DUPLICATE_DAY_BOOKING") {
        toast.error(err.response?.data?.message);
        // Also show a more detailed notification
        setTimeout(() => {
          toast(
            "You can only book one session per day with the same expert. Please choose a different day.",
            { icon: "📅", duration: 5000 },
          );
        }, 100);
      } else {
        toast.error(err.response?.data?.message || "Booking failed");
      }
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="relative">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 rounded-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-lg opacity-75 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-2">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
            </div>
            <div>
              <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Book Your Session
              </h3>
              <p className="text-sm text-gray-500">
                Complete the form to confirm your booking
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 hover:bg-gray-100 rounded-full transition-all duration-300 hover:rotate-90"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Session Details Card */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-4 mb-6 shadow-lg transform hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between text-white">
            <div>
              <p className="text-sm opacity-90">Expert Session</p>
              <p className="font-semibold text-lg">{expert.name}</p>
              <p className="text-sm opacity-90">{expert.category}</p>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <p className="text-sm">{formatDate(selectedDate)}</p>
              </div>
              <div className="flex items-center gap-2 mt-1">
                <Clock className="h-4 w-4" />
                <p className="text-sm">{selectedTime}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name Field */}
          <div className="group">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <User className="h-4 w-4 inline mr-2 text-blue-600" />
              Full Name *
            </label>
            <div
              className={`relative transition-all duration-300 ${focusedField === "name" ? "transform scale-[1.02]" : ""}`}
            >
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                onFocus={() => setFocusedField("name")}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 bg-white/90 backdrop-blur-sm ${
                  errors.name
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-blue-500"
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
                placeholder="Enter your full name"
              />
              {focusedField === "name" && (
                <div className="absolute right-3 top-3 text-blue-500">
                  <User className="h-5 w-5" />
                </div>
              )}
            </div>
            {errors.name && (
              <p className="text-red-500 text-xs mt-1 animate-fade-in">
                {errors.name}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div className="group">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="h-4 w-4 inline mr-2 text-purple-600" />
              Email Address *
            </label>
            <div
              className={`relative transition-all duration-300 ${focusedField === "email" ? "transform scale-[1.02]" : ""}`}
            >
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                onFocus={() => setFocusedField("email")}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 bg-white/90 backdrop-blur-sm ${
                  errors.email
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-purple-500"
                } focus:outline-none focus:ring-2 focus:ring-purple-500/20`}
                placeholder="you@example.com"
              />
              {focusedField === "email" && (
                <div className="absolute right-3 top-3 text-purple-500">
                  <Mail className="h-5 w-5" />
                </div>
              )}
            </div>
            {errors.email && (
              <p className="text-red-500 text-xs mt-1 animate-fade-in">
                {errors.email}
              </p>
            )}
          </div>

          {/* Phone Field */}
          <div className="group">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="h-4 w-4 inline mr-2 text-green-600" />
              Phone Number *
            </label>
            <div
              className={`relative transition-all duration-300 ${focusedField === "phone" ? "transform scale-[1.02]" : ""}`}
            >
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                onFocus={() => setFocusedField("phone")}
                onBlur={() => setFocusedField(null)}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-300 bg-white/90 backdrop-blur-sm ${
                  errors.phone
                    ? "border-red-500 focus:border-red-500"
                    : "border-gray-200 focus:border-green-500"
                } focus:outline-none focus:ring-2 focus:ring-green-500/20`}
                placeholder="9876543210"
              />
              {focusedField === "phone" && (
                <div className="absolute right-3 top-3 text-green-500">
                  <Phone className="h-5 w-5" />
                </div>
              )}
            </div>
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1 animate-fade-in">
                {errors.phone}
              </p>
            )}
          </div>

          {/* Notes Field */}
          <div className="group">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <FileText className="h-4 w-4 inline mr-2 text-orange-600" />
              Notes (Optional)
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              rows={3}
              className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 transition-all duration-300 bg-white/90 backdrop-blur-sm"
              placeholder="Any specific topics or requirements you'd like to discuss?"
            />
          </div>

          {/* Security Notice */}
          <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
            <Shield className="h-4 w-4 text-blue-600" />
            <p className="text-xs text-gray-600">
              Your information is secure and will only be used for this booking
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all duration-300 transform hover:scale-105"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 relative group overflow-hidden px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-2xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    Confirm Booking
                    <CheckCircle className="h-5 w-5 group-hover:scale-110 transition-transform" />
                  </>
                )}
              </span>
              {!loading && (
                <div className="absolute inset-0 bg-gradient-to-r from-blue-700 to-purple-700 transform translate-x-full group-hover:translate-x-0 transition-transform duration-300"></div>
              )}
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-blob { animation: blob 7s infinite; }
        .animate-fade-in { animation: fade-in 0.3s ease-out; }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
};

export default BookingForm;
