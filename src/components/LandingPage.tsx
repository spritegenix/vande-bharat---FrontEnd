"use client";
import React from "react";
import LandingHeader from "./LandingHeader";
import {
  Users,
  Calendar,
  BookOpen,
  Filter,
  Heart,
  MessageCircle,
  Share2,
  Landmark,
  Scroll,
  Microscope,
  History,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import LandingFooter from "./layout/footer/LandingFooter";
import { motion } from "framer-motion";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

export default function LandingPage() {
  return (
    <main className="text-base-content min-h-screen bg-neutral-50 font-sans selection:bg-orange-100 selection:text-orange-900">
      <LandingHeader />
      <div id="main-content">
        {/* HERO SECTION */}
        <section
          id="hero-section"
          className="relative flex h-[85vh] min-h-[600px] items-center overflow-hidden"
        >
          {/* Background Image with optimized loading */}
          <div className="absolute inset-0 z-0">
            <Image
              src="/images/hero-bg.jpeg"
              alt="Indian Heritage"
              fill
              className="object-cover object-center"
              priority
              quality={90}
            />
            {/* Gradient Overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-neutral-900/90 via-transparent to-transparent" />
          </div>

          <div className="relative z-10 mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={staggerContainer}
              className="max-w-4xl"
            >
              <motion.div variants={fadeInUp} className="mb-4 flex items-center space-x-2">
                <span className="flex items-center rounded-full border border-orange-500/30 bg-orange-500/20 px-3 py-1 text-sm font-semibold text-orange-300 backdrop-blur-sm">
                  <Sparkles size={14} className="mr-2" />
                  Preserving Our Legacy
                </span>
              </motion.div>

              <motion.h1
                variants={fadeInUp}
                className="mb-6 text-5xl font-extrabold leading-tight text-white md:text-7xl lg:text-8xl"
              >
                Celebrating <br />
                <span className="bg-gradient-to-r from-orange-400 to-yellow-300 bg-clip-text text-transparent">
                  Bharat's Heritage
                </span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="mb-10 max-w-2xl text-xl text-neutral-200 md:text-2xl"
              >
                Join a vibrant ecosystem of researchers, temple authorities, and historians united
                in evolving India's spiritual and cultural wisdom for the modern world.
              </motion.p>

              <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-4">
                <Link href="/community">
                  <button className="group flex items-center rounded-md bg-orange-600 px-8 py-4 text-lg font-semibold text-white shadow-lg shadow-orange-600/30 transition-all hover:-translate-y-1 hover:bg-orange-700 hover:shadow-xl">
                    Join Community
                    <ArrowRight
                      className="ml-2 transition-transform group-hover:translate-x-1"
                      size={20}
                    />
                  </button>
                </Link>
                <Link href="/feed">
                  <button className="flex items-center rounded-md border border-white/30 bg-white/10 px-8 py-4 text-lg font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-1 hover:bg-white/20">
                    Explore Platform
                  </button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* MODERN FEATURES SECTION (Bento Grid) */}
        <section id="features-section" className="relative z-20 py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={staggerContainer}
              className="grid grid-cols-1 gap-6 md:grid-cols-3 md:grid-rows-2"
            >
              {/* Feature 1: Large Card */}
              <motion.div
                variants={fadeInUp}
                className="group relative col-span-1 overflow-hidden rounded-3xl border border-neutral-200 bg-white p-8 shadow-xl transition-all hover:shadow-2xl dark:border-neutral-800 dark:bg-neutral-900 md:col-span-2 md:row-span-2"
              >
                <div className="absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-orange-50 to-transparent opacity-50 dark:from-orange-900/10" />
                <div className="relative z-10">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-orange-600 shadow-sm dark:bg-orange-900/30">
                    <Users size={32} />
                  </div>
                  <h3 className="mb-4 text-3xl font-bold text-neutral-900 dark:text-white">
                    Vibrant Community Forums
                  </h3>
                  <p className="mb-8 max-w-md text-lg text-neutral-600 dark:text-neutral-400">
                    Connect with thousands of historians, researchers, and enthusiasts. Engage in
                    deep discussions, share findings, and collaborate on projects that matter.
                  </p>

                  {/* Pseudo-UI Element for "Human" feel - Mock Chat Interface */}
                  <div className="mt-8 flex flex-col gap-3 rounded-xl border border-neutral-100 bg-neutral-50 p-4 shadow-sm dark:border-neutral-800 dark:bg-neutral-800/50">
                    <div className="flex items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-600">
                        PS
                      </div>
                      <div className="rounded-2xl rounded-tl-none bg-white p-3 text-sm text-neutral-600 shadow-sm dark:bg-neutral-800 dark:text-neutral-300">
                        <p className="font-semibold text-neutral-900 dark:text-neutral-200">
                          Priya Sharma
                        </p>
                        Has anyone found manuscripts related to the 12th century temple
                        architecture?
                      </div>
                    </div>
                    <div className="flex flex-row-reverse items-start gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">
                        RK
                      </div>
                      <div className="rounded-2xl rounded-tr-none bg-orange-50 p-3 text-sm text-neutral-800 dark:bg-orange-900/20 dark:text-neutral-300">
                        <p className="font-semibold text-orange-800 dark:text-orange-400">
                          Rahul K.
                        </p>
                        Yes! I just uploaded a translated version in the Resources section. Check it
                        out!
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Feature 2: Compact Card */}
              <motion.div
                variants={fadeInUp}
                className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-8 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                  <Calendar size={24} />
                </div>
                <h3 className="mb-2 text-xl font-bold text-neutral-900 dark:text-white">
                  Cultural Events
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Discover festivals and spiritual gatherings near you.
                </p>
                <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-blue-500/10 blur-2xl transition-all group-hover:bg-blue-500/20" />
              </motion.div>

              {/* Feature 3: Compact Card */}
              <motion.div
                variants={fadeInUp}
                className="group relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-8 shadow-lg transition-all hover:-translate-y-1 hover:shadow-xl dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-green-600 dark:bg-green-900/30">
                  <BookOpen size={24} />
                </div>
                <h3 className="mb-2 text-xl font-bold text-neutral-900 dark:text-white">
                  Knowledge Base
                </h3>
                <p className="text-neutral-600 dark:text-neutral-400">
                  Access digital archives of ancient manuscripts.
                </p>
                <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-green-500/10 blur-2xl transition-all group-hover:bg-green-500/20" />
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* MODERN STAKEHOLDERS SECTION */}
        <section id="stakeholder-section" className="bg-orange-50 py-24 dark:bg-neutral-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-20 text-center">
              <span className="mb-4 inline-block rounded-full bg-orange-100 px-4 py-1.5 text-sm font-semibold text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                Our Ecosystem
              </span>
              <h2 className="text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white md:text-5xl">
                Who Makes This Possible?
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Microscope,
                  title: "Researchers",
                  desc: "Uncovering lost narratives",
                  bg: "bg-purple-50",
                  text: "text-purple-600",
                },
                {
                  icon: Landmark,
                  title: "Institutions",
                  desc: "Guardians of heritage",
                  bg: "bg-amber-50",
                  text: "text-amber-600",
                },
                {
                  icon: History,
                  title: "Historians",
                  desc: "Keepers of the past",
                  bg: "bg-rose-50",
                  text: "text-rose-600",
                },
                {
                  icon: Users,
                  title: "Societies",
                  desc: "Binding communities",
                  bg: "bg-teal-50",
                  text: "text-teal-600",
                },
              ].map((item, idx) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  key={idx}
                  className="group relative flex flex-col items-center overflow-hidden rounded-2xl bg-white/50 p-6 text-center backdrop-blur-sm transition-all hover:bg-white hover:shadow-lg dark:bg-neutral-800/50 dark:hover:bg-neutral-800"
                >
                  <div
                    className={`mb-4 flex h-20 w-20 items-center justify-center rounded-full ${item.bg} ${item.text} transition-transform group-hover:scale-110`}
                  >
                    <item.icon size={36} strokeWidth={1.5} />
                  </div>
                  <h3 className="mb-1 text-lg font-bold text-neutral-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION (Replacement) */}
        <section className="bg-neutral-50 py-24 dark:bg-neutral-900/50">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-16 text-center">
              <span className="text-sm font-semibold uppercase tracking-wider text-orange-600">
                Your Journey
              </span>
              <h2 className="mt-2 text-3xl font-bold text-neutral-900 dark:text-white md:text-4xl">
                How to Contribute?
              </h2>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {[
                {
                  step: "01",
                  title: "Discover",
                  desc: "Explore our vast library of manuscripts, events, and discussions.",
                  color: "bg-blue-100 text-blue-600",
                },
                {
                  step: "02",
                  title: "Connect",
                  desc: "Join community forums and network with like-minded researchers.",
                  color: "bg-orange-100 text-orange-600",
                },
                {
                  step: "03",
                  title: "Preserve",
                  desc: "Digitize and upload local heritage data to our secure archives.",
                  color: "bg-green-100 text-green-600",
                },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: idx * 0.2 }}
                  viewport={{ once: true }}
                  className="group relative flex flex-col items-center text-center"
                >
                  <div
                    className={`mb-6 flex h-20 w-20 items-center justify-center rounded-2xl ${item.color} shadow-sm transition-transform group-hover:scale-110`}
                  >
                    <span className="text-2xl font-bold">{item.step}</span>
                  </div>
                  <h3 className="mb-3 text-xl font-bold text-neutral-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="max-w-xs leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {item.desc}
                  </p>

                  {/* Connector Line (visible on desktop) */}
                  {idx !== 2 && (
                    <div className="absolute left-2/3 top-10 hidden h-0.5 w-full bg-gradient-to-r from-neutral-200 to-transparent dark:from-neutral-700 md:block" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="relative overflow-hidden bg-neutral-900 py-32">
          {/* Decorative background elements */}
          <div className="absolute left-0 top-0 h-full w-full opacity-20">
            <div className="absolute right-0 top-0 h-[500px] w-[500px] -translate-y-1/2 translate-x-1/2 rounded-full bg-orange-500 blur-[100px]" />
            <div className="absolute bottom-0 left-0 h-[300px] w-[300px] -translate-x-1/2 translate-y-1/2 rounded-full bg-blue-500 blur-[80px]" />
          </div>

          <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h2 className="mb-6 text-4xl font-extrabold text-white md:text-6xl">
                Ready to be part of the <br />
                <span className="text-orange-500">Renaissance?</span>
              </h2>
              <p className="mb-10 text-xl text-neutral-400">
                Join thousands of members dedicated to preserving and celebrating Bharat's rich
                cultural tapestry.
              </p>
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link href="/login" className="w-full sm:w-auto">
                  <button className="w-full rounded-md bg-orange-600 px-10 py-4 text-lg font-bold text-white shadow-lg shadow-orange-600/40 transition-all hover:-translate-y-1 hover:bg-orange-700 sm:w-auto">
                    Get Started Now
                  </button>
                </Link>
                <Link href="/about" className="w-full sm:w-auto">
                  <button className="w-full rounded-md border border-neutral-700 bg-transparent px-10 py-4 text-lg font-bold text-white transition-all hover:bg-neutral-800 sm:w-auto">
                    Learn More
                  </button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
      <LandingFooter />
    </main>
  );
}
