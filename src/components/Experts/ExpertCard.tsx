import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Star, Briefcase, ArrowRight } from "lucide-react";
import { type Expert } from "../../types";

interface ExpertCardProps {
  expert: Expert;
}

const ExpertCard: React.FC<ExpertCardProps> = ({ expert }) => {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group relative cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate(`/expert/${expert.expertId}`)}
    >
      {/* Glow effect on hover - behind the card */}
      <div
        className={`absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-xl transition-opacity duration-300 ${
          isHovered ? "opacity-60" : "opacity-0"
        }`}
      ></div>

      {/* Card - with solid background to prevent text disappearing */}
      <div className="relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden">
        {/* Border gradient on hover - without overlay */}
        {isHovered && (
          <div
            className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 pointer-events-none"
            style={{ padding: "2px" }}
          >
            <div
              className="absolute inset-0 bg-white rounded-2xl"
              style={{ margin: "-2px" }}
            ></div>
          </div>
        )}

        <div className="p-6 relative z-10">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-4">
            <div className="relative">
              <div
                className={`absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-md transition-opacity duration-300 ${
                  isHovered ? "opacity-75" : "opacity-0"
                }`}
              ></div>
              <img
                src={
                  expert.avatar ||
                  `https://ui-avatars.com/api/?name=${expert.name}&background=3b82f6&color=fff&bold=true`
                }
                alt={expert.name}
                className="relative w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
              />
            </div>
            <div>
              <h3
                className={`text-xl font-bold transition-colors duration-300 ${
                  isHovered
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
                    : "text-gray-800"
                }`}
              >
                {expert.name}
              </h3>
              <p className="text-blue-600 text-sm font-medium">
                {expert.category}
              </p>
            </div>
          </div>

          {/* Details */}
          <div className="space-y-2 mb-4">
            <div className="flex items-center text-gray-600">
              <Briefcase className="h-4 w-4 mr-2 text-blue-500" />
              <span className="text-sm font-medium">
                {expert.experience} years experience
              </span>
            </div>
            <div className="flex items-center text-gray-600">
              <Star className="h-4 w-4 mr-2 text-yellow-400 fill-current" />
              <span className="text-sm font-medium">{expert.rating} / 5.0</span>
            </div>
          </div>

          {/* Bio */}
          <p className="text-gray-600 text-sm line-clamp-2 mb-4">
            {expert.bio}
          </p>

          {/* Button */}
          <button
            className={`relative w-full py-2.5 rounded-xl font-semibold transition-all duration-300 overflow-hidden ${
              isHovered
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                : "bg-gray-100 text-gray-700"
            }`}
          >
            <span className="relative z-10 flex items-center justify-center">
              View Profile & Book
              <ArrowRight
                className={`ml-2 h-4 w-4 transition-transform duration-300 ${
                  isHovered ? "translate-x-1" : ""
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExpertCard;
