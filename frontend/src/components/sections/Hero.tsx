"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, Users, Zap } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Magnetic from "@/components/ui/Magnetic";

export function HeroSection() {
  const [activeTab, setActiveTab] = useState<'hire' | 'bench'>('hire');

  // Automatically toggle the tabs like a slideshow
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveTab((prev) => (prev === 'hire' ? 'bench' : 'hire'));
    }, 4500); // Toggles every 4.5 seconds
    
    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative overflow-hidden bg-bg-app">
      {/* Premium animated background mesh */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">    
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] rounded-full bg-brand/10 blur-[100px] animate-[pulse_6s_ease-in-out_infinite]" />
        <div className="absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-secondary/10 blur-[100px] animate-[pulse_8s_ease-in-out_infinite_reverse]" />                                                                                   
        <div className="absolute -bottom-[20%] left-[20%] w-[40%] h-[40%] rounded-full bg-brand/5 blur-[100px] animate-[pulse_7s_ease-in-out_infinite]" />            
        
        {/* Floating 3D/Glass Elements - Hidden on mobile to save performance */}
        <motion.div 
          animate={{ y: [0, -30, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="hidden md:flex absolute top-[15%] left-[10%] w-24 h-24 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30 shadow-xl items-center justify-center -rotate-12 will-change-transform"
        >
          <Search size={32} className="text-amber-600/80" />
        </motion.div>
        
        <motion.div 
          animate={{ y: [0, 20, 0], rotate: [0, -15, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="hidden md:flex absolute top-[30%] right-[15%] w-32 h-32 bg-white/10 backdrop-blur-md rounded-full border border-white/20 shadow-2xl items-center justify-center rotate-12 will-change-transform"
        >
          <Users size={40} className="text-amber-600/70" />
        </motion.div>

        <motion.div 
          animate={{ y: [0, -40, 0], rotate: [0, 25, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="hidden md:flex absolute bottom-[20%] left-[15%] w-20 h-20 bg-amber-500/10 backdrop-blur-lg rounded-xl border border-amber-500/30 shadow-lg items-center justify-center rotate-[30deg] will-change-transform"
        >
          <Zap size={28} className="text-amber-600/80" />
        </motion.div>
      </div>

      <div className="relative max-w-[1280px] mx-auto px-4 md:px-6 lg:px-8 py-24 md:py-32 lg:py-40">
        <div className="text-center max-w-4xl mx-auto">
          {/* Tag */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white text-neutral-800 text-sm font-semibold tracking-wide uppercase border border-neutral-200 backdrop-blur-md mb-8 shadow-sm">                                        
              <Zap size={14} className="text-amber-500" />
              B2B Resource Marketplace
            </span>
          </motion.div>

          {/* Headline with Gradient Text */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }} 
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-text-primary leading-[1.05] tracking-tight mb-8"                                                   >
            Find Your Crew, <span className="bg-gradient-to-r from-amber-500 via-amber-200 to-amber-500 bg-[length:200%_auto] animate-text-gradient bg-clip-text text-transparent underline decoration-amber-200/50 underline-offset-8 decoration-4">Instantly</span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }} 
            className="text-lg md:text-xl lg:text-2xl text-text-primary/90 leading-relaxed max-w-3xl mx-auto mb-12 font-semibold"                                            >
            The real-time B2B Resource Marketplace. Connect with skilled        
            contractors, see live availability, book instantly — all with       
            transparent day-rate pricing.
          </motion.p>

          {/* CTAs with Premium Hover */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }} 
            className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6"                                                                              >
            <Magnetic>
              <Link href="/browse">
                <Button size="lg" className="h-14 px-8 gap-2 text-base font-semibold shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:shadow-[0_8px_30px_rgba(37,99,235,0.2)] transition-all duration-300">                                                              
                  <Search size={20} />
                  Browse Resources
                  <ArrowRight size={18} className="ml-1 opacity-70 group-hover:translate-x-1 transition-transform" />                                                           
                </Button>
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/signup">
                <Button variant="secondary" size="lg" className="h-14 px-8 gap-2 text-base font-semibold bg-white/50 backdrop-blur-sm border-border hover:bg-bg-section transition-all duration-300">                                                             
                  <Users size={20} className="text-text-secondary" />
                  List Your Contractors
                </Button>
              </Link>
            </Magnetic>
          </motion.div>

          {/* Trust Indicators */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="mt-16 mb-24 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm font-medium text-text-secondary"                                          >
            {[
              "Real-time availability",
              "Transparent pricing",
              "Instant booking",
              "No hidden fees"
            ].map((text, i) => (
              <div key={i} className="flex items-center gap-2.5">
                <div className="relative flex items-center justify-center w-4 h-4">                                                                                               
                  <div className="absolute w-full h-full bg-green-500/20 rounded-full animate-ping" />                                                                            
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                </div>
                <span>{text}</span>
              </div>
            ))}
          </motion.div>

          {/* Interactive Browser Mockup Container */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-5xl mx-auto group"
          >
            <div className="relative pt-3 px-3 pb-0 bg-white/40 border border-white/60 rounded-2xl shadow-2xl backdrop-blur-md overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent" />
              
              {/* Browser Dots */}
              <div className="flex items-center gap-2 mb-3 px-2 pt-1">
                <div className="flex gap-1.5 flex-1">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <div className="flex-1 flex justify-center">
                  <div className="h-5 w-48 bg-white/50 rounded-md border border-black/5" />
                </div>
                <div className="flex-1" />
              </div>

              {/* Mockup Canvas */}
              <div className="rounded-xl border border-neutral-200 bg-neutral-50 aspect-[16/9] relative overflow-hidden flex flex-col shadow-inner ring-1 ring-black/5">
                <div className="h-12 border-b border-neutral-200 bg-white flex items-center px-4 justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 rounded-full bg-amber-500" />
                    <div className="text-sm font-bold text-neutral-900 hidden sm:block">Crewly Workspace</div>
                  </div>
                  <div className="flex gap-3">
                    <div className="h-6 mx-2 border-r border-neutral-200" />
                    <div className="h-6 w-6 rounded-full bg-neutral-100 flex items-center justify-center text-xs">🔔</div>
                    <div className="h-6 w-6 rounded-full bg-neutral-900 text-white flex items-center justify-center text-[10px] font-bold">JD</div>
                  </div>
                </div>
                <div className="flex flex-1 overflow-hidden relative">
                  
                  {/* Mock Sidebar */}
                  <div className="w-48 border-r border-neutral-200 bg-white p-4 hidden md:flex flex-col gap-3">
                    <div className="text-xs font-semibold text-neutral-400 mb-2">MENU</div>
                    <div className={"h-8 rounded-md text-xs font-semibold flex items-center px-3 transition-colors duration-500 " + (activeTab === 'hire' ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-500')}>⚡ Find Talent</div>
                    <div className={"h-8 rounded-md text-xs font-semibold flex items-center px-3 transition-colors duration-500 " + (activeTab === 'bench' ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-500')}>💼 My Bench</div>
                    <div className="h-8 rounded-md text-neutral-500 text-xs font-semibold flex items-center px-3">💸 Earnings</div>
                  </div>

                  {/* Mock Content Container */}
                  <div className="flex-1 bg-neutral-50/50 p-4 sm:p-6 overflow-hidden flex flex-col gap-6 relative">
                    <AnimatePresence mode="wait">
                      {activeTab === 'hire' ? (
                        <motion.div 
                          key="hire"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="h-full flex flex-col gap-6"
                        >
                          <div className="flex justify-between items-center">
                            <div className="space-y-1 text-left">
                              <h3 className="text-lg font-bold text-neutral-900">Available Contractors</h3>
                              <p className="text-xs text-neutral-500">Top-tier talent ready to deploy.</p>
                            </div>
                            <div className="hidden sm:flex h-9 px-4 bg-neutral-900 text-white font-semibold rounded-lg text-xs items-center shadow-sm">
                              + Post Requirement
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                            {[
                              { role: "Senior Frontend Eng.", rate: "/hr", skills: ["React", "Next.js"], available: "Available Now" },
                              { role: "Product Designer", rate: "/hr", skills: ["Figma", "UI/UX"], available: "Available Now" },
                              { role: "Backend Developer", rate: "/hr", skills: ["Node", "Postgres"], available: "Available Now" },
                            ].map((mock, i) => (
                              <div key={i} className="bg-white border border-neutral-200 rounded-xl p-4 space-y-4 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex gap-3 items-center">
                                  <div className="w-10 h-10 bg-neutral-50 border border-neutral-200 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-neutral-600 text-sm shadow-sm">
                                    {mock.role.charAt(0)}
                                  </div>
                                  <div className="space-y-1 flex-1 min-w-0">
                                    <div className="text-sm font-bold text-neutral-900 truncate">{mock.role}</div>
                                    <div className="text-xs text-neutral-500">{mock.rate}</div>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <div className="px-2 py-1 bg-neutral-50 text-neutral-600 text-[10px] rounded-md font-medium border border-neutral-200">{mock.skills[0]}</div>
                                  <div className="px-2 py-1 bg-neutral-50 text-neutral-600 text-[10px] rounded-md font-medium border border-neutral-200">{mock.skills[1]}</div>
                                </div>
                                <div className="pt-2 border-t border-neutral-100 flex justify-between items-center mt-auto">
                                  <div className="text-[10px] font-bold text-emerald-600 flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_4px_rgba(16,185,129,0.5)]" />
                                    {mock.available}
                                  </div>
                                  <div className="h-6 px-3 bg-neutral-900 text-white rounded text-[10px] font-semibold flex items-center cursor-pointer hover:bg-neutral-800">
                                    Book
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key="bench"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                          className="h-full flex flex-col gap-6"
                        >
                          <div className="flex justify-between items-center">
                            <div className="space-y-1 text-left">
                              <h3 className="text-lg font-bold text-neutral-900">Manage Your Bench</h3>
                              <p className="text-xs text-neutral-500">Your active and idle engineering talent.</p>
                            </div>
                            <div className="hidden sm:flex h-9 px-4 bg-amber-500 text-white font-semibold rounded-lg text-xs items-center shadow-sm">
                              + Add Resource
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-2">
                             <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm flex flex-col gap-1 text-left">
                                <span className="text-xs font-semibold text-neutral-500">Bench Utilization</span>
                                <span className="text-2xl font-bold text-neutral-900">82% <span className="text-sm font-normal text-emerald-500">+5%</span></span>
                             </div>
                             <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm flex flex-col gap-1 text-left">
                                <span className="text-xs font-semibold text-neutral-500">Monthly Revenue</span>
                                <span className="text-2xl font-bold text-neutral-900">,200</span>
                             </div>
                          </div>
                          
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                            {[
                              { role: "Senior iOS Dev", rate: "/hr", status: "On Project", end: "Ends in 2 mos" },
                              { role: "UX Researcher", rate: "/hr", status: "Available Now", end: "Idle for 2 days" },
                            ].map((mock, i) => (
                              <div key={i} className="bg-white border border-neutral-200 rounded-xl p-4 space-y-4 shadow-sm hover:shadow-md transition-shadow flex flex-col">
                                <div className="flex justify-between items-start">
                                  <div className="space-y-1 flex-1 min-w-0">
                                    <div className="text-sm font-bold text-neutral-900 truncate">{mock.role}</div>
                                    <div className="text-xs text-neutral-500">{mock.rate}</div>
                                  </div>
                                  <div className="text-xs px-2 py-1 rounded bg-neutral-100 text-neutral-700 font-medium border border-neutral-200">
                                    Edit
                                  </div>
                                </div>
                                <div className="pt-2 border-t border-neutral-100 flex justify-between items-center mt-auto">
                                  <div className={"text-[10px] font-bold flex items-center gap-1.5 " + (mock.status === 'Available Now' ? 'text-emerald-600' : 'text-amber-600')}>
                                    <div className={"w-2 h-2 rounded-full " + (mock.status === 'Available Now' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500')} />
                                    {mock.status}
                                  </div>
                                  <div className="text-[10px] text-neutral-500 font-medium">
                                    {mock.end}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-neutral-50/50 to-transparent pointer-events-none z-10" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
