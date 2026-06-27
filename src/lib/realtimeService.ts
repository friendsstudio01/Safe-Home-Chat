import { Message } from "../types";

/**
 * Provider-agnostic real-time listener signature.
 */
export type RealTimeCallback = (event: string, data: any) => void;

/**
 * Provider-Agnostic Real-Time Architecture Interface.
 * Allows switching backend providers (e.g., Socket.io, Pusher, Firebase, WebSockets)
 * without modifying any UI or front-end business logic.
 */
export interface RealTimeProvider {
  connect(userId: string): void;
  disconnect(): void;
  subscribe(channel: string, callback: RealTimeCallback): void;
  unsubscribe(channel: string): void;
  publish(channel: string, event: string, data: any): void;
}

/**
 * Enterprise Simulated Real-Time Provider implementing the RealTimeProvider interface.
 * Implements full simulation for Typing Indicators, Presence updates, Read Receipts,
 * and delivery status updates using standard async tasks and dispatch channels.
 */
class SimulatedRealTimeProviderImpl implements RealTimeProvider {
  private userId: string = "";
  private listeners: Map<string, RealTimeCallback[]> = new Map();
  private typingTimeouts: Map<string, NodeJS.Timeout> = new Map();

  connect(userId: string): void {
    this.userId = userId;
    console.log(`[RealTime] Connected secure enclave socket session for user: ${userId}`);
    this.broadcastPresence("online");
  }

  disconnect(): void {
    console.log(`[RealTime] Disconnected session for user: ${this.userId}`);
    this.broadcastPresence("offline");
    this.userId = "";
  }

  subscribe(channel: string, callback: RealTimeCallback): void {
    const channelListeners = this.listeners.get(channel) || [];
    channelListeners.push(callback);
    this.listeners.set(channel, channelListeners);
    console.log(`[RealTime] Subscribed to secure channel: ${channel} (${channelListeners.length} active listeners)`);
  }

  unsubscribe(channel: string): void {
    this.listeners.delete(channel);
    console.log(`[RealTime] Unsubscribed from channel: ${channel}`);
  }

  publish(channel: string, event: string, data: any): void {
    console.log(`[RealTime] Publish event "${event}" to "${channel}":`, data);
    
    // Simulate network delay and broadcast to local listeners
    setTimeout(() => {
      const channelListeners = this.listeners.get(channel);
      if (channelListeners) {
        channelListeners.forEach(callback => callback(event, data));
      }

      // Handle server-side mock simulations for typing and delivery steps
      if (event === "message_sent") {
        this.simulateMessageLifecycle(channel, data.message);
      }
    }, 150);
  }

  /**
   * Dispatches a simulated presence state update
   */
  private broadcastPresence(status: "online" | "offline"): void {
    const payload = { userId: this.userId, status, timestamp: new Date().toISOString() };
    this.listeners.forEach((callbacks, channel) => {
      if (channel.startsWith("presence:")) {
        callbacks.forEach(cb => cb("presence_changed", payload));
      }
    });
  }

  /**
   * Simulates typing triggers and automatic timers
   */
  simulateTyping(channel: string, partnerName: string, isTyping: boolean): void {
    const callbacks = this.listeners.get(channel);
    if (!callbacks) return;

    if (isTyping) {
      // Clear previous timeout if exists
      const existing = this.typingTimeouts.get(channel);
      if (existing) clearTimeout(existing);

      callbacks.forEach(cb => cb("typing_status", { user: partnerName, isTyping: true }));

      // Automatically clear typing after 4 seconds
      const timeout = setTimeout(() => {
        callbacks.forEach(cb => cb("typing_status", { user: partnerName, isTyping: false }));
        this.typingTimeouts.delete(channel);
      }, 4000);

      this.typingTimeouts.set(channel, timeout);
    } else {
      const existing = this.typingTimeouts.get(channel);
      if (existing) {
        clearTimeout(existing);
        this.typingTimeouts.delete(channel);
      }
      callbacks.forEach(cb => cb("typing_status", { user: partnerName, isTyping: false }));
    }
  }

  /**
   * Simulates full E2E delivery state transition (sending -> sent -> delivered -> read)
   */
  private simulateMessageLifecycle(channel: string, msg: Message): void {
    const callbacks = this.listeners.get(channel);
    if (!callbacks) return;

    // 1. Transitions to "sent" (after 400ms)
    setTimeout(() => {
      callbacks.forEach(cb => cb("delivery_status", { messageId: msg.id, status: "sent" }));

      // 2. Transitions to "delivered" (after 1200ms)
      setTimeout(() => {
        callbacks.forEach(cb => cb("delivery_status", { messageId: msg.id, status: "delivered" }));

        // 3. Simulates read receipt (after 2500ms)
        setTimeout(() => {
          callbacks.forEach(cb => cb("delivery_status", { messageId: msg.id, status: "read" }));
        }, 1300);

      }, 800);

    }, 400);
  }
}

export const SimulatedRealTimeProvider = new SimulatedRealTimeProviderImpl();
