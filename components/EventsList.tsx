import { motion } from 'framer-motion'
import React from 'react'
import { AlarmEvent } from '../data/mockEvents'
import { EventCard } from './EventCard'
interface EventsListProps {
  events: AlarmEvent[]
  onEventClick: (event: AlarmEvent) => void
}
export function EventsList({ events, onEventClick }: EventsListProps) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: 20,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      exit={{
        opacity: 0,
        x: -20,
      }}
      transition={{
        duration: 0.3,
      }}
      className="space-y-4 pb-4"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-slate-200">Event History</h3>
        <span className="text-xs font-medium text-slate-500 uppercase tracking-wider bg-slate-900 px-2 py-1 rounded border border-slate-800">
          {events.length} Total
        </span>
      </div>

      <div className="space-y-3 pb-8">
        {events.map((event, index) => (
          <EventCard
            key={event.id}
            event={event}
            onClick={onEventClick}
            index={index}
          />
        ))}

        {events.length === 0 && (
          <div className="text-center py-12 text-slate-500 bg-slate-900 rounded-xl border border-slate-800 border-dashed">
            No events recorded yet.
          </div>
        )}
      </div>
    </motion.div>
  )
}