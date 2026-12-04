"use client";

import * as React from "react";
import { MotionConfig, motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface MotionSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function MotionSection({
  children,
  className,
  delay = 0,
}: MotionSectionProps) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.35, delay, ease: "easeOut" }}
        className={cn(className)}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
