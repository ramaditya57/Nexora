"use client";

import React, { useEffect, useState, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useAuth } from "@/contexts/auth/useAuth";
import api from "@/lib/axios";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Users, Send } from "lucide-react";
import { socketService } from "@/lib/socket";

interface Message {
  _id: string;
  spaceId: string;
  senderId: string;
  senderUsername: string;
  message: string;
  createdAt: string;
}

export default function ChatPage() {
  const { user } = useAuth();
  const selectedSpaceId = useSelector(
    (state: RootState) => state.spaces.selectedSpace
  );

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Fetch old messages
  useEffect(() => {
    if (!selectedSpaceId) return;

    const fetchMessages = async () => {
      try {
        const { data } = await api.get(
          `/messages/${selectedSpaceId}?limit=100&skip=0`
        );
        setMessages(data.messages);
      } catch (err) {
        console.error("Failed to fetch messages", err);
      }
    };

    fetchMessages();
  }, [selectedSpaceId]);

  // Connect to socket
  useEffect(() => {
    if (!selectedSpaceId) return;

    const socket = socketService.connect();

    socket.emit("join-space", selectedSpaceId);

    const handleNewMessage = (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    };

    const handleOnlineUsers = ({ users }: { users: string[] }) => {
      setOnlineUsers(users);
    };

    socket.on("new-message", handleNewMessage);
    socket.on("online-users", handleOnlineUsers);

    return () => {
      socket.emit("leave-space", selectedSpaceId);
      socket.off("new-message", handleNewMessage);
      socket.off("online-users", handleOnlineUsers);
    };
  }, [selectedSpaceId]);

  // Auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedSpaceId) return;
    socketService.socket?.emit("send-message", {
      spaceId: selectedSpaceId,
      message: newMessage.trim(),
    });
    setNewMessage("");
  };

  const getInitials = (name?: string) => {
    if (!name) return "";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };


  if (!selectedSpaceId)
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)] p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center py-12 px-6 text-center">
            <div className="w-16 h-16 rounded-full bg-muted dark:bg-muted/50 flex items-center justify-center mb-4">
              <Users className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No Space Selected</h3>
            <p className="text-sm text-muted-foreground">
              Select a space from the sidebar to start chatting with your team
            </p>
          </CardContent>
        </Card>
      </div>
    );

  return (
    <div className="h-[calc(100vh-4rem)] w-full flex flex-col">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center justify-between px-4 py-1 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-semibold">Chat Room</h2>
            </div>
          </div>

          {/* Online Users Trigger */}
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden xs:inline">{onlineUsers.length}</span>
                <Badge variant="secondary" className="ml-1 px-2 py-0.5 text-xs">
                  {onlineUsers.length}
                </Badge>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[350px] p-0">
              <SheetHeader className="px-6 py-4 border-b">
                <SheetTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Online Users
                </SheetTitle>
                <p className="text-sm text-muted-foreground font-normal">
                  {onlineUsers.length}{" "}
                  {onlineUsers.length === 1 ? "member" : "members"} online
                </p>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-8rem)]">
                <div className="px-4 py-4 space-y-2">
                  {onlineUsers.length > 0 ? (
                    onlineUsers.map((userId, index) => (
                      <div key={userId} className="group">
                        <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 dark:hover:bg-muted/30 transition-colors">
                          <div className="relative">
                            <Avatar className="w-10 h-10">
                              <AvatarFallback className="bg-primary/10 dark:bg-primary/20 text-primary font-medium">
                                {getInitials(userId)}
                              </AvatarFallback>
                            </Avatar>
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full"></span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {userId === user?.id ? "You" : userId}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Active now
                            </p>
                          </div>
                        </div>
                        {index < onlineUsers.length - 1 && (
                          <Separator className="my-2" />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <div className="w-16 h-16 rounded-full bg-muted dark:bg-muted/50 flex items-center justify-center mb-3">
                        <Users className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        No users online
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-hidden bg-muted/30 dark:bg-muted/10">
        <ScrollArea className="h-full" ref={scrollRef}>
          <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-20 h-20 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center mb-4">
                  <Send className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No messages yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Start the conversation by sending a message below
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isOwn = msg.senderId === user?.id;
                return (
                  <div
                    key={msg._id}
                    className={`flex ${
                      isOwn ? "justify-end" : "justify-start"
                    } animate-in fade-in slide-in-from-bottom-2 duration-300`}
                  >
                    <div
                      className={`flex gap-2 max-w-[85%] sm:max-w-[75%] ${
                        isOwn ? "flex-row-reverse" : "flex-row"
                      }`}
                    >
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback
                          className={
                            isOwn
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          }
                        >
                          {getInitials(isOwn ? "You" : msg.senderUsername)}
                        </AvatarFallback>
                      </Avatar>
                      <div
                        className={`flex flex-col ${
                          isOwn ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`px-4 py-2.5 rounded-2xl shadow-sm ${
                            isOwn
                              ? "bg-primary text-primary-foreground rounded-tr-sm"
                              : "bg-background dark:bg-card border dark:border-muted rounded-tl-sm"
                          }`}
                        >
                          <div
                            className={`text-xs font-medium mb-1 ${
                              isOwn
                                ? "text-primary-foreground/80"
                                : "text-muted-foreground"
                            }`}
                          >
                            {isOwn ? "You" : msg.senderUsername}
                          </div>
                          <div className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                            {msg.message}
                          </div>
                        </div>
                        <div
                          className={`text-xs text-muted-foreground mt-1 px-1 ${
                            isOwn ? "text-right" : "text-left"
                          }`}
                        >
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Message Input */}
      <div className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex gap-2 sm:gap-3">
            <div className="relative flex-1">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="pr-4 h-11 rounded-xl border-muted-foreground/20 focus-visible:ring-primary dark:bg-muted/30"
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
              size="icon"
              className="h-11 w-11 rounded-xl flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
