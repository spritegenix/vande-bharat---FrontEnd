import { useAuthAxios } from "@/lib/axios";
import { useMutation, useQuery } from "@tanstack/react-query";

interface PaymentPlan {
  _id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  durationInDays: number;
  features: string[];
}

export const useGetPaymentPlans = () => {
  const axios = useAuthAxios();
  return useQuery({
    queryKey: ["paymentPlans"],
    queryFn: async () => {
      const response = await axios.get("/payment/plans");

      return response.data.data as PaymentPlan[];
    },
  });
};

export const useCreateOrder = () => {
  const axios = useAuthAxios();
  return useMutation({
    mutationFn: async ({ planId, pageId }: { planId: string; pageId: string }) => {
      const response = await axios.post("/payment/create-order", { planId, pageId });
      return response.data;
    },
  });
};

export const useVerifyPayment = () => {
  const axios = useAuthAxios();
  return useMutation({
    mutationFn: async (data: {
      razorpayOrderId: string;
      razorpayPaymentId: string;
      razorpaySignature: string;
    }) => {
      const response = await axios.post("/payment/verify", data);
      return response.data;
    },
  });
};
