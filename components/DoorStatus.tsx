import { motion } from 'framer-motion'
import { ShieldAlert, ShieldCheck } from 'lucide-react'
import React from 'react'
interface DoorStatusProps {
  status: 'open' | 'closed'
  lastUpdated: string
}
export function DoorStatus({ status, lastUpdated }: DoorStatusProps) {
  const isSecure = status === 'closed'
  const dateObj = new Date(lastUpdated)
  const timeStr = dateObj.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  return (
    <div className="relative overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-5 sm:p-8 flex flex-col items-center justify-center text-center">
      {/* Background glow effect */}
      <div
        className={`absolute inset-0 opacity-10 blur-3xl transition-colors duration-1000 ${isSecure ? 'bg-green-500' : 'bg-red-500'}`}
      />

      {/* Live indicator */}
      <div className="absolute top-4 right-4 flex items-center space-x-2 bg-slate-950/50 px-3 py-1.5 rounded-full border border-slate-800/50">
        <motion.div
          animate={{
            opacity: [0.4, 1, 0.4],
          }}
          transition={{
            repeat: Infinity,
            duration: 2,
            ease: 'easeInOut',
          }}
          className={`w-2 h-2 rounded-full ${isSecure ? 'bg-green-500' : 'bg-red-500'}`}
        />
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          Live
        </span>
      </div>

      {/* Main Icon */}
      <motion.div
        initial={{
          scale: 0.9,
          opacity: 0,
        }}
        animate={{
          scale: 1,
          opacity: 1,
        }}
        key={status}
        className={`relative p-6 rounded-full mb-4 sm:mb-6 ${isSecure ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}
      >
        {isSecure ? (
          <ShieldCheck
            className="w-12 h-12 sm:w-16 sm:h-16"
            strokeWidth={1.5}
          />
        ) : (
          <ShieldAlert
            className="w-12 h-12 sm:w-16 sm:h-16"
            strokeWidth={1.5}
          />
        )}

        {/* Pulsing ring for alert state */}
        {!isSecure && (
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0, 0.5],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            className="absolute inset-0 rounded-full border-2 border-red-500"
          />
        )}
      </motion.div>

      {/* Status Text */}
      <h2
        className={`text-2xl sm:text-4xl font-bold tracking-tight mb-2 ${isSecure ? 'text-green-500' : 'text-red-500'}`}
      >
        {isSecure ? 'SECURE' : 'ALERT'}
      </h2>

      <p className="text-slate-300 text-base sm:text-lg mb-4 sm:mb-6">
        {isSecure ? 'Door is closed and locked.' : 'Door is currently open!'}
      </p>

      {/* Last Updated */}
      <div className="inline-flex items-center space-x-2 text-sm text-slate-500 bg-slate-950/50 px-4 py-2 rounded-lg border border-slate-800/50">
        <span>Last event:</span>
        <span className="font-mono text-slate-400">{timeStr}</span>
      </div>
    </div>
  )
}