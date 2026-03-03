import PublicRoute from "@/components/PublicRoute";
import { Metadata } from "next";
import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export const metadata: Metadata = {
  title: "Auth | Nexora",
  description:
    "Securely log in or register to access your account on nexora.",
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return <PublicRoute>{children}</PublicRoute>;
}
