import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Twitter, Instagram, Linkedin, Youtube } from "lucide-react";

export default function LandingFooter() {
  return (
    <footer id="footer" className="border-t border-neutral-800 bg-neutral-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link href="/" className="relative mb-6 block h-12 w-48">
              <Image src="/logoWhite.png" alt="Logo" fill className="object-contain object-left" />
            </Link>
            <p className="mb-6 max-w-sm text-neutral-400">
              A digital ecosystem dedicated to identifying, preserving, and celebrating the rich
              cultural heritage of Bharat for future generations.
            </p>
            {/* Social Icons (Commented out for now)
            <div className="flex space-x-4">
              <div className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-neutral-800 text-neutral-400 transition-colors hover:bg-orange-600 hover:text-white">
                 <Twitter size={18} />
              </div>
              <div className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-neutral-800 text-neutral-400 transition-colors hover:bg-orange-600 hover:text-white">
                 <Instagram size={18} />
              </div>
              <div className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-neutral-800 text-neutral-400 transition-colors hover:bg-orange-600 hover:text-white">
                 <Linkedin size={18} />
              </div>
              <div className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-neutral-800 text-neutral-400 transition-colors hover:bg-orange-600 hover:text-white">
                 <Youtube size={18} />
              </div>
            </div>
            */}
          </div>

          <div className="grid grid-cols-2 gap-8 lg:col-span-3">
            <div>
              <h4 className="mb-6 font-semibold tracking-wider text-white">Platform</h4>
              <ul className="space-y-4 text-sm text-neutral-400">
                <li>
                  <Link href="/community" className="hover:text-orange-500">
                    Communities
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="hover:text-orange-500">
                    Events
                  </Link>
                </li>
                <li>
                  <Link href="/resources" className="hover:text-orange-500">
                    Digital Library
                  </Link>
                </li>
                <li>
                  <Link href="/forums" className="hover:text-orange-500">
                    Forums
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="mb-6 font-semibold tracking-wider text-white">Support</h4>
              <ul className="space-y-4 text-sm text-neutral-400">
                <li>
                  <Link href="/help" className="hover:text-orange-500">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/guidelines" className="hover:text-orange-500">
                    Community Guidelines
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-orange-500">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-neutral-800 pt-8 text-center sm:flex sm:justify-between">
          <p className="text-sm text-neutral-500">
            © 2025 Vande Bharat Venture. All rights reserved.
          </p>
          <div className="mt-4 flex justify-center space-x-6 text-sm text-neutral-500 sm:mt-0">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
