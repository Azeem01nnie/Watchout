# Watch Out - Data Flow Documentation

## System Architecture Overview

```
┌─────────────────┐     ┌─────────────┐     ┌─────────────────┐
│   ESP32-CAM     │────▶│  Supabase   │◀────│   Mobile App    │
│   (Arduino)     │     │  (Backend)  │     │  (React Native) │
└─────────────────┘     └─────────────┘     └─────────────────┘
        │                        │                    │
        │                        │                    │
        ▼                        ▼                    ▼
  door_logs              camera_logs              Real-time
  table (INSERT)         table (INSERT)           subscriptions
```

---

## 1. Hardware to Database Flow (Data Ingestion)

### Door Sensor Data Flow
```
ESP32 Door Sensor
       │
       │ 1. Detect door state change (OPEN/CLOSED)
       │
       ▼
   Supabase Client
   (Arduino Library)
       │
       │ 2. Send HTTP POST request
       │    POST /rest/v1/door_logs
       │    Body: { status: "OPEN", is_open: true }
       │
       ▼
   Supabase REST API
       │
       │ 3. Insert into door_logs table
       │
       ▼
   PostgreSQL Database
   ┌─────────────────────────────────────────┐
   │  door_logs                              │
   │  ├─ id (bigint)                         │
   │  ├─ status (text: "OPEN"/"CLOSED")       │
   │  ├─ is_open (boolean)                   │
   │  ├─ timestamp (timestamptz)              │
   │  └─ created_at (timestamptz)             │
   └─────────────────────────────────────────┘
```

### Camera Data Flow
```
ESP32-CAM
       │
       │ 1. Detect motion / door trigger
       │ 2. Capture image frame
       │
       ▼
   Image Processing
       │
       │ 3. Upload to Supabase Storage
       │    POST /storage/v1/object/camera-captures/
       │
       ▼
   Supabase Storage
       │
       │ 4. Get public URL of uploaded image
       │
       ▼
   Camera Event Logger
       │
       │ 5. Insert into camera_logs table
       │    POST /rest/v1/camera_logs
       │    Body: {
       │      status: "closed",
       │      imageUrl: "https://.../capture_123.jpg"
       │    }
       │
       ▼
   PostgreSQL Database
   ┌─────────────────────────────────────────┐
   │  camera_logs                            │
   │  ├─ id (uuid)                           │
   │  ├─ timestamp (text)                     │
   │  ├─ status (text: "open"/"closed")       │
   │  ├─ imageUrl (text)                     │
   │  └─ created_at (timestamptz)           │
   └─────────────────────────────────────────┘
```

---

## 2. Mobile App Data Flow (Data Consumption)

### Initial Load Flow
```
App Launch
    │
    │ 1. Set loading = true
    │ 2. Show LoadingScreen component
    │    (5 second minimum duration)
    │
    ▼
loadData() Function
    │
    │ 3. Fetch data from Supabase
    │
    ├─────────────────────────────────────┐
    │                                     │
    ▼                                     ▼
fetchCameraLogs()                  fetchDoorLogs()
    │                                     │
    │ SELECT * FROM camera_logs          │ SELECT * FROM door_logs
    │ ORDER BY timestamp DESC            │ ORDER BY created_at DESC
    │                                     │
    ▼                                     ▼
    │                                     │
    └─────────────┬───────────────────────┘
                  │
                  │ 4. Combine & Process Data
                  │
                  ▼
          Data Processing Pipeline
    ┌─────────────────────────────────────────┐
    │                                         │
    │  Step A: Merge Consecutive Events       │
    │  ├─ Group events by same status         │
    │  ├─ Keep first timestamp                │
    │  └─ Preserve all image URLs               │
    │                                         │
    │  Step B: Filter OPEN Events             │
    │  └─ Remove all "open" status events       │
    │                                         │
    │  Step C: Sort Events                    │
    │  └─ By timestamp (asc/desc toggle)      │
    │                                         │
    └─────────────────────────────────────────┘
                  │
                  │ 5. Update React State
                  │
                  ▼
          setEvents(cameraData)
          setDoorLogs(doorData)
                  │
                  │ 6. Hide LoadingScreen
                  │    (after 5 seconds)
                  │
                  ▼
          Render Dashboard / Events Tab
```

