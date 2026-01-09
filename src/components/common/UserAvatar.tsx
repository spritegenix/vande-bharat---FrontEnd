import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from "next/image";
export default function UserAvatar({ avatar, className }: { avatar?: string; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={avatar} />
      <AvatarFallback>
        <Image src="/images/profile/profileplaceholder.jpg" alt="image" height={50} width={50} />
      </AvatarFallback>
    </Avatar>
  );
}
