"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { socketService } from "@/lib/socket";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useEffect, useState } from "react";
import { markAllAsRead } from "@/store/slices/notification.slice";
import Link from "next/link";
import {
  UserPlus,
  ListTodo,
  Trash2,
  RefreshCw,
  Bell,
  Inbox,
} from "lucide-react";

export default function NotificationPage() {
  const dispatch = useAppDispatch();
  const notifications = useAppSelector((s) => s.notifications.list);
  const [showClearDialog, setShowClearDialog] = useState(false);

  useEffect(() => {
    const socket = socketService.connect();

    notifications.forEach((n) => {
      if (!n.isRead) socket.emit("mark_as_read", n._id);
    });

    dispatch(markAllAsRead());
  }, [dispatch, notifications]);

  const clearAll = () => {
    socketService.socket?.emit("clear_notifications");
    setShowClearDialog(false);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "membership_added":
        return <UserPlus className="h-5 w-5 text-blue-500" />;
      case "task_assigned":
        return <ListTodo className="h-5 w-5 text-green-500" />;
      case "task_deleted":
        return <Trash2 className="h-5 w-5 text-red-500" />;
      case "task_status_updated":
        return <RefreshCw className="h-5 w-5 text-orange-500" />;
      default:
        return <Bell className="h-5 w-5 text-gray-500" />;
    }
  };

  const getNotificationTitle = (type: string) => {
    switch (type) {
      case "membership_added":
        return "New Member";
      case "task_assigned":
        return "Task Assigned";
      case "task_deleted":
        return "Task Deleted";
      case "task_status_updated":
        return "Task Updated";
      default:
        return "Notification";
    }
  };

  const formatTimeAgo = (date: string) => {
    const now = new Date();
    const notificationDate = new Date(date);
    const diffInSeconds = Math.floor(
      (now.getTime() - notificationDate.getTime()) / 1000
    );

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400)
      return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800)
      return `${Math.floor(diffInSeconds / 86400)}d ago`;

    return notificationDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year:
        notificationDate.getFullYear() !== now.getFullYear()
          ? "numeric"
          : undefined,
    });
  };

  return (
    <div className="container mx-auto max-w-3xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground">
            {notifications.length}{" "}
            {notifications.length === 1 ? "notification" : "notifications"}
          </p>
        </div>

        {notifications.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowClearDialog(true)}
          >
            Clear All
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-4 mb-4">
              <Inbox className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold text-lg mb-1">No notifications</h3>
            <p className="text-sm text-muted-foreground text-center max-w-sm">
              You{"'"}re all caught up! New notifications will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card
              key={n._id}
              className={`transition-colors hover:bg-muted/50 ${
                !n.isRead ? "border-l-4 border-l-primary" : ""
              }`}
            >
              <CardContent className="p-4">
                <div className="flex gap-4">
                  <div className="shrink-0 mt-1">
                    {getNotificationIcon(n.type)}
                  </div>

                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium text-sm">
                        {getNotificationTitle(n.type)}
                      </h3>
                      <div className="flex items-center gap-2 shrink-0">
                        {!n.isRead && (
                          <Badge variant="default" className="text-xs">
                            New
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatTimeAgo(n.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      {/* Membership Notification */}
                      {n.type === "membership_added" && (
                        <p>
                          <span className="font-medium text-foreground">
                            {n.metadata.joinUser?.username}
                          </span>{" "}
                          joined{" "}
                          <Link
                            href={`/spaces/${n.metadata.spaceId}`}
                            className="font-medium text-foreground hover:underline"
                          >
                            {n.metadata.spaceName}
                          </Link>
                        </p>
                      )}

                      {/* Task Assigned Notification */}
                      {n.type === "task_assigned" && (
                        <p>
                          You were assigned to{" "}
                          <Link
                            href={`/spaces/${n.metadata.spaceId}`}
                            className="font-medium text-foreground hover:underline"
                          >
                            {n.metadata.taskTitle}
                          </Link>{" "}
                          in{" "}
                          <span className="font-medium text-foreground">
                            {n.metadata.spaceName}
                          </span>
                        </p>
                      )}

                      {/* Task Deleted Notification */}
                      {n.type === "task_deleted" && (
                        <p>
                          <span className="font-medium text-foreground">
                            {n.metadata.taskTitle}
                          </span>{" "}
                          in{" "}
                          <span className="font-medium text-foreground">
                            {n.metadata.spaceName}
                          </span>{" "}
                          was deleted
                        </p>
                      )}

                      {/* Task Status Updated Notification */}
                      {n.type === "task_status_updated" && (
                        <p>
                          <span className="font-medium text-foreground">
                            {n.metadata.taskTitle}
                          </span>{" "}
                          status updated to{" "}
                          <span className="font-medium text-foreground capitalize">
                            {n.metadata.taskStatus}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <AlertDialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear all notifications?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove all notifications. This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={clearAll}>Clear All</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
