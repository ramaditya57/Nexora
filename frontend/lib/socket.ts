import { io, Socket } from "socket.io-client";
import { socketService as socker2 } from "@/lib/socket";

class SocketService {
  private static instance: SocketService;
  public socket: Socket | null = null;

  private constructor() {}

  public static getInstance(): SocketService {
    if (!SocketService.instance) {
      SocketService.instance = new SocketService();
    }
    return SocketService.instance;
  }

  public connect(): Socket {
    if (!this.socket) {
      this.socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}`, {
        withCredentials: true,
      });
    }
    return this.socket;
  }

  public disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}

export const socketService = SocketService.getInstance();
