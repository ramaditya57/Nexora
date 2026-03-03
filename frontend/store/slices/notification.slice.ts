import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Notification {
  _id: string;
  userId: string;
  type: "membership_added" | "task_assigned" | "task_deleted" | "task_status_updated";
  isRead: boolean;
  createdAt: string;

  metadata: {
    spaceId: string;
    spaceName: string | null;

    userId?: string; // optional because not always added
    username?: string | null;
    joinUser?: {
      id: string;
      username: string;
    };
    role?: "owner" | "member";

    taskId?: string;
    taskTitle?: string | null;
    taskStatus?: string;

    assignedBy?: string;
  };
}

interface NotificationState {
  list: Notification[];
  unreadCount: number;
}

const initialState: NotificationState = {
  list: [],
  unreadCount: 0,
};

const calcUnread = (list: Notification[]) =>
  list.filter((n) => !n.isRead).length;

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    setNotifications(state, action: PayloadAction<Notification[]>) {
      state.list = action.payload;
      state.unreadCount = calcUnread(state.list);
    },
    addNotification(state, action: PayloadAction<Notification>) {
      state.list.unshift(action.payload);
      state.unreadCount = calcUnread(state.list);
    },
    markAsRead(state, action: PayloadAction<string>) {
      const id = action.payload;
      const item = state.list.find((n) => n._id === id);
      if (item && !item.isRead) {
        item.isRead = true;
        state.unreadCount -= 1;
      }
    },
    markAllAsRead: (state) => {
      state.list.forEach((n) => (n.isRead = true));
      state.unreadCount = 0;
    },
    clearNotifications(state) {
      state.list = [];
      state.unreadCount = 0;
    },
  },
});

export const {
  setNotifications,
  addNotification,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} = notificationSlice.actions;

export default notificationSlice.reducer;
