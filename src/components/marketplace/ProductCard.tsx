import React from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

interface ProductCardProps {
  product: any;
}

export default function ProductCard({ product }: ProductCardProps) {
  const coverImage = product.attachments?.[0]?.url || "/images/placeholder.jpg";
  const currencySymbol = product.currency === "USD" ? "$" : "₹";

  return (
    <Link href={`/product/${product.slug}`} className="block h-full">
      <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
        <div className="relative aspect-square w-full overflow-hidden bg-gray-100">
          <img
            src={coverImage}
            alt={product.title}
            className="h-full w-full object-cover transition-transform hover:scale-105"
          />
          {product.isInOffer && <Badge className="absolute left-2 top-2 bg-red-500">Offer</Badge>}
        </div>
        <CardContent className="flex-1 p-4">
          <h3 className="line-clamp-1 text-lg font-semibold">{product.title}</h3>
          <p className="mt-1 line-clamp-2 text-sm text-gray-500">{product.description}</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-bold">
              {currencySymbol}
              {product.discountedPrice || product.price}
            </span>
            {product.discountedPrice && (
              <span className="text-sm text-gray-400 line-through">
                {currencySymbol}
                {product.price}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