### Real-Time Update Flow
```
App Running
    │
    │ 1. Initialize Supabase Realtime
    │    on mount (useEffect)
    │
    ▼
Supabase Channel Subscription
    │
    ├─────────────────────────────────────────┐
    │                                         │
    │  channel.on('postgres_changes', ...)     │
    │                                         │
    │  ├─ Listen: door_logs table             │
    │  │   event: INSERT, UPDATE, DELETE      │
    │  │                                      │
    │  └─ Listen: camera_logs table           │
    │      event: INSERT, UPDATE, DELETE      │
    │                                         │
    └─────────────────────────────────────────┘
                  │
                  │ 2. Database Change Detected
                  │
                  ▼
          Subscription Callback
                  │
                  │ 3. Trigger silent reload
                  │    loadData(silent = true)
                  │
                  ▼
          Fetch Updated Data
                  │
                  │ 4. Update state WITHOUT
                  │    showing LoadingScreen
                  │
                  ▼
          UI Updates Automatically
          (Real-time refresh)
```

---

## 3. Event Detail Modal Flow

```
User Action
    │
    │ 1. Tap on Event Card
    │
    ▼
handleEventClick(event)
    │
    │ 2. Set selected event
    │    setSelectedEvent(event)
    │
    ▼
Modal Opens
    │
    │ 3. Render Event Details:
    │
    ├─────────────────────────────────────────┐
    │                                         │
    │  ├─ Header: "Event Details"             │
    │  │                                      │
    │  ├─ Image Section:                     │
    │  │   IF event.imageUrl exists:          │
    │  │     Show camera image (400px height) │
    │  │   ELSE IF status === 'closed':        │
    │  │     Show "you're secured" label       │
    │  │   ELSE:                               │
    │  │     Show "Door Event" text            │
    │  │                                      │
    │  ├─ Status Badge:                        │
    │  │   CLOSED = green background           │
    │  │   OPEN = red background               │
    │  │                                      │
    │  └─ Event Info:                          │
    │      ├─ Date (formatted)               │
    │      ├─ Timestamp (HH:MM:SS)            │
    │      └─ Precise Timestamp (with ms)     │
    │                                         │
    └─────────────────────────────────────────┘
                  │
                  │ 4. User taps X or outside
                  │
                  ▼
          closeEventDetail()
                  │
                  ▼
          setSelectedEvent(null)
                  │
                  ▼
          Modal Closes
```

---

## 4. Data Processing Pipeline (Detailed)

### Step A: Merge Consecutive Events
```
Input Events (chronological order):
┌─────────┬─────────┬─────────┬─────────┬─────────┐
│ CLOSED  │  OPEN   │  OPEN   │ CLOSED  │  OPEN   │
│ 4:00PM  │ 4:05PM  │ 4:06PM  │ 4:10PM  │ 4:15PM  │
└─────────┴─────────┴─────────┴─────────┴─────────┘

Processing:
    │
    │ Group consecutive same-status events
    │
    ▼
┌─────────┐   ┌─────────────┐   ┌─────────┐
│ CLOSED  │   │ OPEN (merge)│   │ CLOSED  │   ┌─────────────┐
│ 4:00PM  │ + │ 4:05-4:06PM │ + │ 4:10PM  │ + │ OPEN (merge)│
└─────────┘   └─────────────┘   └─────────┘   │ 4:15PM      │
                                              └─────────────┘

Output (merged events):
┌─────────┬─────────┬─────────┬─────────┐
│ CLOSED  │  OPEN   │ CLOSED  │  OPEN   │
│ 4:00PM  │ 4:05PM  │ 4:10PM  │ 4:15PM  │
└─────────┴─────────┴─────────┴─────────┘
```

