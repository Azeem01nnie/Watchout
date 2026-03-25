import { AnimatePresence, motion } from 'framer-motion'
import { Activity, LayoutDashboard, List } from 'lucide-react'
import React, { useState } from 'react'
import { Dashboard } from './components/Dashboard'
import { EventDetail } from './components/EventDetail'
import { EventsList } from './components/EventsList'
import { AlarmEvent, mockEvents } from './data/mockEvents'
type Tab = 'dashboard' | 'events'
export function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard')
  const [selectedEvent, setSelectedEvent] = useState<AlarmEvent | null>(null)
  const handleEventClick = (event: AlarmEvent) => {
    setSelectedEvent(event)
  }
  const closeEventDetail = () => {
    setSelectedEvent(null)
  }
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-blue-500/30">
      {/* App Header */}
      <header className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800">
        <div className="w-full px-4">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center space-x-3">
              <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-500">
                <Activity size={20} />
              </div>
              <h1 className="text-lg font-bold tracking-tight text-slate-100">
                Dorm Guard
              </h1>
            </div>

            {/* System Status Dot */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-medium text-slate-400 hidden sm:inline-block">
                System Active
              </span>
              <motion.div
                animate={{
                  opacity: [0.3, 1, 0.3],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: 'easeInOut',
                }}
                className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full px-4 py-6 pb-24 overflow-x-hidden">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' ? (
            <Dashboard
              key="dashboard"
              events={mockEvents}
              onEventClick={handleEventClick}
            />
          ) : (
            <EventsList
              key="events"
              events={mockEvents}
              onEventClick={handleEventClick}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 pb-safe">
        <div className="flex items-center justify-around h-16 px-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === 'dashboard' ? 'text-blue-500' : 'text-slate-500 hover:text-slate-400'}`}
          >
            <LayoutDashboard size={24} />
            <span className="text-[10px] font-medium">Dashboard</span>
          </button>
          <button
            onClick={() => setActiveTab('events')}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${activeTab === 'events' ? 'text-blue-500' : 'text-slate-500 hover:text-slate-400'}`}
          >
            <List size={24} />
            <span className="text-[10px] font-medium">Events</span>
          </button>
        </div>
      </nav>

      {/* Event Detail Modal Overlay */}
      {selectedEvent && (
        <EventDetail event={selectedEvent} onClose={closeEventDetail} />
      )}
    </div>
  )
}