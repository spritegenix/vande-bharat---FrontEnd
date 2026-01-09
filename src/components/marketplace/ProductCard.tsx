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
      <Card className="flex h-full flex-col overflow-hidden bg-white transition-shadow hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
        <div className="relative aspect-square w-full overflow-hidden bg-gray-100 dark:bg-zinc-800">
          <img
            src={coverImage}
            alt={product.title}
            className="h-full w-full object-cover transition-transform hover:scale-105"
          />
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {product.isInOffer && <Badge className="bg-red-500 hover:bg-red-600">Offer</Badge>}
            {(product.isPromoted || product.isFeatured) && (
              <Badge className="bg-yellow-500 text-yellow-950 hover:bg-yellow-400">Featured</Badge>
            )}
          </div>
        </div>
        <CardContent className="flex-1 p-4">
          <h3 className="line-clamp-1 text-lg font-semibold text-gray-900 dark:text-gray-100">
            {product.title}
          </h3>
          <p className="mt-1 line-clamp-2 break-words text-sm text-gray-500 dark:text-gray-400">
            {product.description}
          </p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              {currencySymbol}
              {product.discountedPrice || product.price}
            </span>
            {product.discountedPrice && (
              <span className="text-sm text-gray-400 line-through dark:text-gray-500">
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