### Step B: Filter OPEN Events
```
Input (merged events):
┌─────────┬─────────┬─────────┬─────────┐
│ CLOSED  │  OPEN   │ CLOSED  │  OPEN   │
│ 4:00PM  │ 4:05PM  │ 4:10PM  │ 4:15PM  │
└─────────┴─────────┴─────────┴─────────┘

Filter Logic:
    │
    │ Remove all events where status === 'open'
    │
    ▼

Output (displayed events):
┌─────────┬─────────┐
│ CLOSED  │ CLOSED  │
│ 4:00PM  │ 4:10PM  │
└─────────┴─────────┘
```

### Step C: Sort Events
```
Input (filtered events):
┌─────────┬─────────┐
│ CLOSED  │ CLOSED  │
│ 4:00PM  │ 4:10PM  │
└─────────┴─────────┘

Sort Options:
    │
    ├─ Descending (default): Newest first
    │     ┌─────────┬─────────┐
    │     │ CLOSED  │ CLOSED  │
    │     │ 4:10PM  │ 4:00PM  │
    │     └─────────┴─────────┘
    │
    └─ Ascending: Oldest first
          ┌─────────┬─────────┐
          │ CLOSED  │ CLOSED  │
          │ 4:00PM  │ 4:10PM  │
          └─────────┴─────────┘
```

---

## 5. State Management Flow

```
React Native State (useState Hooks)
┌─────────────────────────────────────────┐
│                                         │
│  loading: boolean                       │
│  ├─ true = show LoadingScreen           │
│  └─ false = show Dashboard/Events       │
│                                         │
│  events: AlarmEvent[]                   │
│  ├─ Camera logs from Supabase           │
│  └─ Updated via fetchCameraLogs()       │
│                                         │
│  doorLogs: DoorLog[]                    │
│  ├─ Door sensor logs                    │
│  └─ Updated via fetchDoorLogs()         │
│                                         │
│  activeTab: 'dashboard' | 'events'       │
│  ├─ Controls visible tab                │
│  └─ Toggle via bottom navigation        │
│                                         │
│  selectedEvent: AlarmEvent | null        │
│  ├─ Controls Event Detail Modal         │
│  └─ Set when tapping event card         │
│                                         │
│  sortOrder: 'asc' | 'desc'              │
│  ├─ Controls event list sorting         │
│  └─ Toggle via sort button              │
│                                         │
│  currentTime: Date                        │
│  ├─ Header clock display                  │
│  └─ Updated every 1 second              │
│                                         │
└─────────────────────────────────────────┘
```

---

## 6. Component Hierarchy

```
App (index.tsx)
│
├─ SafeAreaView
│  │
│  ├─ StatusBar (dark style)
│  │
│  ├─ LoadingScreen (conditional)
│  │   ├─ Animated.View (fade/scale/slide)
│  │   ├─ LogoContainer
│  │   │   ├─ Rotating outer ring
│  │   │   ├─ Pulsing shield icon
│  │   │   └─ Floating security icons
│  │   ├─ App name & tagline
│  │   └─ Loading dots animation
│  │
│  └─ Main Content (conditional)
│      │
│      ├─ Header
│      │   ├─ Logo + App name
│      │   └─ Current time display
│      │
│      ├─ ScrollView (content)
│      │   │
│      │   ├─ Dashboard Tab (conditional)
│      │   │   ├─ StatusCard
│      │   │   │   ├─ Status icon (green/red)
│      │   │   │   ├─ Status text
│      │   │   │   └─ Last event timestamp
│      │   │   └─ LatestTriggers (EventCards)
│      │   │
│      │   └─ Events Tab (conditional)
│      │       ├─ Section header + sort button
│      │       └─ FlatList of EventCards
│      │
│      ├─ Event Detail Modal
│      │   ├─ Image/Label display
│      │   ├─ Status badge
│      │   └─ Event details (date, timestamps)
│      │
│      └─ Bottom TabBar
│          ├─ Dashboard button
│          └─ Events button
│
└─ Supabase Realtime Subscriptions (background)
   ├─ door_logs channel
   └─ camera_logs channel
```

