import { Metadata } from "next";
import SidebarLayout from "@/components/layout/SidebarLayout";

export const metadata: Metadata = {
  title: "Notifications | Nexora",
};

export default function NotificationModel({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SidebarLayout type="dashboard">{children}</SidebarLayout>;;
}


