import { motion } from 'framer-motion'
import { ChevronRight, DoorClosed, DoorOpen } from 'lucide-react'
import React from 'react'
import { AlarmEvent } from '../data/mockEvents'
interface EventCardProps {
  event: AlarmEvent
  onClick: (event: AlarmEvent) => void
  index?: number
}
export function EventCard({ event, onClick, index = 0 }: EventCardProps) {
  const isOpen = event.status === 'open'
  const date = new Date(event.timestamp)
  // Format date nicely
  const isToday = new Date().toDateString() === date.toDateString()
  const dateStr = isToday
    ? 'Today'
    : date.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
  const timeStr = date.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
  return (
    <motion.button
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
        delay: index * 0.05,
      }}
      onClick={() => onClick(event)}
      className="w-full flex items-center justify-between p-3 sm:p-4 bg-slate-900 border border-slate-800 rounded-xl hover:bg-slate-850 transition-colors group text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
      aria-label={`View details for door ${event.status} event at ${timeStr}`}
    >
      <div className="flex items-center space-x-3 sm:space-x-4">
        <div
          className={`p-2.5 sm:p-3 rounded-full ${isOpen ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}
        >
          {isOpen ? <DoorOpen size={20} /> : <DoorClosed size={20} />}
        </div>

        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-300">{dateStr}</span>
          <span className="text-xs font-mono text-slate-500">{timeStr}</span>
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <span
          className={`text-xs font-mono font-bold px-2 py-1 rounded ${isOpen ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}
        >
          {event.status.toUpperCase()}
        </span>
        <ChevronRight
          size={18}
          className="text-slate-600 group-hover:text-slate-400 transition-colors"
        />
      </div>
    </motion.button>
  )
}
