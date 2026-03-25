import { AnimatePresence, motion } from 'framer-motion'
import { Calendar, Clock, DoorClosed, DoorOpen, X } from 'lucide-react'
import React, { useEffect } from 'react'
import { AlarmEvent } from '../data/mockEvents'
interface EventDetailProps {
  event: AlarmEvent | null
  onClose: () => void
}
export function EventDetail({ event, onClose }: EventDetailProps) {
  // Handle escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])
  if (!event) return null
  const isOpen = event.status === 'open'
  const dateObj = new Date(event.timestamp)
  const dateStr = dateObj.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const timeStr = dateObj.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    fractionalSecondDigits: 3,
    hour12: false,
  })
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{
            opacity: 0,
          }}
          animate={{
            opacity: 1,
          }}
          exit={{
            opacity: 0,
          }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
          aria-hidden="true"
        />

        {/* Modal Content */}
        <motion.div
          initial={{
            opacity: 0,
            y: '100%',
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: '100%',
          }}
          transition={{
            type: 'spring',
            damping: 25,
            stiffness: 300,
          }}
          className="relative w-full sm:max-w-lg bg-slate-900 border border-slate-800 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[90vh]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/50">
            <h2
              id="modal-title"
              className="text-lg font-semibold text-slate-200"
            >
              Event Details
            </h2>
            <button
              onClick={onClose}
              className="p-2 rounded-full text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              aria-label="Close modal"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto flex-1 p-4 sm:p-6 space-y-6">
            {/* Image Container */}
            <div className="relative w-full aspect-[4/3] sm:aspect-video rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
              <img
                src={event.imageUrl}
                alt={`Security camera capture at ${timeStr}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 right-3 px-2 py-1 rounded bg-slate-950/80 backdrop-blur text-xs font-mono text-slate-300 border border-slate-800/50">
                CAM_01
              </div>
            </div>

            {/* Status Badge */}
            <div
              className={`flex items-center justify-center space-x-2 p-4 rounded-xl border ${isOpen ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-green-500/10 border-green-500/20 text-green-500'}`}
            >
              {isOpen ? <DoorOpen size={24} /> : <DoorClosed size={24} />}
              <span className="text-lg font-bold tracking-wider">
                {event.status.toUpperCase()}
              </span>
            </div>

            {/* Metadata */}
            <div className="space-y-4 bg-slate-950/50 p-4 rounded-xl border border-slate-800/50">
              <div className="flex items-start space-x-3">
                <Calendar className="w-5 h-5 text-slate-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-400">Date</p>
                  <p className="text-slate-200">{dateStr}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Clock className="w-5 h-5 text-slate-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-slate-400">
                    Precise Timestamp
                  </p>
                  <p className="text-slate-200 font-mono">{timeStr}</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
