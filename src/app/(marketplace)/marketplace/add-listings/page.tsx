import { Input } from "@/components/ui/input";
import React from "react";
import ListingForm from "./Listing-form";

export default function page() {
  return (
    <div id="main-content" className="flex-1">
      {/* <!-- Product Listing Creation Section --> */}
      <ListingForm />
    </div>
  );
}
