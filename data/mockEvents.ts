import { supabase } from '../lib/supabase';

export interface AlarmEvent {
  id: string
  timestamp: string
  status: 'open' | 'closed'
  imageUrl: string
}

export interface DoorLog {
  id: number
  status: string
  is_open: boolean
  created_at: string
}

export async function fetchDoorLogs(): Promise<AlarmEvent[]> {
  const { data, error } = await supabase
    .from('door_logs')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching door logs:', error);
    return [];
  }

  if (!data) return [];

  return data.map((log: DoorLog) => ({
    id: `door_${log.id}`,
    timestamp: log.created_at,
    status: log.is_open ? 'open' : 'closed',
    imageUrl: '', // Door logs don't have images
  }));
}

export interface CameraLog {
  id: number
  photo: string
  timestamp: string
  created_at: string
}

export async function fetchCameraLogs(): Promise<AlarmEvent[]> {
  const { data, error } = await supabase
    .from('camera_logs')
    .select('*')
    .order('timestamp', { ascending: false });

  if (error) {
    console.error('Error fetching camera logs:', error);
    return [];
  }

  if (!data) return [];

  return data.map((log: CameraLog) => ({
    id: log.id.toString(),
    timestamp: log.timestamp,
    status: log.photo.toLowerCase().includes('closed') ? 'closed' : 'open' as 'open' | 'closed',
    imageUrl: log.photo,
  }));
}

// Keep mock data as fallback for development

const generateMockEvents = (): AlarmEvent[] => {
  const events: AlarmEvent[] = []
  const now = new Date()

  // Helper to subtract minutes
  const subtractMinutes = (date: Date, minutes: number) =>
    new Date(date.getTime() - minutes * 60000)

  // Create a realistic sequence of events (mostly closed, occasionally opened)
  const timeOffsets = [
    2, 5, 45, 120, 125, 300, 302, 1440, 1445, 2880, 2890, 4320, 4325, 5760,
    5765, 7200, 7205,
  ]

  const statuses: ('open' | 'closed')[] = [
    'closed',
    'open',
    'closed',
    'closed',
    'open',
    'closed',
    'open',
    'closed',
    'open',
    'closed',
    'open',
    'closed',
    'open',
    'closed',
    'open',
    'closed',
    'open',
  ]

  timeOffsets.forEach((offset, index) => {
    const eventTime = subtractMinutes(now, offset)
    const status = statuses[index]

    events.push({
      id: `evt_${1000 + index}`,
      timestamp: eventTime.toISOString(),
      status,
      // Use different seeds for images to simulate different camera captures
      imageUrl: `https://picsum.photos/seed/${1000 + index}/600/400`,
    })
  })

  return events
}

export const mockEvents = generateMockEvents()
