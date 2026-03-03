"use client";

import * as React from "react";
import {
  BellIcon,
  BoxIcon,
  Command,
  MessageCircle,
  NotebookIcon,
  TicketIcon,
} from "lucide-react";

import { NavMain } from "@/components/shared/dashboard/nav-main";
import { NavSecondary } from "@/components/shared/dashboard/nav-secondary";
import { NavUser } from "@/components/shared/dashboard/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { useAuth } from "@/contexts/auth/useAuth";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { resetSelectedSpace } from "@/store/slices/spaces.slice";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";
import { useAppSelector } from "@/store/hooks";

export function SpaceSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const router = useRouter();
  const dispatch = useDispatch();
  const unread = useAppSelector((s) => s.notifications.unreadCount);

  // Selected Space id from store
  const selectedSpaceId = useSelector(
    (state: RootState) => state.spaces.selectedSpace
  );
  const { user } = useAuth();
  const data = {
    user: {
      username: user?.username || "username",
      avatar:
        user?.avatar ||
        "https://static.vecteezy.com/system/resources/previews/001/840/612/non_2x/picture-profile-icon-male-icon-human-or-people-sign-and-symbol-free-vector.jpg",
    },
    navMain: [
      {
        title: "Notes",
        url: `/spaces/${selectedSpaceId}/notes`,
        icon: NotebookIcon,
      },
      {
        title: "Tasks",
        url: `/spaces/${selectedSpaceId}/tasks`,
        icon: TicketIcon,
      },
      {
        title: "Chat",
        url: `/spaces/${selectedSpaceId}/chat`,
        icon: MessageCircle,
      },
    ],
    navSecondary: [
      {
        title: "Notifications",
        url: "/notifications",
        icon: BellIcon,
        badge: unread > 0 ? unread : null,
      },
    ],
  };

  // Naviagtes user to ( /spaces ) and sets selectedSpace to null
  const handleNavigateToSpaces = () => {
    router.push("/spaces");
    dispatch(resetSelectedSpace());
  };

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <a href="#">
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
                  <Command className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">Nexora.</span>
                  <span className="truncate text-xs">Enterprise</span>
                </div>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
        <SidebarMenu className="mt-4">
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Button
                onClick={handleNavigateToSpaces}
                variant="link"
                className="flex items-center gap-2 text-sm font-medium"
              >
                <BoxIcon className="size-4" />
                Go to Spaces
              </Button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
