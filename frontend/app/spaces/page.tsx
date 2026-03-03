"use client";

import { AppSidebar } from "@/components/shared/dashboard/app-sidebar";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { UserSpaces } from "@/features/spaces/components/UserSpaces";

export default function Spaces() {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header className="flex h-16 items-center gap-2 px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4" />
        </header>
        <main>
          <UserSpaces />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
