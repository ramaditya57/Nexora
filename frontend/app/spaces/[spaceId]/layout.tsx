"use client";

import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { resetSelectedSpace } from "@/store/slices/spaces.slice";
import SidebarLayout from "@/components/layout/SidebarLayout";

export default function SpaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useDispatch();

  useEffect(() => {
    // cleanup only when leaving /spaces
    return () => {
      dispatch(resetSelectedSpace());
    };
  }, [dispatch]);

  return <SidebarLayout type="space">{children}</SidebarLayout>;
}
