import { motion } from 'framer-motion'
import React from 'react'
import { AlarmEvent } from '../data/mockEvents'
import { DoorStatus } from './DoorStatus'
import { EventCard } from './EventCard'
interface DashboardProps {
  events: AlarmEvent[]
  onEventClick: (event: AlarmEvent) => void
}
export function Dashboard({ events, onEventClick }: DashboardProps) {
  // The most recent event determines the current status
  const currentStatus = events.length > 0 ? events[0].status : 'closed'
  const lastUpdated =
    events.length > 0 ? events[0].timestamp : new Date().toISOString()
  // Get only the 5 most recent events for the dashboard
  const recentEvents = events.slice(0, 5)
  return (
    <motion.div
      initial={{
        opacity: 0,
        x: -20,
      }}
      animate={{
        opacity: 1,
        x: 0,
      }}
      exit={{
        opacity: 0,
        x: 20,
      }}
      transition={{
        duration: 0.3,
      }}
      className="space-y-6 sm:space-y-8 pb-4"
    >
      <section>
        <DoorStatus status={currentStatus} lastUpdated={lastUpdated} />
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-200">
            Latest Triggers
          </h3>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider bg-slate-900 px-2 py-1 rounded border border-slate-800">
            Last 5
          </span>
        </div>

        <div className="space-y-3">
          {recentEvents.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={onEventClick}
              index={index}
            />
          ))}

          {recentEvents.length === 0 && (
            <div className="text-center py-8 text-slate-500 bg-slate-900 rounded-xl border border-slate-800 border-dashed">
              No recent events found.
            </div>
          )}
        </div>
      </section>
    </motion.div>
  )
}