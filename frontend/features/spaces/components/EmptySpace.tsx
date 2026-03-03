"use client";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Cloud } from "lucide-react";
import Link from "next/link";
import JoinSpace from "@/features/spaces/components/JoinSpace";

export default function EmptySpace() {
  return (
    <div>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Cloud />
          </EmptyMedia>
          <EmptyTitle>No spaces</EmptyTitle>
          <EmptyDescription>No space found</EmptyDescription>
        </EmptyHeader>

        <EmptyContent className="flex gap-3">
          <Button asChild>
            <Link href="/new">Create space</Link>
          </Button>

          <JoinSpace />
        </EmptyContent>
      </Empty>
    </div>
  );
}
