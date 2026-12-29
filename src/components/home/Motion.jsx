"use client";

import { MotionConfig, motion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1];
// নিচে নামলে একবারই — বারবার নড়ে না
const VIEWPORT = { once: true, amount: 0.2 };
// card এর লম্বা তালিকা (ফোনে ৬টা card) — প্রথম অংশ পর্দায় ঢুকলেই শুরু, নইলে প্রথম card খালি দেখায়
const LIST_VIEWPORT = { once: true, amount: "some", margin: "0px 0px -60px 0px" };

// পুরো home — ফোনে "কম animation" চালু থাকলে নড়াচড়া বন্ধ, শুধু ফুটে ওঠা
export const HomeMotion = ({ children }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;

// একটা অংশ — নিচ থেকে একটু উঠে ফুটে ওঠে
export const Reveal = ({ as = "div", delay = 0, y = 28, className, children, ...props }) => {
  const Tag = motion[as];
  return (
    <Tag initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={VIEWPORT} transition={{ duration: 0.6, ease: EASE, delay }} className={className} {...props}>
      {children}
    </Tag>
  );
};

// card এর সারি — একটার পর একটা
const groupVariants = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

export const Stagger = ({ as = "ul", className, children, ...props }) => {
  const Tag = motion[as];
  return (
    <Tag variants={groupVariants} initial="hidden" whileInView="show" viewport={LIST_VIEWPORT} className={className} {...props}>
      {children}
    </Tag>
  );
};

export const StaggerItem = ({ as = "li", className, children, ...props }) => {
  const Tag = motion[as];
  return (
    <Tag variants={itemVariants} className={className} {...props}>
      {children}
    </Tag>
  );
};

// hero — পাতা খুললেই একটার পর একটা
const heroVariants = { hidden: {}, show: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } } };
export const HeroGroup = ({ className, children }) => (
  <motion.div variants={heroVariants} initial="hidden" animate="show" className={className}>
    {children}
  </motion.div>
);
export const HeroItem = ({ className, children }) => (
  <motion.div variants={itemVariants} className={className}>
    {children}
  </motion.div>
);

// dashboard এর নমুনা — ধীরে ভাসে
export const Float = ({ className, children }) => (
  <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className={className}>
    {children}
  </motion.div>
);
