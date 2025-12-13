import React from "react";
import {
  SuggestedCommunitiesWidget,
  SuggestedPeopleWidget,
  TrendingTagsWidget,
} from "./SidebarWidgets";

export default function RightSidebar() {
  return (
    <div className="sticky top-20 flex flex-col gap-6 p-4">
      <TrendingTagsWidget />
      <SuggestedPeopleWidget />
      <SuggestedCommunitiesWidget />

      <footer className="text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} Vande Bharat. All rights reserved.
      </footer>
    </div>
  );
}
