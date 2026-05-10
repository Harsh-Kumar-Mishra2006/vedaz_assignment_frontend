import React, { useState, useEffect, useCallback } from "react";
import { bookingService } from "../../services/bookingService";
import { authService } from "../../services/authservice";
import socketService from "../../services/socketService";
import Loader from "../common/Loader";
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  FileText,
  XCircle,
  CheckCircle,
  Clock as ClockIcon,
  TrendingUp,
  Calendar as CalendarIcon,
  Sparkles,
  Award,
  ArrowRight,
} from "lucide-react";
import toast from "react-hot-toast";

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeStatus, setActiveStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hoveredBooking, setHoveredBooking] = useState<string | null>(null);
  const user = authService.getCurrentUser();

  const fetchBookings = useCallback(async () => {
    if (!user?.email) return;

    setLoading(true);
    try {
      const response = await bookingService.getBookingsByEmail(
        user.email,
        activeStatus,
        currentPage,
      );
      setBookings(response.data.bookings);
      setSummary(response.data.summary);
      setTotalPages(response.data.pagination.totalPages);
    } catch (err) {
      toast.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [user?.email, activeStatus, currentPage]);

  useEffect(() => {
    if (user?.email) {
      fetchBookings();

      socketService.connect();
      if (user._id) {
        socketService.joinUserRoom(user._id);
      }

      const handleStatusUpdate = (data: any) => {
        fetchBookings();
        toast.success(`Booking status updated to ${data.status}`);
      };

      socketService.onBookingStatusUpdated(handleStatusUpdate);

      return () => {
        socketService.offBookingStatusUpdated(handleStatusUpdate);
      };
    }
  }, [user?.email, user?._id, fetchBookings]);

  const handleCancelBooking = async (bookingId: string) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      try {
        await bookingService.cancelBooking(bookingId);
        toast.success("Booking cancelled successfully");
        fetchBookings();
      } catch (err) {
        toast.error("Failed to cancel booking");
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-gradient-to-r from-yellow-400 to-orange-500 text-white border-yellow-300";
      case "confirmed":
        return "bg-gradient-to-r from-green-500 to-emerald-600 text-white border-green-300";
      case "completed":
        return "bg-gradient-to-r from-blue-500 to-cyan-600 text-white border-blue-300";
      case "cancelled":
        return "bg-gradient-to-r from-red-500 to-pink-600 text-white border-red-300";
      default:
        return "bg-gradient-to-r from-gray-500 to-gray-600 text-white";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <ClockIcon className="h-4 w-4 animate-pulse" />;
      case "confirmed":
        return <CheckCircle className="h-4 w-4" />;
      case "completed":
        return <Award className="h-4 w-4" />;
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return null;
    }
  };

  const getTotalBookings =
    summary.pending + summary.confirmed + summary.completed + summary.cancelled;

  if (loading) return <Loader />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-32 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>

        {/* Floating particles */}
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
        {/* Header Section */}
        <div className="mb-12 text-center animate-fade-in-down">
          <div className="inline-flex items-center justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-xl opacity-70 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-4">
                <CalendarIcon className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            My Bookings
          </h1>
          <p className="text-xl text-gray-600">
            Manage your scheduled sessions with top industry experts
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          <div className="group relative animate-fade-in-up animation-delay-100">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <div
              className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer overflow-hidden"
              onClick={() => setActiveStatus("all")}
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full opacity-10 transform translate-x-10 -translate-y-10"></div>
              <TrendingUp className="h-8 w-8 text-blue-600 mb-3" />
              <p className="text-gray-500 text-sm">Total Bookings</p>
              <p className="text-3xl font-bold text-gray-800">
                {getTotalBookings}
              </p>
            </div>
          </div>

          <div className="group relative animate-fade-in-up animation-delay-200">
            <div className="absolute inset-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <div
              className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
              onClick={() => setActiveStatus("pending")}
            >
              <ClockIcon className="h-8 w-8 text-yellow-600 mb-3 animate-pulse" />
              <p className="text-gray-500 text-sm">Pending</p>
              <p className="text-3xl font-bold text-yellow-600">
                {summary.pending}
              </p>
            </div>
          </div>

          <div className="group relative animate-fade-in-up animation-delay-300">
            <div className="absolute inset-0 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <div
              className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
              onClick={() => setActiveStatus("confirmed")}
            >
              <CheckCircle className="h-8 w-8 text-green-600 mb-3" />
              <p className="text-gray-500 text-sm">Confirmed</p>
              <p className="text-3xl font-bold text-green-600">
                {summary.confirmed}
              </p>
            </div>
          </div>

          <div className="group relative animate-fade-in-up animation-delay-400">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
            <div
              className="relative bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
              onClick={() => setActiveStatus("completed")}
            >
              <Award className="h-8 w-8 text-blue-600 mb-3" />
              <p className="text-gray-500 text-sm">Completed</p>
              <p className="text-3xl font-bold text-blue-600">
                {summary.completed}
              </p>
            </div>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-3 mb-8 justify-center animate-fade-in-up animation-delay-500">
          {["all", "pending", "confirmed", "completed", "cancelled"].map(
            (status) => (
              <button
                key={status}
                onClick={() => setActiveStatus(status)}
                className={`relative px-6 py-2 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${
                  activeStatus === status
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                    : "bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-white hover:shadow-md"
                }`}
              >
                <span className="capitalize">{status}</span>
                {activeStatus === status && (
                  <div className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full animate-slide-in"></div>
                )}
              </button>
            ),
          )}
        </div>

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="text-center py-20 animate-fade-in">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 rounded-full p-6 mb-6 inline-block">
                <Calendar className="h-12 w-12 text-white" />
              </div>
            </div>
            <p className="text-gray-500 text-xl mb-6">No bookings found</p>
            <button
              onClick={() => (window.location.href = "/experts")}
              className="group relative inline-flex items-center px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-2xl transition-all duration-300 transform hover:scale-105"
            >
              Browse Experts
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking, index) => (
              <div
                key={booking._id}
                className="group relative animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
                onMouseEnter={() => setHoveredBooking(booking._id)}
                onMouseLeave={() => setHoveredBooking(null)}
              >
                {/* Glow effect on hover - BEHIND the card */}
                <div
                  className={`absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-xl transition-opacity duration-300 ${
                    hoveredBooking === booking._id ? "opacity-50" : "opacity-0"
                  }`}
                ></div>

                {/* Booking Card - No complex border gradient */}
                <div
                  className={`relative bg-white rounded-2xl shadow-lg transition-all duration-300 overflow-hidden ${
                    hoveredBooking === booking._id
                      ? "shadow-2xl transform scale-[1.01]"
                      : ""
                  }`}
                >
                  {/* Top accent bar on hover */}
                  {hoveredBooking === booking._id && (
                    <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 animate-slide-in"></div>
                  )}

                  <div className="p-6">
                    {/* Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Sparkles className="h-5 w-5 text-purple-600" />
                          <h3
                            className={`text-2xl font-bold transition-colors duration-300 ${
                              hoveredBooking === booking._id
                                ? "bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                                : "text-gray-800"
                            }`}
                          >
                            {booking.expertName}
                          </h3>
                        </div>
                        <div className="flex flex-wrap gap-4">
                          <span className="flex items-center text-gray-600 text-sm">
                            <Calendar className="h-4 w-4 mr-2 text-blue-600" />
                            {new Date(booking.date).toLocaleDateString(
                              "en-US",
                              {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              },
                            )}
                          </span>
                          <span className="flex items-center text-gray-600 text-sm">
                            <Clock className="h-4 w-4 mr-2 text-purple-600" />
                            {booking.timeSlot}
                          </span>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div
                        className={`mt-3 md:mt-0 px-4 py-2 rounded-full border flex items-center gap-2 shadow-md ${getStatusColor(booking.status)}`}
                      >
                        {getStatusIcon(booking.status)}
                        <span className="capitalize text-sm font-semibold tracking-wide">
                          {booking.status}
                        </span>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-gray-100 my-4"></div>

                    {/* User Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center text-gray-600 p-2 rounded-lg hover:bg-gray-50 transition">
                        <User className="h-4 w-4 mr-3 text-blue-600" />
                        <span className="font-medium">{booking.userName}</span>
                      </div>
                      <div className="flex items-center text-gray-600 p-2 rounded-lg hover:bg-gray-50 transition">
                        <Mail className="h-4 w-4 mr-3 text-purple-600" />
                        <span>{booking.userEmail}</span>
                      </div>
                      <div className="flex items-center text-gray-600 p-2 rounded-lg hover:bg-gray-50 transition">
                        <Phone className="h-4 w-4 mr-3 text-green-600" />
                        <span>{booking.userPhone}</span>
                      </div>
                      {booking.notes && (
                        <div className="flex items-start text-gray-600 col-span-2 p-2 rounded-lg hover:bg-gray-50 transition">
                          <FileText className="h-4 w-4 mr-3 text-orange-600 mt-0.5" />
                          <span className="italic">"{booking.notes}"</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    {(booking.status === "pending" ||
                      booking.status === "confirmed") && (
                      <div className="flex justify-end mt-6 pt-4 border-t border-gray-100">
                        <button
                          onClick={() => handleCancelBooking(booking._id)}
                          className="relative px-6 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg font-semibold hover:shadow-xl transition-all duration-300 transform hover:scale-105 overflow-hidden"
                        >
                          <span className="relative z-10 flex items-center">
                            <XCircle className="h-4 w-4 mr-2" />
                            Cancel Booking
                          </span>
                          <div className="absolute inset-0 bg-gradient-to-r from-red-700 to-pink-700 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></div>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-3 mt-12 animate-fade-in-up">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-6 py-2 bg-white/80 backdrop-blur-sm rounded-full font-semibold text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white hover:shadow-md transition-all duration-300 transform hover:scale-105"
            >
              Previous
            </button>
            <div className="flex items-center gap-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-10 h-10 rounded-full font-semibold transition-all duration-300 transform hover:scale-110 ${
                    currentPage === i + 1
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg"
                      : "bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-white"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-6 py-2 bg-white/80 backdrop-blur-sm rounded-full font-semibold text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-white hover:shadow-md transition-all duration-300 transform hover:scale-105"
            >
              Next
            </button>
          </div>
        )}
      </div>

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
        
        @keyframes fade-in-down {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes slide-in {
          from {
            width: 0;
            opacity: 0;
          }
          to {
            width: 100%;
            opacity: 1;
          }
        }
        
        .animate-blob {
          animation: blob 7s infinite;
        }
        
        .animate-float {
          animation: float ease-in-out infinite;
        }
        
        .animate-fade-in-down {
          animation: fade-in-down 0.8s ease-out;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
          opacity: 0;
        }
        
        .animate-fade-in {
          animation: fade-in 0.8s ease-out;
        }
        
        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
        
        .animation-delay-100 {
          animation-delay: 0.1s;
        }
        
        .animation-delay-200 {
          animation-delay: 0.2s;
        }
        
        .animation-delay-300 {
          animation-delay: 0.3s;
        }
        
        .animation-delay-400 {
          animation-delay: 0.4s;
        }
        
        .animation-delay-500 {
          animation-delay: 0.5s;
        }
        
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};

export default MyBookings;
