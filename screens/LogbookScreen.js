import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  Image,
} from 'react-native';
import { getUserSessions, getErrorMessage } from '../services/api';

const statusIcon = (status) => {
  switch (status) {
    case 'Flash':
      return '⚡';
    case 'Projecting':
      return '🪢';
    case 'Send':
    default:
      return '✅';
  }
};

const LogbookScreen = ({ userId = 1 }) => {
  const [sessions, setSessions] = useState([]);
  const [expandedSessions, setExpandedSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  useEffect(() => {
    loadSessions();
  }, []);

const loadSessions = async () => {
  setLoading(true);
  setError(null);
  try {
    const response = await getUserSessions(userId);
    const rawData = response.data.data || response.data || [];

    // Use a Map to ensure each sessionId (climb_id) is unique
    const sessionMap = new Map();

    rawData.forEach((item) => {
      const sessionId = item.id; // From your log: "id": 4
      
      if (sessionMap.has(sessionId)) {
        // If it exists, merge the logs
        const existingSession = sessionMap.get(sessionId);
        existingSession.logs = [...existingSession.logs, ...(item.logs || [])];
      } else {
        // If new, add to map
        sessionMap.set(sessionId, { ...item });
      }
    });

    const processedSessions = Array.from(sessionMap.values());
    console.log("Final Unique Sessions:", processedSessions.map(s => s.id)); 
    
    setSessions(processedSessions);
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setLoading(false);
  }
};

  const toggleSession = (sessionId) => {
    setExpandedSessions((prev) =>
      prev.includes(sessionId)
        ? prev.filter((id) => id !== sessionId)
        : [...prev, sessionId]
    );
  };

  const formatDate = (dateString) => {
    try {
      return new Intl.DateTimeFormat('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(new Date(dateString));
    } catch {
      return dateString;
    }
  };

    const renderLogItem = (log, section, index) => (
    <View key={`${section}-${log.id}`} style={styles.logRow}>
        <View style={styles.logBadge}>
        <Text style={styles.logBadgeText}>{log.grade_value}</Text>
        </View>
        
        <View style={styles.logDetails}>
        <Text style={styles.logText}>Attempts: {log.attempts}</Text> 
        <Text style={styles.logText}>Status: {log.status}</Text>
        
        {/* Add the Image View Button here */}
        {log.image ? (
            <TouchableOpacity 
            style={styles.imageButton} 
            onPress={() => {
                setSelectedImage(log.image);
                setModalVisible(true);
            }}
            >
            <Text style={styles.imageButtonText}>View Photo</Text>
            </TouchableOpacity>
        ) : (
            <Text style={styles.noImageText}>No image attached</Text>
        )}
        </View>
        
        <Text style={styles.logIcon}>{statusIcon(log.status)}</Text>
    </View>
    );

  const renderSession = ({ item, index }) => {
    const sessionId = item.id ?? `session-${index}`;
    const expanded = expandedSessions.includes(sessionId);
    const sends = (item.logs || []).filter(
      (log) => log.status === 'Send' || log.status === 'Flash'
    );
    const projects = (item.logs || []).filter(
      (log) => log.status === 'Projecting'
    );

    return (
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.cardHeader}
          onPress={() => toggleSession(sessionId)}
        >
          <View>
            <Text style={styles.sessionTitle}>{item.gym_name}</Text>
            <Text style={styles.sessionSubtitle}>{item.branch_name}</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.sessionDate}>{formatDate(item.date_time)}</Text>
            <Text style={styles.expandText}>
  {expanded ? '▲ Collapse' : '▼ Expand'}
</Text>
          </View>
        </TouchableOpacity>

        {expanded && (
          <View style={styles.cardBody}>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>Sends</Text>
              <Text style={styles.sectionCount}>{sends.length}</Text>
            </View>
            {sends.length > 0 ? (
              sends.map((log, idx) => renderLogItem(log, 'send', idx))
            ) : (
              <Text style={styles.emptyText}>No sends recorded.</Text>
            )}

            <View style={[styles.sectionRow, styles.sectionSpacing]}>
              <Text style={styles.sectionLabel}>Projects</Text>
              <Text style={styles.sectionCount}>{projects.length}</Text>
            </View>
            {projects.length > 0 ? (
              projects.map((log, idx) => renderLogItem(log, 'project', idx))
            ) : (
              <Text style={styles.emptyText}>No projects recorded.</Text>
            )}
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Loading your logbook...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadSessions}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (sessions.length === 0) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyStateTitle}>No climbs logged yet!</Text>
        <Text style={styles.emptyStateText}>Go to the gym and start a session to populate your logbook.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Session History</Text>
      <FlatList
        data={sessions}
        keyExtractor={(item, index) => `session-card-${item.id}-${index}`}
        renderItem={renderSession}
        contentContainerStyle={styles.listContent}
      />

        <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
        >
        <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
            <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setModalVisible(false)}
            >
                <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
            
            {selectedImage ? (
                <Image
                source={{ uri: selectedImage }} // This uses the URI from your DB[cite: 1, 2]
                style={styles.modalImage}
                resizeMode="contain"
                />
            ) : (
                <Text style={styles.modalErrorText}>Image not available</Text>
            )}
            </View>
        </View>
        </Modal>
    </View>
  );
};

const COLORS = {
  background: '#020617',
  card: '#0f172a',
  primary: '#22c55e',
  accent: '#38bdf8',
  text: '#f8fafc',
  subtext: '#94a3b8',
  border: '#1e293b',
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 16,
  },

  screenTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },

  listContent: {
    paddingBottom: 24,
  },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sessionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },

  sessionSubtitle: {
    marginTop: 4,
    color: COLORS.subtext,
    fontSize: 13,
  },

  headerRight: {
    alignItems: 'flex-end',
  },

  sessionDate: {
    color: COLORS.subtext,
    fontSize: 12,
  },

  expandText: {
    marginTop: 6,
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  cardBody: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 14,
  },

  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },

  sectionCount: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
  },

  sectionSpacing: {
    marginTop: 14,
  },

  logRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  logBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  logBadgeText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 15,
  },

  logDetails: {
    flex: 1,
  },

  logText: {
    color: COLORS.subtext,
    fontSize: 13,
  },

  logIcon: {
    fontSize: 20,
    marginLeft: 10,
  },

  imageButton: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  imageButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  noImageText: {
    marginTop: 6,
    color: COLORS.subtext,
    fontSize: 11,
    fontStyle: 'italic',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },

  modalContent: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    overflow: 'hidden',
  },

  modalCloseButton: {
    padding: 12,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
  },

  modalCloseText: {
    color: '#fff',
    fontWeight: '700',
  },

  modalImage: {
    width: '100%',
    height: 400,
    backgroundColor: '#000',
  },

  modalErrorText: {
    padding: 20,
    color: '#ef4444',
    textAlign: 'center',
  },

  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },

  loadingText: {
    marginTop: 12,
    color: COLORS.subtext,
  },

  errorText: {
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 12,
  },

  retryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  retryButtonText: {
    color: '#fff',
    fontWeight: '700',
  },

  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
    textAlign: 'center',
  },

  emptyStateText: {
    color: COLORS.subtext,
    textAlign: 'center',
  },
});

export default LogbookScreen;
