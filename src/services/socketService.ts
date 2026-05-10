import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private eventCallbacks: Map<string, Set<Function>> = new Map();

  connect() {
    const token = localStorage.getItem('token');
    this.socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket']
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      // Clean up all event listeners
      this.eventCallbacks.forEach((callbacks, event) => {
        callbacks.forEach(callback => {
          this.socket?.off(event, callback as any);
        });
      });
      this.eventCallbacks.clear();
      
      this.socket.disconnect();
      this.socket = null;
    }
  }

  joinExpertRoom(expertId: number) {
    if (this.socket) {
      this.socket.emit('join-expert-room', expertId);
    }
  }

  joinUserRoom(userId: string) {
    if (this.socket) {
      this.socket.emit('join-user-room', userId);
    }
  }

  // Generic method to add event listener
  private addEventListener(event: string, callback: Function) {
    if (this.socket) {
      if (!this.eventCallbacks.has(event)) {
        this.eventCallbacks.set(event, new Set());
      }
      this.eventCallbacks.get(event)?.add(callback);
      this.socket.on(event, callback as any);
    }
  }

  // Generic method to remove event listener
  private removeEventListener(event: string, callback?: Function) {
    if (this.socket) {
      if (callback) {
        const callbacks = this.eventCallbacks.get(event);
        if (callbacks) {
          callbacks.delete(callback);
          this.socket.off(event, callback as any);
        }
      } else {
        // Remove all listeners for this event
        const callbacks = this.eventCallbacks.get(event);
        if (callbacks) {
          callbacks.forEach(cb => {
            this.socket?.off(event, cb as any);
          });
          callbacks.clear();
        }
        this.socket.off(event);
      }
    }
  }

  // Public event methods
  onSlotBooked(callback: (data: any) => void) {
    this.addEventListener('slot-booked', callback);
  }

  onSlotFreed(callback: (data: any) => void) {
    this.addEventListener('slot-freed', callback);
  }

  onBookingStatusUpdated(callback: (data: any) => void) {
    this.addEventListener('booking-status-updated', callback);
  }

  onBookingConfirmed(callback: (data: any) => void) {
    this.addEventListener('booking-confirmed', callback);
  }

  // Public remove methods - these can accept an optional callback
  offSlotBooked(callback?: (data: any) => void) {
    this.removeEventListener('slot-booked', callback);
  }

  offSlotFreed(callback?: (data: any) => void) {
    this.removeEventListener('slot-freed', callback);
  }

  offBookingStatusUpdated(callback?: (data: any) => void) {
    this.removeEventListener('booking-status-updated', callback);
  }

  offBookingConfirmed(callback?: (data: any) => void) {
    this.removeEventListener('booking-confirmed', callback);
  }

  // Get socket instance (for advanced use)
  getSocket() {
    return this.socket;
  }
}

export default new SocketService();