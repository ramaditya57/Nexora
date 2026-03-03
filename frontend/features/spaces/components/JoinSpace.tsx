"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { isAxiosError } from "axios";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { spaceService } from "@/features/spaces/services/spaceService";

interface JoinSpaceProps {
  trigger?: React.ReactNode; // custom trigger button
}

export default function JoinSpace({ trigger }: JoinSpaceProps) {
  const router = useRouter();

  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [isJoining, setIsJoining] = useState(false);

  const validateJoinCode = (code: string) => /^\d{6}$/.test(code);

  const handleJoin = async () => {
    if (!validateJoinCode(joinCode)) {
      setError("Join code must be a 6-digit number.");
      return;
    }

    setIsJoining(true);
    setError("");

    try {
      const { data } = await spaceService.joinSpace(Number(joinCode));

      if (data.success) {
        toast.success(`Successfully joined "${data.space.name}"`);
        router.push(`/spaces/${data.space.id}`);
        return;
      }

      toast.error("Unable to join space. Please check your join code.");
    } catch (err) {
      if (isAxiosError(err) && err.response) {
        const status = err.response.status;
        const backendMessage = err.response.data?.message;

        if (status === 404) {
          toast.error(backendMessage || "Space not found.");
          return;
        }

        if (
          backendMessage &&
          backendMessage.toLowerCase().includes("already a member")
        ) {
          toast.info("You are already a member of this space.");
          router.push(`/spaces`);
          return;
        }

        if (backendMessage) {
          toast.error(backendMessage);
          return;
        }
      }

      toast.error(
        err instanceof Error
          ? err.message
          : "Something went wrong while joining the space."
      );
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger ? (
          trigger
        ) : (
          <Button variant="secondary">Join Space</Button>
        )}
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Join a Space</DialogTitle>
          <DialogDescription>
            Enter your 6-digit join code to join an existing space.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-2">
          <Input
            placeholder="Enter join code"
            value={joinCode}
            maxLength={6}
            onChange={(e) => {
              setError("");
              setJoinCode(e.target.value.replace(/\D/g, "")); 
            }}
          />

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isJoining}>
              Cancel
            </Button>
          </DialogClose>

          <Button onClick={handleJoin} disabled={isJoining}>
            {isJoining ? "Joining..." : "Join"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
