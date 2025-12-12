import { useMutation } from "@tanstack/react-query";
import { useAuthAxios } from "@/lib/axios";
import { CreateReportPayload } from "@/types/report";
import { toast } from "sonner";

export const useCreateReport = () => {
  const axios = useAuthAxios();

  return useMutation({
    mutationFn: async (payload: CreateReportPayload) => {
      const { data } = await axios.post("/reports", payload);
      return data;
    },
    onSuccess: () => {
      toast.success("Report submitted successfully");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to submit report");
    },
  });
};
