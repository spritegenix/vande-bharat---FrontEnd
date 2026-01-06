"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface SubscriptionPricingModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentPlan: string;
}

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    period: "/mo",
    limit: 3,
    features: ["3 Active Listings", "Basic Analytics", "Standard Support"],
    description: "Perfect for getting started",
  },
  {
    id: "basic",
    name: "Basic",
    price: "₹499",
    period: "/mo",
    limit: 6,
    features: ["6 Active Listings", "Priority Support", "Basic Analytics", "Verified Badge"],
    description: "For growing small businesses",
  },
  {
    id: "standard",
    name: "Standard",
    price: "₹999",
    period: "/mo",
    limit: 12,
    features: ["12 Active Listings", "Advanced Analytics", "Priority Support", "Featured Listings"],
    description: "Power sellers & established stores",
    popular: true,
  },
  {
    id: "premium",
    name: "Premium",
    price: "₹2499",
    period: "/mo",
    limit: "Unlimited",
    features: ["Unlimited Listings", "Premium Support", "Full Analytics Suite", "Homepage Feature"],
    description: "Enterprise scale operations",
  },
];

export function SubscriptionPricingModal({
  open,
  onOpenChange,
  currentPlan,
}: SubscriptionPricingModalProps) {
  const handleUpgrade = (planId: string) => {
    // TODO: Implement Payment Gateway Integration (Stripe/Razorpay) here
    console.log("Upgrade to:", planId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader className="text-center">
          <DialogTitle className="text-2xl font-bold">Upgrade your Business Plan</DialogTitle>
          <DialogDescription>
            Choose a plan that fits your business needs. Unlock more listings and premium features.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => {
            const isCurrent = currentPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={cn(
                  "relative flex flex-col rounded-xl border bg-card p-6 text-card-foreground shadow-sm",
                  plan.popular && "bg-primary/5 z-10 scale-105 border-primary shadow-md",
                  !plan.popular && "border-border",
                )}
              >
                {plan.popular && (
                  <div className="text-primary-foreground absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold">
                    Most Popular
                  </div>
                )}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline">
                    <span className="text-2xl font-bold">{plan.price}</span>
                    <span className="ml-1 text-sm text-muted-foreground">{plan.period}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
                </div>

                <ul className="mb-6 flex-1 space-y-2">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center text-sm">
                      <Check className="mr-2 h-4 w-4 shrink-0 text-green-500" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full"
                  variant={isCurrent ? "outline" : plan.popular ? "default" : "secondary"}
                  disabled={isCurrent}
                  onClick={() => handleUpgrade(plan.id)}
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
