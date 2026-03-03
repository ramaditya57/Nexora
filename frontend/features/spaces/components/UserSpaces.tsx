"use client";

import { useQuery } from "@tanstack/react-query";
import { spaceService } from "../services/spaceService";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Lock, Globe, PlusCircle } from "lucide-react";
import Link from "next/link";
import { ISpace } from "../types";
import Loader from "@/components/shared/Loader";
import EmptySpace from "./EmptySpace";
import { useRouter } from "next/navigation";
import JoinSpace from "./JoinSpace";

export function UserSpaces() {
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["userSpaces"],
    queryFn: async () => {
      const { data } = await spaceService.getUserSpaces();
      return data.spaces;
    },
  });

  if (isLoading) {
    return <Loader />;
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <p className="text-muted-foreground mb-4">
          Something went wrong while loading your spaces.
        </p>
        <Button onClick={() => refetch()}>Try Again</Button>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return <EmptySpace />;
  }

  // Function to set space id into store + navigate to page
  const handleNavigateToSpace = (spaceId: string) => {
    router.push(`/spaces/${spaceId}`);
  };

  return (
    <div className="container py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Your Spaces</h1>
        <div className="flex gap-3">
          {/* Join existing space */}
          <JoinSpace
            trigger={<Button variant="secondary">Join Space</Button>}
          />

          {/* Create new space */}
          <Link href="/new">
            <Button>
              <PlusCircle className="w-4 h-4 mr-2" /> New Space
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((space: ISpace) => (
          <Card key={space._id} className="hover:shadow-md transition">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{space.name}</span>
                {space.visibility === "private" ? (
                  <Lock className="w-4 h-4 text-muted-foreground" />
                ) : (
                  <Globe className="w-4 h-4 text-muted-foreground" />
                )}
              </CardTitle>
            </CardHeader>

            <CardContent>
              <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                {space.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {space.tags.map((tag: string) => (
                  <span
                    key={tag}
                    className="text-xs bg-muted px-2 py-1 rounded-md text-muted-foreground"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </CardContent>

            <CardFooter className="flex items-center justify-between">
              <div className="flex items-center text-sm text-muted-foreground">
                <Users className="w-4 h-4 mr-1" />
                {space.membersCount} members
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleNavigateToSpace(space._id)}
              >
                View
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
