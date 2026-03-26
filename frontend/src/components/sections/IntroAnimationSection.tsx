"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export function IntroAnimationSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // Calculate the clip-path inset for the split reveal
  // Starts closed at 50% top and bottom, opens to 0%
  const clipPath = useTransform(scrollYProgress, [0, 1], ["inset(50% 0 50% 0)", "inset(0% 0 0% 0)"]);
  
  // Parallax effect for the text to give it depth
  const textParallax = useTransform(scrollYProgress, [0, 1], ["0%", "-5%"]);

  return (
    <div ref={containerRef} className="relative h-[250vh] bg-[#080808]">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center will-change-transform">
        
        {/* Layer 1: Base Layer (Dark Background, Gold/Light Text) */}
        <div className="absolute inset-0 flex items-center justify-center bg-[#080808]">
          <motion.div 
            style={{ y: textParallax }}
            className="text-center px-4"
          >
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-[14vw] md:text-[12vw] font-[900] leading-none tracking-tighter text-[#F2E7A1] select-none uppercase"
            >
              CREWLY
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 1 }}
              className="text-sm md:text-lg font-bold tracking-[0.4em] text-[#F2E7A1]/40 mt-6 uppercase"
            >
              The B2B Resource Marketplace
            </motion.p>
            
            {/* Scroll Indicator */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 1 }}
              className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
            >
              <span className="text-[10px] font-bold tracking-widest text-[#F2E7A1]/40 uppercase">Scroll to split</span>
              <div className="w-px h-12 bg-gradient-to-b from-[#F2E7A1]/20 to-transparent" />
            </motion.div>
          </motion.div>
        </div>

        {/* Layer 2: Expanding Center Split (Light Background, Black Text) */}
        <motion.div 
          style={{ 
            clipPath,
            WebkitClipPath: clipPath
          }}
          className="absolute inset-0 z-10 bg-[#F4EFE6] flex items-center justify-center will-change-[clip-path]"
        >
          <motion.div 
            style={{ y: textParallax }}
            className="text-center px-4"
          >
            <h1 className="text-[14vw] md:text-[12vw] font-[900] leading-none tracking-tighter text-[#111111] select-none uppercase">
              CREWLY
            </h1>
            <p className="text-sm md:text-lg font-bold tracking-[0.4em] text-[#111111]/60 mt-6 uppercase">
              The B2B Resource Marketplace
            </p>
          </motion.div>
        </motion.div>

        {/* Horizontal Split Line decorations */}
        <motion.div 
            style={{ 
                top: useTransform(scrollYProgress, [0, 1], ["50%", "0%"]),
                opacity: useTransform(scrollYProgress, [0, 0.05, 0.95, 1], [0, 1, 1, 0])
            }}
            className="absolute left-0 right-0 h-px bg-black/10 z-20"
        />
        <motion.div 
            style={{ 
                top: useTransform(scrollYProgress, [0, 1], ["50%", "100%"]),
                opacity: useTransform(scrollYProgress, [0, 0.05, 0.95, 1], [0, 1, 1, 0])
            }}
            className="absolute left-0 right-0 h-px bg-black/10 z-20"
        />

      </div>
    </div>
  );
}
