"use client";

import { useEffect, useState, use } from "react";
import { spaceService } from "@/features/spaces/services/spaceService";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { isAxiosError } from "axios";
import { useAuth } from "@/contexts/auth/useAuth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ConfirmBefore } from "@/features/spaces/components/ConfirmBefore";

import { useDispatch } from "react-redux";
import { setSelectedSpace } from "@/store/slices/spaces.slice";
import { useSelector } from "react-redux";
import { RootState } from "@/store/store";

// ----------------------
// Type Definitions
// ----------------------
interface Avatar {
  url: string;
}

interface Member {
  id: string;
  username: string;
  avatar: Avatar;
}

interface Space {
  _id: string;
  name: string;
  description: string;
  tags: string[];
  joinCode: number;
  membersCount: number;
  visibility: string;
  createdBy: string;
  members: Member[];
}

interface PageProps {
  params: Promise<{ spaceId: string }>;
}

// ----------------------
// Component
// ----------------------
export default function Space({ params }: PageProps) {
  const router = useRouter();
  const dispatch = useDispatch();
  const selectedSpace = useSelector(
    (state: RootState) => state.spaces.selectedSpace
  );
  const { user } = useAuth();
  const { spaceId } = use(params);

  const [space, setSpace] = useState<Space | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Sets selectedSpace to store
  useEffect(() => {
    if (!spaceId || !space) return; // wait until space is loaded

    const isMember = space.members.some((m) => m.username === user?.username);

    if (!isMember) {
      toast.error("You are not authorized to access this space.");
      router.replace("/"); // redirect unauthorized users
      return;
    }

    if (selectedSpace === spaceId) return; // prevent duplicate dispatch
    dispatch(setSelectedSpace(spaceId));
  }, [spaceId, dispatch, selectedSpace, space, user, router]);

  // ----------------------
  // Fetch Space
  // ----------------------
  useEffect(() => {
    const fetchSpace = async () => {
      try {
        setLoading(true);
        const response = await spaceService.getSpaceById(spaceId);
        setSpace(response.data.space);
      } catch (err: unknown) {
        let message = "Something went wrong";
        if (isAxiosError(err) && err.response?.data.message) {
          message = err.response.data.message;
        } else if (err instanceof Error) {
          message = err.message;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchSpace();
  }, [spaceId]);

  // ----------------------
  // Actions
  // ----------------------
  const handleLeave = async () => {
    if (!space) return;
    try {
      setActionLoading(true);
      const { data } = await spaceService.leaveSpace(space._id);
      if (data.success) {
        router.push("/");
        toast.success("You left the group");
      }
    } catch (err: unknown) {
      let message = "Something went wrong";
      if (isAxiosError(err) && err.response?.data.message) {
        message = err.response.data.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!space) return;
    try {
      setActionLoading(true);
      const { data } = await spaceService.deleteSpace(space._id);
      if (data.success) {
        router.push("/");
        toast.success("Space deleted successfully");
      }
    } catch (err: unknown) {
      let message = "Something went wrong";
      if (isAxiosError(err) && err.response?.data.message) {
        message = err.response.data.message;
      } else if (err instanceof Error) {
        message = err.message;
      }
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  // ----------------------
  // Loading & Error States
  // ----------------------
  if (loading) return <div className="p-4">Loading...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;
  if (!space) return <div className="p-4">No space found</div>;

  const isCreator = user?.username === space.createdBy;
  const isMember = space.members.some((m) => m.username === user?.username);

  return (
    <div className="p-4 max-w-5xl mx-auto space-y-6">
      {/* Space Info */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
          <div>
            <CardTitle className="text-2xl">{space.name}</CardTitle>
            <CardDescription>{space.description}</CardDescription>
          </div>

          {/* Leave / Delete Buttons */}
          <div className="flex gap-2 mt-2 sm:mt-0">
            {isMember && !isCreator && (
              <ConfirmBefore
                actionName="Leave Group"
                onConfirm={handleLeave}
                description="Are you sure you want to leave this group?"
                variant="destructive"
                size="sm"
              >
                <Button variant="destructive" size="sm">
                  {actionLoading ? "Leaving..." : "Leave Group"}
                </Button>
              </ConfirmBefore>
            )}
            {isCreator && (
              <ConfirmBefore
                actionName="Delete Group"
                onConfirm={handleDelete}
                description="This action cannot be undone. Are you sure?"
                variant="destructive"
                size="sm"
              >
                <Button variant="destructive" size="sm">
                  Delete Space
                </Button>
              </ConfirmBefore>
            )}
          </div>
        </CardHeader>

        <CardContent className="flex flex-wrap gap-2 mt-2">
          <Badge variant="secondary">Members: {space.membersCount}</Badge>
          <Badge variant="secondary">Visibility: {space.visibility}</Badge>
          <Badge variant="secondary">Join Code: {space.joinCode}</Badge>
        </CardContent>
      </Card>

      {/* Tags */}
      {space.tags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Tags</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {space.tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Members */}
      <Card>
        <CardHeader>
          <CardTitle>Members</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-96">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {space.members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-4 p-2 border rounded-lg hover:shadow transition-shadow"
                >
                  <div className="w-12 h-12 relative rounded-full overflow-hidden bg-gray-200">
                    <Image
                      src={member.avatar.url}
                      alt={member.username}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-semibold">{member.username}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}
