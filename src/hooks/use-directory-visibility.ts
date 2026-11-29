import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { setDirectoryVisibility } from "@/lib/profiles.functions";

export function useDirectoryVisibility() {
  const { refresh } = useAuth();
  const qc = useQueryClient();
  const save = useServerFn(setDirectoryVisibility);
  return useMutation({
    mutationFn: (visible: boolean) => save({ data: { visible } }),
    onSuccess: async (_, visible) => {
      await refresh();
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["athletes"] }),
        qc.invalidateQueries({ queryKey: ["profiles"] }),
      ]);
      toast.success(visible ? "Visible in Find athletes" : "Hidden from Find athletes");
    },
    onError: () => toast.error("Couldn't change visibility. Please try again."),
  });
}