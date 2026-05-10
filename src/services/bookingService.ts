import api from './api';
import { type BookingRequest, type BookingsResponse, type Booking } from '../types';

export const bookingService = {
  async createBooking(bookingData: BookingRequest): Promise<any> {
    const response = await api.post('/bookings', bookingData);
    return response.data;
  },

  async getBookingsByEmail(email: string, status?: string, page: number = 1): Promise<BookingsResponse> {
    const params = new URLSearchParams({
      email,
      page: page.toString(),
      ...(status && status !== 'all' && { status })
    });
    const response = await api.get(`/bookings?${params}`);
    return response.data;
  },

  async updateBookingStatus(bookingId: string, status: string): Promise<any> {
    const response = await api.patch(`/bookings/${bookingId}/status`, { status });
    return response.data;
  },

  async cancelBooking(bookingId: string): Promise<any> {
    const response = await api.post(`/bookings/${bookingId}/cancel`);
    return response.data;
  },

  async getBookingById(bookingId: string): Promise<Booking> {
    const response = await api.get(`/bookings/${bookingId}`);
    return response.data.data;
  },

  // New method to check if user already has a booking on a specific day
  async checkDayBooking(expertId: number, date: string, userId: string): Promise<any> {
    const response = await api.get(`/bookings/check-day-booking`, {
      params: { expertId, date, userId }
    });
    return response.data;
  }
};