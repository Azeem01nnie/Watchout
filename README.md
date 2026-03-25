<<<<<<< HEAD
# Watch Out - Door & Camera Monitoring App

A real-time door and camera monitoring mobile application built with React Native and Expo, powered by Supabase for backend and database services.

## Overview

**Watch Out** is a security monitoring app that tracks door status changes and camera events. It provides real-time updates when doors open or close, displays event history, and merges consecutive events to reduce clutter in the event log.

---

## Architecture

### Frontend

| Technology | Purpose |
|------------|---------|
| **React Native** | Cross-platform mobile app framework |
| **Expo** | Development platform and build tools |
| **TypeScript** | Type-safe JavaScript |
| **Expo Router** | File-based routing system |

**Key UI Components:**
- `SafeAreaView` - Handles device notch/safe areas
- `ScrollView` - Scrollable content containers
- `Modal` - Event detail popups
- `TouchableOpacity` - Interactive buttons
- `ActivityIndicator` - Loading states
- `Animated` - Loading screen animations
- `Image` - Camera event images
- `lucide-react-native` - Icon library

### Backend & Database

| Service | Purpose |
|---------|---------|
| **Supabase** | Backend-as-a-Service (PostgreSQL + Realtime) |
| **PostgreSQL** | Relational database |
| **Supabase Realtime** | Live data subscriptions |

**Database Tables:**
- `door_logs` - Stores door open/close events with timestamps
- `camera_logs` - Stores camera-triggered events with image URLs
- `door_status` - Current door state tracking

---

## App Tabs & Navigation

The app uses a **bottom tab navigation** with two main sections:

### 1. Dashboard Tab
**Purpose:** Overview of current security status

**Features:**
- **Animated Loading Screen** - Modern animated screen with pulsing shield, rotating icons, and gradient effects
  - Shows for 5 seconds on initial load
  - Header and bottom navigation hidden during loading
  - Displays "Connecting to security system..." message
- **Door Status Card** - Shows current state (SECURE/ALERT)
  - Green indicator when door is CLOSED
  - Red indicator when door is OPEN
  - Last event timestamp
- **Real-time Clock** - Current time display in header
- **Latest Triggers** - Last 5 merged events
  - Status badges (CLOSED/OPEN)
  - Event timestamps
  - Tap to view details

### 2. Events Tab
**Purpose:** Complete event history with filtering and sorting

**Features:**
- **Event List** - All merged CLOSED events with:
  - Date and time
  - Status badge (CLOSED = green only, OPEN events filtered out)
  - Camera image indicator (if available)
- **Sort Toggle** - Switch between:
  - Descending (newest first)
  - Ascending (oldest first)
- **Event Counter** - Shows total number of events
- **Event Detail Modal** - Tap any event to see:
  - Full timestamp (date + time with milliseconds)
  - Status badge with color coding
  - Large camera image (if captured during event)
  - "you're secured" message for CLOSED status without images

---

## Key Functions & Features

### Real-Time Updates
```
Supabase Realtime Subscriptions:
├── door_logs table (INSERT/UPDATE/DELETE)
├── camera_logs table (INSERT/UPDATE/DELETE)
└── Auto-refresh every 1 second (silent updates)
```

**How it works:**
- Subscribes to database changes via Supabase channels
- Updates UI automatically when new events occur
- Shows loading spinner only on initial load
- Background updates happen silently

### Event Merging Logic
The app applies **two levels of event processing**:

**1. Consecutive Event Merging:**
Adjacent events with the same status are merged into a single entry:

```
Before: CLOSED → OPEN → OPEN → CLOSED → OPEN → OPEN → OPEN
After:  CLOSED → OPEN (merged) → CLOSED → OPEN (merged)
```

**2. OPEN Event Filtering:**
OPEN events are filtered out from the display list (only CLOSED events shown):

```
Before: CLOSED → OPEN → OPEN → CLOSED
After:  CLOSED → CLOSED (OPEN events hidden)
```

- Keeps the first timestamp of merged groups
- Preserves camera images from merged events
- Reduces visual clutter in the event list
- Only CLOSED events appear in the final list

### Event Sorting
- **Descending** (default): Newest events first
- **Ascending**: Oldest events first
- Toggle button in Events tab header

### Event Detail Modal
Tap any event to see:
- Full timestamp (date + time with milliseconds)
- Status badge with color coding (CLOSED = green)
- **Large camera image** (400px height if captured during event)
- **"you're secured"** label when CLOSED status has no image
- Event source indicator

---

## Project Structure

```
SupabaseDataSys/
├── app/
│   └── (tabs)/
│       ├── index.tsx          # Main screen (Dashboard + Events tabs)
│       └── explore.tsx        # Additional tab (if needed)
├── components/
│   ├── Dashboard.tsx          # Dashboard component
│   ├── DoorStatus.tsx         # Door status display component
│   ├── EventCard.tsx          # Individual event card
│   ├── EventsList.tsx         # Events list component
│   └── LoadingScreen.tsx      # Animated loading screen with animations
├── data/
│   └── mockEvents.ts          # Data fetching functions + types
├── lib/
│   └── supabase.ts            # Supabase client configuration
├── .env                       # Environment variables
└── package.json               # Dependencies
```

---

## Environment Variables

Create a `.env` file with:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   - Copy `.env.example` to `.env` (if exists)
   - Add your Supabase credentials

3. **Start the app**
   ```bash
   npx expo start
   ```

4. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on physical device

---

## Database Schema

### door_logs
| Column | Type | Description |
|--------|------|-------------|
| id | bigint | Primary key |
| status | text | 'OPEN' or 'CLOSED' |
| is_open | boolean | True if door is open |
| created_at | timestamptz | Event timestamp |

### camera_logs
| Column | Type | Description |
|--------|------|-------------|
| id | string | Primary key |
| timestamp | string | Event timestamp |
| status | 'open' or 'closed' | Door status at capture time |
| imageUrl | string | URL to captured image |

---

## Dependencies

```json
{
  "expo": "~52.0.0",
  "react-native": "0.76.0",
  "@supabase/supabase-js": "^2.x",
  "lucide-react-native": "^0.x",
  "expo-router": "~4.0.x",
  "react-native-safe-area-context": "4.x"
}
```

---

## Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [Supabase Documentation](https://supabase.com/docs)
- [React Native Documentation](https://reactnative.dev/)

---

**Built with Expo + React Native + Supabase**
=======
# Watchout
>>>>>>> d2ed0899254aeee8d4bdeefbaf2c4a828cf0f1f3
