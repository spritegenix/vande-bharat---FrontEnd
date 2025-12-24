import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/login(.*)",
  "/signup(.*)",
  "/blocked",
  "/admin(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  const { sessionClaims } = await auth();

  // Type assertion for metadata (optional but good for safety if types aren't inferred)
  const isBlocked =
    (sessionClaims?.publicMetadata as any)?.isBlocked ||
    (sessionClaims?.public_metadata as any)?.isBlocked;

  if (isBlocked && req.nextUrl.pathname !== "/blocked") {
    return NextResponse.redirect(new URL("/blocked", req.url));
  }

  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});
export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
