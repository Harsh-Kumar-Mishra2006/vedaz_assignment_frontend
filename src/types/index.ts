export interface LoginFormData {
  email: string;
  password: string;
  role: 'user' | 'expert';
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  role: 'user'; 
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'user' | 'expert';
  phone?: string;
  token?: string;
  expertDetails?: {
    id: number;
    category: string;
    experience: number;
    rating: number;
  };
}

export interface Expert {
  expertId: number;
  name: string;
  email: string;
  category: string;
  experience: number;
  rating: number;
  avatar: string;
  bio: string;
}


export interface TimeSlot {
  time: string;
  isBooked: boolean;
  canBook: boolean;
}

export interface DailySlots {
  date: string;
  slots: TimeSlot[];
}

export interface ExpertDetailResponse {
  success: boolean;
  data: {
    expert: Expert;
    availableSlots: DailySlots[];
  };
}

export interface BookingRequest {
  expertId: number;
  expertName: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  date: string;
  timeSlot: string;
  notes: string;
}

export interface Booking {
  _id: string;
  expertId: number;
  expertName: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  date: string;
  timeSlot: string;
  notes: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  bookingDate: string;
  createdAt: string;
}

export interface BookingsResponse {
  success: boolean;
  data: {
    bookings: Booking[];
    summary: {
      pending: number;
      confirmed: number;
      completed: number;
      cancelled: number;
    };
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}


export interface ExpertsResponse {
  success: boolean;
  data: {
    experts: Expert[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
      itemsPerPage: number;
      hasNextPage: boolean;
      hasPrevPage: boolean;
    };
  };
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: User;
}