"use client";
import Link from "next/link";
import Image from "next/image";
import React, { useState, useEffect } from "react";
import AuthButton from "./layout/header/AuthButton";
import Button from "./elements/Button";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useUser } from "@clerk/nextjs";

export default function LandingHeaderClient() {
  const [isTransparent, setIsTransparent] = useState(true);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const { isSignedIn } = useUser();
  const isHomePage = pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setIsTransparent(false);
      } else {
        setIsTransparent(true);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Close menu when route changes or screen resizes to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Determine header style based on route and scroll state
  const isHeaderTransparent = isHomePage && isTransparent && !isMenuOpen;
  const headerClass = `fixed z-50 w-full transition-all duration-300 ${
    isHeaderTransparent
      ? "bg-transparent py-4"
      : "bg-white/80 backdrop-blur-md py-2 shadow-sm border-b border-white/20"
  }`;

  const navItemVariants = {
    hidden: { opacity: 0, y: -10 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5 },
    }),
  };

  const linkClass = (isActive: boolean) =>
    `relative cursor-pointer text-sm font-medium transition-colors ${
      isHeaderTransparent
        ? "text-white/90 hover:text-white"
        : "text-neutral-600 hover:text-orange-600"
    }`;

  const navLinks = [
    { name: "Communities", href: "/community" },
    { name: "Events", href: "/events" },
    { name: "Resources", href: "/resources" },
    { name: "Forums", href: "/forums" },
  ];

  return (
    <header className={headerClass}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="group flex items-center space-x-2">
            <div className="relative h-12 w-40 transition-transform duration-300 md:w-48">
              <Image
                src={isHeaderTransparent ? "/logoWhite.png" : "/logoBlack.png"}
                alt="Logo"
                fill
                className="object-contain"
                priority
              />
            </div>
          </Link>

          <nav className="hidden items-center space-x-8 md:flex">
            {navLinks.map((link, i) => (
              <motion.div
                key={link.name}
                custom={i}
                initial="hidden"
                animate="visible"
                variants={navItemVariants}
              >
                <Link href={link.href} className="group relative">
                  <span className={linkClass(pathname === link.href)}>{link.name}</span>
                  <span
                    className={`absolute -bottom-1 left-0 h-0.5 w-0 bg-orange-500 transition-all duration-300 group-hover:w-full ${
                      pathname === link.href ? "w-full" : ""
                    }`}
                  />
                </Link>
              </motion.div>
            ))}

            <div className="flex items-center gap-3">
              <AuthButton
                variant={isHeaderTransparent ? "white" : "orange"}
                className={`rounded-md px-6 py-2 text-sm font-medium transition-all hover:scale-105 active:scale-95 ${
                  isHeaderTransparent ? "border-none text-neutral-900" : "text-white shadow-md"
                }`}
              />
              {!isSignedIn && (
                <Button
                  as={Link}
                  href="/signup?redirect_url=/feed"
                  variant={isHeaderTransparent ? "white" : "orange"}
                  className={`rounded-md px-6 py-2 text-sm font-medium transition-all hover:scale-105 active:scale-95 ${
                    isHeaderTransparent
                      ? "border-none bg-white text-neutral-900 hover:bg-neutral-100"
                      : "bg-orange-600 text-white shadow-md hover:bg-orange-700"
                  }`}
                >
                  Sign Up
                </Button>
              )}
            </div>
          </nav>

          <div className="flex items-center gap-4 md:hidden">
            <AuthButton />
            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`rounded-full p-2 transition-colors ${
                isHeaderTransparent
                  ? "bg-white/10 text-white hover:bg-white/20"
                  : "text-neutral-900 hover:bg-neutral-100"
              }`}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="absolute left-0 top-full w-full overflow-hidden bg-white/95 shadow-lg backdrop-blur-xl md:hidden"
          >
            <div className="flex flex-col space-y-4 px-6 py-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                  className="group flex items-center justify-between border-b border-neutral-100 pb-3"
                >
                  <span className="text-lg font-medium text-neutral-600 group-hover:text-orange-600">
                    {link.name}
                  </span>
                  <span className="text-neutral-300 group-hover:text-orange-600">→</span>
                </Link>
              ))}
              <div className="mt-4 flex flex-col gap-3">
                <AuthButton />
                {!isSignedIn && (
                  <Link href="/signup?redirect_url=/feed" onClick={() => setIsMenuOpen(false)}>
                    <button className="w-full rounded-lg bg-orange-600 py-3 font-medium text-white shadow-md active:scale-95">
                      Sign Up
                    </button>
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
