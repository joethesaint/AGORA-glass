'use client';

import { motion, AnimatePresence } from 'framer-motion';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // We've moved onboarding logic to App.tsx for better persistence and reliability.
  // This component now acts as a simple wrapper to provide layout consistency.
  return (
    <div className="relative min-h-screen bg-[#0B0E14]">
      <motion.div
        key="dashboard"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative w-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
