"use client";

import { motion } from "framer-motion";

export function AIAvatar({ speaking }: { speaking: boolean }) {
  return (
    <div className="relative">
      {speaking && (
        <>
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-purple-500/30"
          />
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
            className="absolute inset-0 rounded-full bg-cyan-500/20"
          />
        </>
      )}
      <motion.div
        animate={{ scale: speaking ? [1, 1.05, 1] : 1 }}
        transition={{ duration: 1, repeat: speaking ? Infinity : 0 }}
        className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 via-purple-500 to-violet-600 text-xl font-bold text-white shadow-lg shadow-purple-500/30"
      >
        AI
        {speaking && (
          <span className="absolute -bottom-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-medium">
            Speaking
          </span>
        )}
      </motion.div>
    </div>
  );
}
