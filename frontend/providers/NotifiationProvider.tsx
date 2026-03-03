"use client";

import { ReactNode, useEffect, useRef } from "react";
import { socketService } from "@/lib/socket";
import { useAppDispatch } from "@/store/hooks";
import {
  setNotifications,
  addNotification,
  markAsRead,
  clearNotifications,
} from "@/store/slices/notification.slice";
import { useAuth } from "@/contexts/auth/useAuth";

export default function NotificationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAuth();

  // Audio instance
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio
    audioRef.current = new Audio("/notif.mp3");
    audioRef.current.volume = 1;
  }, []);

  useEffect(() => {
    if (isLoading) return;
    if (!user) return;

    const socket = socketService.connect();

    // Fetch notifications immediately
    socket.emit("fetch_notifications");

    // List
    socket.on("notifications_list", (list) => {
      dispatch(setNotifications(list));
    });

    // New notification pushed from backend
    socket.on("new_notification", (data) => {
      dispatch(addNotification(data));

      if (audioRef.current) {
        audioRef.current
          .play()
          .catch((err) => console.log("Failed to play" + err));
      }
    });

    // Mark as read
    socket.on("notification_read", (id) => {
      dispatch(markAsRead(id));
    });

    // Clear
    socket.on("notifications_cleared", () => {
      dispatch(clearNotifications());
    });

    return () => {
      socket.off("notifications_list");
      socket.off("new_notification");
      socket.off("notification_read");
      socket.off("notifications_cleared");
    };
  }, []);

  return <>{children}</>;
}
