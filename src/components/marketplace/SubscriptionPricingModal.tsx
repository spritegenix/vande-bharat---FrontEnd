"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  useGetPaymentPlans,
  useCreateOrder,
  useVerifyPayment,
} from "@/queries/payment/payment.queries";
import { useRazorpay } from "react-razorpay";
import { toast } from "sonner";
import { useUserStore } from "@/stores/userStore";
import { useQueryClient } from "@tanstack/react-query";

interface SubscriptionPricingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: string;
  pageId: string;
}

export function SubscriptionPricingModal({
  open,
  onOpenChange,
  currentPlan,
  pageId,
}: SubscriptionPricingModalProps) {
  const { data: plans, isLoading } = useGetPaymentPlans();
  const { mutate: createOrder, isPending: isCreatingOrder } = useCreateOrder();
  const { mutate: verifyPayment, isPending: isVerifying } = useVerifyPayment();
  const { Razorpay } = useRazorpay();
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  const handleUpgrade = (planId: string) => {
    /* if (!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
       toast.error("Payment configuration missing");
       return;
    } */

    createOrder(
      { planId, pageId },
      {
        onSuccess: (data) => {
          const options = {
            key: data.data.keyId,
            amount: data.data.order.amount,
            currency: data.data.order.currency,
            name: "Vande Bharat",
            description: "Subscription Upgrade",
            order_id: data.data.order.id,
            handler: (response: {
              razorpay_payment_id: string;
              razorpay_order_id: string;
              razorpay_signature: string;
            }) => {
              toast.info("Verifying Payment...");
              verifyPayment(
                {
                  razorpayOrderId: response.razorpay_order_id,
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpaySignature: response.razorpay_signature,
                },
                {
                  onSuccess: () => {
                    toast.success("Payment Successful! Plan Upgraded.");
                    onOpenChange(false);
                    queryClient.invalidateQueries({ queryKey: ["myPages"] });
                  },
                  onError: () => toast.error("Payment Verification Failed"),
                },
              );
            },
            prefill: {
              name: user?.name,
              email: user?.email,
              contact: user?.mobileNumber,
            },
            theme: {
              color: "#2563EB",
            },
          };

          const rzp = new Razorpay(options);
          onOpenChange(false); // Close modal to allow interaction with Razorpay
          rzp.open();
        },
        onError: (err: unknown) => {
          console.error(err);
          toast.error("Failed to initiate payment");
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-6xl overflow-y-auto dark:border-zinc-800 dark:bg-zinc-900">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold dark:text-gray-100">
            Upgrade your Business Plan
          </DialogTitle>
          <DialogDescription className="dark:text-gray-400">
            Choose a plan that fits your business needs. Unlock more listings and premium features.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Static Free Plan */}
          <div
            className={cn(
              "relative flex flex-col rounded-xl border border-border bg-card p-6 text-card-foreground shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
            )}
          >
            <div className="mb-4">
              <h3 className="text-lg font-semibold dark:text-gray-100">Free</h3>
              <div className="mt-2 flex items-baseline">
                <span className="text-2xl font-bold dark:text-gray-100">₹0</span>
                <span className="ml-1 text-sm text-muted-foreground dark:text-gray-400">/mo</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground dark:text-gray-400">
                Perfect for getting started
              </p>
            </div>

            <ul className="mb-6 flex-1 space-y-2">
              {["3 Active Listings", "Basic Analytics", "Standard Support"].map((feature, idx) => (
                <li key={idx} className="flex items-center text-sm dark:text-gray-300">
                  <Check className="mr-2 h-4 w-4 shrink-0 text-green-500" />
                  {feature}
                </li>
              ))}
            </ul>

            <Button
              className="w-full dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800"
              variant="outline"
              disabled={true}
            >
              {currentPlan === "free" ? "Current Plan" : "Free Plan"}
            </Button>
          </div>

          {isLoading && (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="animate-spin" />
            </div>
          )}

          {plans?.map((plan) => {
            const statusName = plan.name.toLowerCase().includes("basic")
              ? "basic"
              : plan.name.toLowerCase().includes("standard")
                ? "standard"
                : "premium";
            const isCurrent = currentPlan === statusName;
            const isPopular = plan.name.toLowerCase().includes("standard");

            return (
              <div
                key={plan._id}
                className={cn(
                  "relative flex flex-col rounded-xl border bg-card p-6 text-card-foreground shadow-sm dark:border-zinc-800 dark:bg-zinc-900",
                  isPopular &&
                    "bg-primary/5 z-10 scale-105 border-blue-500 shadow-md dark:border-blue-500 dark:bg-zinc-900/50",
                  !isPopular && "border-border",
                )}
              >
                {isPopular && (
                  <div className="text-primary-foreground absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
                    Most Popular
                  </div>
                )}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold dark:text-gray-100">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-2xl font-bold dark:text-gray-100">₹{plan.price}</span>
                    <span className="ml-1 text-sm text-muted-foreground dark:text-gray-400">
                      /mo
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground dark:text-gray-400">
                    {plan.description}
                  </p>
                </div>

                <ul className="mb-6 flex-1 space-y-2">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm dark:text-gray-300">
                      <Check className="mr-2 h-4 w-4 shrink-0 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  className={cn(
                    "w-full",
                    isCurrent && "dark:border-zinc-700 dark:text-gray-300 dark:hover:bg-zinc-800",
                    !isCurrent &&
                      !isPopular &&
                      "dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700",
                  )}
                  variant={isCurrent ? "outline" : isPopular ? "default" : "secondary"}
                  disabled={isCurrent || isCreatingOrder || isVerifying}
                  onClick={() => handleUpgrade(plan._id)}
                >
                  {isCurrent ? "Current Plan" : "Upgrade"}
                </Button>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
