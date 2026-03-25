import { StatusBar } from 'expo-status-bar';
import { Activity, ArrowDown, ArrowUp, Calendar, Clock, LayoutDashboard, List, X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import LoadingScreen from '../../components/LoadingScreen';
import { AlarmEvent, fetchCameraLogs, fetchDoorLogs } from '../../data/mockEvents';
import { supabase } from '../../lib/supabase';

export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'events'>('dashboard');
  const [selectedEvent, setSelectedEvent] = useState<AlarmEvent | null>(null);
  const [events, setEvents] = useState<AlarmEvent[]>([]);
  const [doorLogs, setDoorLogs] = useState<AlarmEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    loadData(false);

    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    // Subscribe to realtime door_logs changes
    const doorSubscription = supabase
      .channel('door_logs_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'door_logs' },
        () => {
          loadData(true);
        }
      )
      .subscribe();

    // Subscribe to realtime camera_logs changes
    const cameraSubscription = supabase
      .channel('camera_logs_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'camera_logs' },
        () => {
          loadData(true);
        }
      )
      .subscribe();

    return () => {
      clearInterval(timeInterval);
      doorSubscription.unsubscribe();
      cameraSubscription.unsubscribe();
    };
  }, []);

  const loadData = async (silent = false) => {
    const startTime = Date.now();
    if (!silent) setLoading(true);
    const [cameraData, doorData] = await Promise.all([
      fetchCameraLogs(),
      fetchDoorLogs()
    ]);
    setEvents(cameraData);
    setDoorLogs(doorData);
    
    if (!silent) {
      // Ensure minimum 5 second loading time
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 5000 - elapsed);
      setTimeout(() => setLoading(false), remaining);
    }
  };

  const currentStatus = doorLogs.length > 0 ? doorLogs[0].status : 'closed';
  const lastUpdated = doorLogs.length > 0 ? doorLogs[0].timestamp : new Date().toISOString();
  // Combine and sort all events (camera + door)
  const allEvents = [...events, ...doorLogs].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // Merge consecutive events with the same status
  const mergeConsecutiveEvents = (events: AlarmEvent[]): AlarmEvent[] => {
    if (events.length === 0) return [];
    
    const merged: AlarmEvent[] = [];
    let current = events[0];
    const mergedIds = new Set<string>();
    
    for (let i = 1; i < events.length; i++) {
      const next = events[i];
      if (next.status === current.status) {
        // Same status - merge (keep first timestamp, collect all image URLs)
        mergedIds.add(next.id);
        if (next.imageUrl && !current.imageUrl) {
          current = { ...current, imageUrl: next.imageUrl };
        }
      } else {
        // Different status - save current and start new group
        merged.push(current);
        current = next;
      }
    }
    merged.push(current);
    
    return merged;
  };

  const mergedEvents = mergeConsecutiveEvents(allEvents);
  const recentEvents = mergedEvents.slice(0, 5);

  // Filter and sort events for Events tab
  const getFilteredEvents = () => {
    return [...mergedEvents].sort((a, b) => {
      const aTime = new Date(a.timestamp).getTime();
      const bTime = new Date(b.timestamp).getTime();
      return sortOrder === 'asc' ? aTime - bTime : bTime - aTime;
    });
  };

  const filteredEvents = getFilteredEvents();

  const handleEventClick = (event: AlarmEvent) => {
    setSelectedEvent(event);
  };

  const closeEventDetail = () => {
    setSelectedEvent(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      
      {loading ? (
        <LoadingScreen message="Connecting to security system..." />
      ) : (
        <>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <View style={styles.iconContainer}>
                <Activity size={20} color="#3b82f6" />
              </View>
              <Text style={styles.title}>Watch out</Text>
            </View>
            <View style={styles.headerRight}>
              <Text style={styles.timeText}>
                {currentTime.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </Text>
            </View>
          </View>

          {/* Main Content */}
          <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
            {activeTab === 'dashboard' ? (
              <View style={styles.section}>
                {/* Door Status Card */}
                <View style={styles.statusCard}>
                  <View style={[
                    styles.statusIconBg,
                    { backgroundColor: currentStatus === 'closed' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }
                  ]}>
                    <Activity 
                      size={40} 
                      color={currentStatus === 'closed' ? '#22c55e' : '#ef4444'} 
                    />
                  </View>
                  <Text style={[
                    styles.statusTitle,
                    { color: currentStatus === 'closed' ? '#22c55e' : '#ef4444' }
                  ]}>
                    {currentStatus === 'closed' ? 'SECURE' : 'ALERT'}
                  </Text>
                  <Text style={styles.statusDescription}>
                    Door is {currentStatus} and {currentStatus === 'closed' ? 'locked' : 'unlocked'}.
                  </Text>
                  <View style={styles.lastEventContainer}>
                    <Text style={styles.lastEventText}>
                      Last event: {new Date(lastUpdated).toLocaleTimeString()}
                    </Text>
                  </View>
                </View>

                {/* Recent Events */}
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Latest Triggers</Text>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Last 5</Text>
                  </View>
                </View>

                {recentEvents.map((event) => (
                  <TouchableOpacity key={event.id} onPress={() => handleEventClick(event)}>
                    <View style={styles.eventCard}>
                      <View style={styles.eventIconContainer}>
                        <Activity 
                          size={20} 
                          color={event.status === 'closed' ? '#22c55e' : '#ef4444'} 
                        />
                      </View>
                      <View style={styles.eventInfo}>
                        <Text style={styles.eventTime}>
                          {new Date(event.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </Text>
                        <Text style={styles.eventTimestamp}>
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </Text>
                      </View>
                      <View style={[
                        styles.statusBadge,
                        { backgroundColor: event.status === 'closed' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }
                      ]}>
                        <Text style={[
                          styles.statusBadgeText,
                          { color: event.status === 'closed' ? '#22c55e' : '#ef4444' }
                        ]}>
                          {event.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.section}>
                {/* Filter Controls */}
                <View style={styles.filterContainer}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>All Events</Text>
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{filteredEvents.length} Total</Text>
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.sortButton}
                    onPress={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  >
                    {sortOrder === 'desc' ? (
                      <ArrowDown size={20} color="#94a3b8" />
                    ) : (
                      <ArrowUp size={20} color="#94a3b8" />
                    )}
                  </TouchableOpacity>
                </View>

                {filteredEvents.map((event) => (
                  <TouchableOpacity key={event.id} onPress={() => handleEventClick(event)}>
                    <View style={styles.eventCard}>
                      <View style={[
                        styles.eventIconContainer,
                        { backgroundColor: event.imageUrl ? '#1e293b' : '#334155' }
                      ]}>
                        <Activity 
                          size={20} 
                          color={event.status === 'closed' ? '#22c55e' : '#ef4444'} 
                        />
                      </View>
                      <View style={styles.eventInfo}>
                        <Text style={styles.eventTime}>
                          {new Date(event.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </Text>
                        <Text style={styles.eventTimestamp}>
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </Text>
                      </View>
                      <View style={[
                        styles.statusBadge,
                        { backgroundColor: event.status === 'closed' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }
                      ]}>
                        <Text style={[
                          styles.statusBadgeText,
                          { color: event.status === 'closed' ? '#22c55e' : '#ef4444' }
                        ]}>
                          {event.status.toUpperCase()}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>

          {/* Event Detail Modal */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={selectedEvent !== null}
            onRequestClose={closeEventDetail}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Event Details</Text>
                  <TouchableOpacity onPress={closeEventDetail} style={styles.closeButton}>
                    <X size={20} color="#94a3b8" />
                  </TouchableOpacity>
                </View>

                {selectedEvent && (
                  <ScrollView style={styles.modalBody}>
                    {/* Event Image - only show if exists */}
                    {selectedEvent.imageUrl ? (
                      <View style={styles.imageContainer}>
                        <Image
                          source={{ uri: selectedEvent.imageUrl }}
                          style={styles.eventImage}
                          resizeMode="cover"
                        />
                        <View style={styles.camLabel}>
                          <Text style={styles.camLabelText}>CAM_01</Text>
                        </View>
                      </View>
                    ) : (
                      <View style={[
                        styles.noImageContainer,
                        { backgroundColor: selectedEvent.status === 'closed' ? 'rgba(34,197,94,0.1)' : '#1e293b' }
                      ]}>
                        {selectedEvent.status === 'closed' ? (
                          <Text style={[styles.noImageText, { color: '#22c55e', fontWeight: '700', fontSize: 18 }]}>
                            you're secured
                          </Text>
                        ) : (
                          <Text style={[styles.noImageText, { color: '#64748b', fontSize: 18 }]}>
                            Door Event
                          </Text>
                        )}
                      </View>
                    )}

                    {/* Status Badge */}
                    <View style={[
                      styles.modalStatusBadge,
                      { backgroundColor: selectedEvent.status === 'closed' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }
                    ]}>
                      <Activity
                        size={16}
                        color={selectedEvent.status === 'closed' ? '#22c55e' : '#ef4444'}
                      />
                      <Text style={[
                        styles.modalStatusText,
                        { color: selectedEvent.status === 'closed' ? '#22c55e' : '#ef4444' }
                      ]}>
                        {selectedEvent.status.toUpperCase()}
                      </Text>
                    </View>

                    {/* Event Info */}
                    <View style={styles.eventDetails}>
                      <View style={styles.detailRow}>
                        <Calendar size={16} color="#64748b" />
                        <View style={styles.detailText}>
                          <Text style={styles.detailLabel}>Date</Text>
                          <Text style={styles.detailValue}>
                            {new Date(selectedEvent.timestamp).toLocaleDateString('en-US', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Clock size={16} color="#64748b" />
                        <View style={styles.detailText}>
                          <Text style={styles.detailLabel}>Timestamp</Text>
                          <Text style={styles.detailValue}>
                            {new Date(selectedEvent.timestamp).toLocaleTimeString('en-US', {
                              hour12: false,
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.detailRow}>
                        <Clock size={16} color="#64748b" />
                        <View style={styles.detailText}>
                          <Text style={styles.detailLabel}>Precise Timestamp</Text>
                          <Text style={styles.detailValue}>
                            {new Date(selectedEvent.timestamp).toLocaleTimeString('en-US', {
                              hour12: false,
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}.{new Date(selectedEvent.timestamp).getMilliseconds().toString().padStart(3, '0')}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </ScrollView>
                )}
              </View>
            </View>
          </Modal>

          {/* Bottom Navigation */}
          <View style={styles.tabBar}>
            <TouchableOpacity 
              style={styles.tabButton}
              onPress={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard 
                size={24} 
                color={activeTab === 'dashboard' ? '#3b82f6' : '#64748b'} 
              />
              <Text style={[
                styles.tabLabel,
                { color: activeTab === 'dashboard' ? '#3b82f6' : '#64748b' }
              ]}>
                Dashboard
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.tabButton}
              onPress={() => setActiveTab('events')}
            >
              <List 
                size={24} 
                color={activeTab === 'events' ? '#3b82f6' : '#64748b'} 
              />
              <Text style={[
                styles.tabLabel,
                { color: activeTab === 'events' ? '#3b82f6' : '#64748b' }
              ]}>
                Events
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0d14',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(10,13,20,0.8)',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    padding: 6,
    backgroundColor: 'rgba(59,130,246,0.1)',
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f1f5f9',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  wifiButton: {
    padding: 8,
    backgroundColor: '#1e293b',
    borderRadius: 8,
    marginRight: 12,
  },
  timeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94a3b8',
    fontVariant: ['tabular-nums'],
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  section: {
    gap: 16,
  },
  statusCard: {
    backgroundColor: '#0f1419',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  statusIconBg: {
    padding: 20,
    borderRadius: 50,
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  statusDescription: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 16,
  },
  lastEventContainer: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  lastEventText: {
    fontSize: 12,
    color: '#64748b',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  badge: {
    backgroundColor: '#0f1419',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  badgeText: {
    fontSize: 10,
    color: '#64748b',
    textTransform: 'uppercase',
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f1419',
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1e293b',
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#0f1419',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  closeButton: {
    padding: 8,
    backgroundColor: '#1e293b',
    borderRadius: 8,
  },
  modalBody: {
    padding: 16,
  },
  noImageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 150,
    marginBottom: 16,
    gap: 12,
  },
  noImageText: {
    fontSize: 14,
    color: '#64748b',
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  eventImage: {
    width: '100%',
    height: 400,
    borderRadius: 12,
  },
  camLabel: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  camLabelText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#fff',
  },
  modalStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalStatusText: {
    fontSize: 14,
    fontWeight: '700',
  },
  eventDetails: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailText: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e2e8f0',
  },
  eventIconContainer: {
    padding: 10,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    marginRight: 12,
  },
  eventInfo: {
    flex: 1,
  },
  eventTime: {
    fontSize: 14,
    fontWeight: '500',
    color: '#e2e8f0',
  },
  eventTimestamp: {
    fontSize: 12,
    color: '#64748b',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(15,20,25,0.95)',
    borderTopWidth: 1,
    borderTopColor: '#1e293b',
    paddingVertical: 8,
    paddingBottom: 24,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
  filterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  sortButton: {
    padding: 8,
    backgroundColor: '#1e293b',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
});
