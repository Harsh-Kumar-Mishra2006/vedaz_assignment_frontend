import React, { useEffect, useState } from "react";
import {
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  X,
  Sparkles,
} from "lucide-react";

export type NotificationType = "success" | "error" | "warning" | "info";

interface NotificationProps {
  type: NotificationType;
  message: string;
  description?: string;
  duration?: number;
  onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({
  type,
  message,
  description,
  duration = 5000,
  onClose,
}) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(onClose, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const config = {
    success: {
      icon: CheckCircle,
      bgGradient: "from-green-500 to-emerald-600",
      borderGradient: "from-green-400 to-emerald-500",
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    error: {
      icon: XCircle,
      bgGradient: "from-red-500 to-pink-600",
      borderGradient: "from-red-400 to-pink-500",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
    },
    warning: {
      icon: AlertCircle,
      bgGradient: "from-yellow-500 to-orange-600",
      borderGradient: "from-yellow-400 to-orange-500",
      iconBg: "bg-yellow-100",
      iconColor: "text-yellow-600",
    },
    info: {
      icon: Info,
      bgGradient: "from-blue-500 to-purple-600",
      borderGradient: "from-blue-400 to-purple-500",
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
  };

  const Icon = config[type].icon;

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 max-w-md transform transition-all duration-300 ${
        isExiting ? "translate-x-full opacity-0" : "translate-x-0 opacity-100"
      }`}
    >
      <div className="relative group">
        {/* Glow Effect */}
        <div
          className={`absolute inset-0 bg-gradient-to-r ${config[type].bgGradient} rounded-xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity`}
        ></div>

        {/* Main Notification */}
        <div className="relative bg-white rounded-xl shadow-2xl overflow-hidden">
          {/* Animated Border */}
          <div
            className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config[type].borderGradient} animate-slide-in`}
          ></div>

          <div className="p-4">
            <div className="flex items-start gap-3">
              {/* Icon */}
              <div
                className={`${config[type].iconBg} rounded-full p-2 animate-scale-in`}
              >
                <Icon className={`h-5 w-5 ${config[type].iconColor}`} />
              </div>

              {/* Content */}
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{message}</h4>
                {description && (
                  <p className="text-sm text-gray-600 mt-1">{description}</p>
                )}
              </div>

              {/* Close Button */}
              <button
                onClick={() => {
                  setIsExiting(true);
                  setTimeout(onClose, 300);
                }}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="h-4 w-4 text-gray-400" />
              </button>
            </div>

            {/* Progress Bar */}
            <div className="mt-3 h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full bg-gradient-to-r ${config[type].bgGradient} rounded-full animate-shrink`}
                style={{ animationDuration: `${duration}ms` }}
              ></div>
            </div>
          </div>

          {/* Sparkle Effects */}
          <div className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <Sparkles className="h-8 w-8 text-yellow-400 animate-sparkle" />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes slide-in {
          from { width: 0; }
          to { width: 100%; }
        }
        
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
        
        @keyframes scale-in {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }
        
        @keyframes sparkle {
          0%, 100% { transform: scale(1); opacity: 0; }
          50% { transform: scale(1.2); opacity: 1; }
        }
        
        .animate-slide-in { animation: slide-in 0.3s ease-out; }
        .animate-shrink { animation: shrink linear forwards; }
        .animate-scale-in { animation: scale-in 0.2s ease-out; }
        .animate-sparkle { animation: sparkle 1s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default Notification;
