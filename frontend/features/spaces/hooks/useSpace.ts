import { useQuery } from "@tanstack/react-query";
import { spaceService } from "@/features/spaces/services/spaceService";

export const useSpace = (spaceId?: string) => {
  return useQuery({
    queryKey: ["space", spaceId],
    queryFn: async () => {
      if (!spaceId) return null;
      const res = await spaceService.getSpaceById(spaceId);
      return res.data.space;
    },
    enabled: !!spaceId,
  });
};
