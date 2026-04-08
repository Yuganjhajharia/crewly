"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function IntroAnimationSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Background smoothly transitions from sleek dark to the main light background of the app
  // Finishing earlier (0.8) ensure the Hero section is ready when the text passes through
  const backgroundColor = useTransform(scrollYProgress, [0.4, 0.8], ["#050505", "#F5F5F5"]);
  
  // High-end cinematic zoom effect where the camera flies "through" the typography
  // Increased scale to 120 ensures the user literally passes "inside" the letters
  const textScale = useTransform(scrollYProgress, [0, 0.85], [1, 120]);
  
  // The typography stays visible longer then fades fast to create a "flash" reveal effect
  const textOpacity = useTransform(scrollYProgress, [0.4, 0.8], [1, 0]);
  
  // Adds depth-of-field by blurring as it approaches the "lens"
  const blurValue = useTransform(scrollYProgress, [0.5, 0.8], ["blur(0px)", "blur(20px)"]);

  // An elegant glowing orb that expands to wash the screen in warm light
  // Capped scale at 18 and faded out by 0.8 to prevent the "yellow patch" issue
  const orbScale = useTransform(scrollYProgress, [0.2, 0.8], [1, 18]);
  const orbOpacity = useTransform(scrollYProgress, [0.1, 0.4, 0.8], [0, 0.5, 0]);

  // Fades out the scroll prompts quickly
  const skipOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);

  // Handle pointer events so the section doesn't block the Hero after animation
  const pointerEvents = useTransform(scrollYProgress, [0.8, 0.85], ["auto" as const, "none" as const]);

  return (
    <div ref={containerRef} className="relative h-[220vh]">
      <motion.div 
        style={{ backgroundColor, pointerEvents }}
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col items-center justify-center will-change-transform z-40"
      >
        {/* Dynamic Light Background Effects */}
        <motion.div 
          style={{ scale: orbScale, opacity: orbOpacity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[30vh] h-[30vh] bg-[#F2E7A1]/20 blur-[100px] rounded-full pointer-events-none mix-blend-screen" 
        />
        
        {/* Premium Noise Overlay for Texture */}
        <div 
          className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay z-0" 
          style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} 
        />

        {/* Main Cinematic Typography */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <motion.div 
            style={{ 
              scale: textScale, 
              opacity: textOpacity,
              filter: blurValue
            }}
            className="flex items-center justify-center origin-center transform-gpu"
          >
            <h1 className="text-[20vw] md:text-[18vw] font-[900] leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-[#F2E7A1] to-[#8C7D36] drop-shadow-[0_0_60px_rgba(242,231,161,0.15)] select-none uppercase">
              CREWLY
            </h1>
          </motion.div>
        </div>

        {/* Subtitles & Modern Scroll Indicators */}
        <motion.div 
          style={{ opacity: skipOpacity, y: useTransform(scrollYProgress, [0, 0.1], [0, 20]) }}
          className="absolute flex flex-col items-center gap-6 bottom-16 left-1/2 -translate-x-1/2 z-20"
        >
          <p className="text-xs md:text-sm font-bold tracking-[0.5em] text-[#F2E7A1]/60 uppercase text-center w-[100vw] px-4">
            The Premium B2B Marketplace
          </p>
          
          <div className="flex flex-col items-center gap-2">
            <span className="text-[10px] font-bold tracking-[0.2em] text-[#F2E7A1]/40 uppercase mb-2">Scroll To Explore</span>
            <div className="w-[1px] h-16 bg-white/10 relative overflow-hidden flex flex-col items-center">
              <motion.div 
                animate={{ y: [-40, 80] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="absolute top-0 w-[2px] h-10 bg-gradient-to-b from-transparent via-[#F2E7A1] to-transparent shadow-[0_0_10px_rgba(242,231,161,0.6)]"
              />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
