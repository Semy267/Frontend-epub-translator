"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";

// Snappy Neo-Brutalist Spring Transitions
export const neoSpring = {
  type: "spring",
  stiffness: 420,
  damping: 28,
  mass: 0.8,
} as const;

export const neoSnappy = {
  type: "spring",
  stiffness: 500,
  damping: 32,
} as const;

interface NeoRevealProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  className?: string;
}

export function NeoReveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
  ...props
}: NeoRevealProps) {
  const getOffset = () => {
    switch (direction) {
      case "up":
        return { y: 28, x: 0 };
      case "down":
        return { y: -28, x: 0 };
      case "left":
        return { x: 28, y: 0 };
      case "right":
        return { x: -28, y: 0 };
      default:
        return { x: 0, y: 0 };
    }
  };

  const offset = getOffset();

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        ...neoSpring,
        delay,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

interface NeoStaggerProps extends HTMLMotionProps<"div"> {
  children: React.ReactNode;
  staggerDelay?: number;
  className?: string;
}

export function NeoStaggerContainer({
  children,
  staggerDelay = 0.08,
  className = "",
  ...props
}: NeoStaggerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function NeoStaggerItem({
  children,
  className = "",
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: neoSpring,
        },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function NeoCardMotion({
  children,
  className = "",
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      whileHover={{
        x: -3,
        y: -3,
        transition: { duration: 0.12, ease: "easeOut" },
      }}
      whileTap={{
        x: 2,
        y: 2,
        transition: { duration: 0.08 },
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}
