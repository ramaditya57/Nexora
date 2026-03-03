"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { spaceService } from "@/features/spaces/services/spaceService";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { isAxiosError } from "axios";

interface JoinSpacePageProps {
  params: Promise<{ joinCode: string }>;
}

export default function JoinSpacePage({ params }: JoinSpacePageProps) {
  const router = useRouter();
  const { joinCode } = use(params);

  const [isJoining, setIsJoining] = useState(true);

  useEffect(() => {
    const joinSpace = async () => {
      setIsJoining(true);

      try {
        const { data } = await spaceService.joinSpace(Number(joinCode));

        if (data.success) {
          toast.success(`Successfully joined "${data.space.name}"`);
          router.push(`/spaces/${data.space.id}`);
        } else {
          toast.error("Unable to join space. Please check your invite link.");
        }
      } catch (err: unknown) {
        let message = "Something went wrong while joining the space.";

        if (isAxiosError(err) && err.response) {
          // Read backend message if available
          const backendMessage = err.response.data?.message;
          if (backendMessage) {
            message = backendMessage;

            if (backendMessage.toLowerCase().includes("already a member")) {
              toast.info("You are already a member of this space.");
              router.push(`/spaces`); 
              return;
            }
          }
        }

        if (err instanceof Error) message = err.message;

        toast.error(message);
      } finally {
        setIsJoining(false);
      }
    };

    if (joinCode) joinSpace();
  }, [joinCode, router]);

  return (
    <div className="flex flex-col items-center justify-center h-screen gap-4 text-center px-4">
      {isJoining ? (
        <>
          <Loader2 className="animate-spin w-10 h-10 mx-auto" />
          <p className="text-lg font-medium">Joining space...</p>
        </>
      ) : null}
    </div>
  );
}
