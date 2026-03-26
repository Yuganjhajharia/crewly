"use client";

import { useRef, useState, ReactNode } from "react";
import { motion } from "framer-motion";

export default function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    
    const { clientX, clientY } = e;
    // Measure from the static wrapper to prevent jitter/recursion
    const { height, width, left, top } = ref.current.getBoundingClientRect();
    
    // Scale down the movement slightly to prevent the element from jumping out of cursor range
    const middleX = (clientX - (left + width / 2)) * 0.2;
    const middleY = (clientY - (top + height / 2)) * 0.2;
    setPosition({ x: middleX, y: middleY });
  };

  const reset = () => {
    setPosition({ x: 0, y: 0 });
  };

  const { x, y } = position;

  return (
    <div
      style={{ position: "relative", display: "inline-flex" }}
      ref={ref}
      onMouseMove={handleMouse}
      onMouseLeave={reset}
      className="magnetic-wrapper"
    >
      <motion.div
        animate={{ x, y }}
        transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      >
        {children}
      </motion.div>
    </div>
  );
}