---

## 7. API Endpoints Used

### REST API Calls
```
1. Fetch Camera Logs
   GET /rest/v1/camera_logs
   Headers: { apikey: ANON_KEY }
   Response: Array<CameraLog>

2. Fetch Door Logs
   GET /rest/v1/door_logs
   Headers: { apikey: ANON_KEY }
   Response: Array<DoorLog>

3. Insert Door Log (from Arduino)
   POST /rest/v1/door_logs
   Body: { status: string, is_open: boolean }

4. Insert Camera Log (from ESP32-CAM)
   POST /rest/v1/camera_logs
   Body: { status: string, imageUrl: string }
```

### Realtime Subscriptions
```
1. Door Logs Channel
   supabase
     .channel('door_logs_changes')
     .on('postgres_changes', {
       event: '*',
       schema: 'public',
       table: 'door_logs'
     }, callback)

2. Camera Logs Channel
   supabase
     .channel('camera_logs_changes')
     .on('postgres_changes', {
       event: '*',
       schema: 'public',
       table: 'camera_logs'
     }, callback)
```

---

## 8. Timing & Intervals

```
1. Loading Screen Duration
   ├─ Minimum: 5000ms (5 seconds)
   ├─ Purpose: Show animation + ensure data loaded
   └─ Controlled by: setTimeout in loadData()

2. Real-time Clock Update
   ├─ Interval: 1000ms (1 second)
   ├─ Purpose: Update header time display
   └─ Controlled by: setInterval in useEffect()

3. Data Refresh (Silent)
   ├─ Trigger: Supabase Realtime event
   ├─ Purpose: Update UI without loading screen
   └─ Controlled by: Subscription callbacks

4. Initial Data Load
   ├─ Trigger: App mount / useEffect
   ├─ Purpose: Populate events on startup
   └─ Controlled by: loadData(false)
```

---

## 9. Data Types

### TypeScript Interfaces
```typescript
interface AlarmEvent {
  id: string;
  timestamp: string;
  status: 'open' | 'closed';
  imageUrl?: string;
}

interface DoorLog {
  id: string;
  status: string;
  is_open: boolean;
  timestamp: string;
  created_at: string;
}

interface CameraLog {
  id: string;
  timestamp: string;
  status: 'open' | 'closed';
  imageUrl: string;
}
```

---

## 10. Security Considerations

```
1. Supabase Row Level Security (RLS)
   ├─ door_logs: Allow all (for Arduino)
   └─ camera_logs: Allow all (for ESP32)

2. API Keys
   ├─ Stored in: .env file
   ├─ Format: EXPO_PUBLIC_SUPABASE_ANON_KEY
   └─ Never committed to Git

3. Image Storage
   ├─ Public bucket: camera-captures
   ├─ Images accessible via public URL
   └─ No authentication required for read
```

---

## Summary

The data flows through the system as follows:

1. **Hardware Layer**: ESP32/Arduino detects door state changes and camera captures
2. **Database Layer**: Supabase PostgreSQL stores events in door_logs and camera_logs tables
3. **Backend Layer**: Supabase Realtime pushes changes to subscribed clients
4. **Frontend Layer**: React Native app fetches, processes, and displays events
5. **Processing Layer**: Events are merged, filtered, and sorted before display
6. **UI Layer**: Components render the processed data with loading states and modals

The entire flow is optimized for real-time updates with minimal loading interruptions, ensuring users see the latest security events as they happen.
