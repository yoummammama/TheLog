import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  useFocusEffect,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  getAllGyms,
  getBranchesByGym,
  getGradingScalesByGym,
  createClimbSession,
  createClimbLog,
  getErrorMessage,
  isNetworkError,
} from '../services/api';

const ClimbLoggingFlow = ({ userId = 1 }) => {
  // ==================== STEP 1: SETUP & SELECTION ====================
  const [gyms, setGyms] = useState([]);
  const [selectedGym, setSelectedGym] = useState(null);
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [gradingScales, setGradingScales] = useState([]);

  // ==================== STEP 2 & 3: ACTIVE LOGGING ====================
  const [currentStep, setCurrentStep] = useState('setup'); // 'setup', 'logging', 'submitted'
  const [climbId, setClimbId] = useState(null);
  const [selectedGrade, setSelectedGrade] = useState(null);
  const [attempts, setAttempts] = useState(1);
  const [picture, setPicture] = useState(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('Send');

  // Loading and error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Track if component is mounted (for cleanup)
  const isMountedRef = useRef(true);
  const sessionDataRef = useRef({});

  // ==================== FETCH GYMS ====================
  useEffect(() => {
    fetchGyms();

    return () => {
      isMountedRef.current = false;
      // Auto-save with "Projecting" status if user leaves without submitting
      if (climbId && currentStep === 'logging') {
        autoSaveAsProjecting();
      }
    };
  }, []);

  const fetchGyms = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllGyms();
      if (isMountedRef.current) {
        setGyms(response.data);
      }
    } catch (err) {
      console.error('Error fetching gyms:', err);
      if (isMountedRef.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==================== FETCH BRANCHES ====================
  const fetchBranchesByGym = async (gymId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getBranchesByGym(gymId);
      if (isMountedRef.current) {
        setBranches(response.data);
        setSelectedBranch(null);
        setGradingScales([]);
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
      if (isMountedRef.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==================== FETCH GRADING SCALES ====================
  const fetchGradingScalesByBranch = async (gymId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getGradingScalesByGym(gymId);
      if (isMountedRef.current) {
        setGradingScales(response.data);
        setSelectedGrade(null);
      }
    } catch (err) {
      console.error('Error fetching grading scales:', err);
      if (isMountedRef.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==================== HANDLE GYM SELECTION ====================
  const handleGymSelect = (gym) => {
    setSelectedGym(gym);
    setSelectedBranch(null);
    fetchBranchesByGym(gym.id);
    fetchGradingScalesByBranch(gym.id);
  };

  // ==================== START SESSION (CREATE CLIMB ENTRY) ====================
  const handleStartSession = async () => {
    if (!selectedBranch) {
      Alert.alert('Selection Required', 'Please select a branch before starting.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const sessionData = {
        user_id: userId,
        branch_id: selectedBranch.id,
        date_time: new Date().toISOString(),
      };

      const response = await createClimbSession(sessionData);

      if (isMountedRef.current) {
        setClimbId(response.data.id);
        sessionDataRef.current = response.data;
        setCurrentStep('logging');
        setAttempts(1);
        setSelectedGrade(null);
        setPicture(null);
        setNotes('');
        setStatus('Send');
      }
    } catch (err) {
      console.error('Error starting session:', err);
      if (isMountedRef.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==================== MOCK TAKE PICTURE ====================
  const handleTakePicture = () => {
    // Mock implementation - in real app, use react-native-image-picker or Expo Camera
    Alert.alert('Camera', 'In a real app, this would open the camera.');
    setPicture({ uri: 'mock_image_uri', timestamp: new Date().toISOString() });
  };

  // ==================== INCREMENT ATTEMPTS ====================
  const incrementAttempts = () => {
    setAttempts(attempts + 1);
  };

  const decrementAttempts = () => {
    if (attempts > 1) {
      setAttempts(attempts - 1);
    }
  };

  // ==================== SUBMIT CLIMB LOG ====================
  const handleSubmitClimbLog = async (submitStatus = 'Send') => {
    if (!selectedGrade) {
      Alert.alert('Grade Required', 'Please select a grade before submitting.');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const logData = {
        climb_id: climbId,
        grade_value: selectedGrade,
        status: submitStatus,
        attempt: attempts,
        image: picture?.uri || null,
        note: notes || null,
      };

      const response = await createClimbLog(logData);

      if (isMountedRef.current) {
        Alert.alert('Success', `Route logged as "${submitStatus}"!`);
        // Reset fields for next climb but stay in logging step
        setSelectedGrade(null);
        setAttempts(1);
        setPicture(null);
        setNotes('');
        setStatus('Send');
        setError(null);
      }
    } catch (err) {
      console.error('Error submitting climb log:', err);
      if (isMountedRef.current) {
        setError(getErrorMessage(err));
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  // ==================== END SESSION ====================
  const handleEndSession = () => {
    Alert.alert(
      'End Session',
      'Are you sure you want to end this climbing session?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Session',
          style: 'destructive',
          onPress: () => {
            resetForm();
          }
        }
      ]
    );
  };

  // ==================== AUTO-SAVE AS PROJECTING ====================
  const autoSaveAsProjecting = async () => {
    if (!climbId || !selectedGrade) return;

    try {
      const logData = {
        climb_id: climbId,
        grade_value: selectedGrade,
        status: 'Projecting',
        attempt: attempts,
        image: picture?.uri || null,
        note: notes || 'Auto-saved (user left screen)',
      };

      await axios.post(`${API_BASE_URL}/logs`, logData);
      console.log('Auto-saved as Projecting');
    } catch (err) {
      console.error('Error auto-saving:', err);
    }
  };

  // ==================== RESET FORM ====================
  const resetForm = () => {
    setSelectedGym(null);
    setSelectedBranch(null);
    setClimbId(null);
    setSelectedGrade(null);
    setAttempts(1);
    setPicture(null);
    setNotes('');
    setStatus('Send');
    setCurrentStep('setup');
    setBranches([]);
    setGradingScales([]);
  };

  // ==================== RENDER STEP 1: SETUP ====================
  const renderSetup = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 1: Select Gym & Branch</Text>

      {/* Gym Selection */}
      <View style={styles.section}>
        <Text style={styles.label}>Choose Gym:</Text>
        {loading && !gyms.length ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : (
          <View style={styles.picker}>
            {gyms.map((gym) => (
              <TouchableOpacity
                key={gym.id}
                style={[
                  styles.optionButton,
                  selectedGym?.id === gym.id && styles.optionButtonActive,
                ]}
                onPress={() => handleGymSelect(gym)}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedGym?.id === gym.id && styles.optionTextActive,
                  ]}
                >
                  {gym.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Branch Selection */}
      {selectedGym && (
        <View style={styles.section}>
          <Text style={styles.label}>Choose Branch:</Text>
          {branches.length > 0 ? (
            <View style={styles.picker}>
              {branches.map((branch) => (
                <TouchableOpacity
                  key={branch.id}
                  style={[
                    styles.optionButton,
                    selectedBranch?.id === branch.id && styles.optionButtonActive,
                  ]}
                  onPress={() => setSelectedBranch(branch)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      selectedBranch?.id === branch.id && styles.optionTextActive,
                    ]}
                  >
                    {branch.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Text style={styles.infoText}>Loading branches...</Text>
          )}
        </View>
      )}

      {/* Error Message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Start Session Button */}
      <TouchableOpacity
        style={[styles.button, styles.primaryButton]}
        onPress={handleStartSession}
        disabled={loading || !selectedBranch}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Start Session</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  // ==================== RENDER STEP 2 & 3: LOGGING ====================
  const renderLogging = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Step 2: Log Your Route</Text>

      {/* Session Info */}
      <View style={styles.infoBox}>
        <Text style={styles.infoBoxText}>
          📍 {selectedGym?.name} - {selectedBranch?.name}
        </Text>
        <Text style={styles.infoBoxText}>Session ID: {climbId}</Text>
      </View>

      {/* Take Picture Section */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={handleTakePicture}
        >
          <Text style={styles.buttonText}>📷 Take Picture</Text>
        </TouchableOpacity>
        {picture && (
          <Text style={styles.successText}>✓ Picture captured</Text>
        )}
      </View>

      {/* Grade Selection */}
      <View style={styles.section}>
        <Text style={styles.label}>Select Grade (Dots):</Text>
        {gradingScales.length > 0 ? (
          <View style={styles.gradeGrid}>
            {gradingScales.map((scale) => (
              <TouchableOpacity
                key={scale.id}
                style={[
                  styles.gradeButton,
                  selectedGrade === scale.value && styles.gradeButtonActive,
                ]}
                onPress={() => setSelectedGrade(scale.value)}
              >
                <Text
                  style={[
                    styles.gradeButtonText,
                    selectedGrade === scale.value && styles.gradeButtonTextActive,
                  ]}
                >
                  {scale.value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <Text style={styles.infoText}>Loading grades...</Text>
        )}
      </View>

      {/* Attempt Counter */}
      <View style={styles.section}>
        <Text style={styles.label}>Attempts:</Text>
        <View style={styles.attemptCounter}>
          <TouchableOpacity
            style={styles.counterButton}
            onPress={decrementAttempts}
          >
            <Text style={styles.counterButtonText}>−</Text>
          </TouchableOpacity>
          <Text style={styles.attemptNumber}>{attempts}</Text>
          <TouchableOpacity
            style={styles.counterButton}
            onPress={incrementAttempts}
          >
            <Text style={styles.counterButtonText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status Selection */}
      <View style={styles.section}>
        <Text style={styles.label}>Result Status:</Text>
        <View style={styles.statusButtonGroup}>
          {['Send', 'Flash', 'Projecting'].map((s) => (
            <TouchableOpacity
              key={s}
              style={[
                styles.statusButton,
                status === s && styles.statusButtonActive,
              ]}
              onPress={() => setStatus(s)}
            >
              <Text
                style={[
                  styles.statusButtonText,
                  status === s && styles.statusButtonTextActive,
                ]}
              >
                {s}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Notes Input */}
      <View style={styles.section}>
        <Text style={styles.label}>Notes (optional):</Text>
        <View style={styles.notesBox}>
          <Text style={styles.notesText}>{notes || 'Add notes about this route...'}</Text>
        </View>
      </View>

      {/* Error Message */}
      {error && <Text style={styles.errorText}>{error}</Text>}

      {/* Submit Buttons */}
      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => handleSubmitClimbLog(status)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buttonText}>✓ Submit Route</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={handleEndSession}
          disabled={loading}
        >
          <Text style={styles.buttonText}>🏁 End Session</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ==================== RENDER ====================
  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {currentStep === 'setup' && renderSetup()}
      {currentStep === 'logging' && renderLogging()}
    </ScrollView>
  );
};

// ==================== STYLES ====================
const COLORS = {
  background: '#020617',
  card: '#0f172a',
  primary: '#22c55e',
  accent: '#38bdf8',
  danger: '#ef4444',
  text: '#f8fafc',
  subtext: '#94a3b8',
  border: '#1e293b',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    
  },

  contentContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
  },

  stepContainer: {
    width: '100%',
    maxWidth: 720,
    paddingVertical: 16,
  },

  stepTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },

  section: {
    marginBottom: 14,
    backgroundColor: COLORS.card,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.subtext,
    marginBottom: 10,
  },

  picker: {
    gap: 8,
  },

  optionButton: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  optionButtonActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#052e1b',
  },

  optionText: {
    fontSize: 14,
    color: COLORS.subtext,
  },

  optionTextActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },

  infoBox: {
    backgroundColor: '#020617',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },

  infoBoxText: {
    fontSize: 13,
    color: COLORS.subtext,
  },

  gradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  gradeButton: {
    width: '22%',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },

  gradeButtonActive: {
    backgroundColor: COLORS.primary,
  },

  gradeButtonText: {
    fontSize: 13,
    color: COLORS.subtext,
    fontWeight: '600',
  },

  gradeButtonTextActive: {
    color: '#fff',
  },

  attemptCounter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    marginTop: 8,
  },

  counterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },

  counterButtonText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '700',
  },

  attemptNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
  },

  statusButtonGroup: {
    flexDirection: 'row',
    gap: 8,
  },

  statusButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },

  statusButtonActive: {
    backgroundColor: COLORS.accent,
  },

  statusButtonText: {
    fontSize: 13,
    color: COLORS.subtext,
    fontWeight: '600',
  },

  statusButtonTextActive: {
    color: '#fff',
  },

  notesBox: {
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 60,
  },

  notesText: {
    color: COLORS.subtext,
  },

  button: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },

  primaryButton: {
    backgroundColor: COLORS.primary,
  },

  secondaryButton: {
    backgroundColor: COLORS.accent,
  },

  dangerButton: {
    backgroundColor: COLORS.danger,
  },

  buttonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },

  buttonGroup: {
    marginTop: 10,
  },

  errorText: {
    color: COLORS.danger,
    marginBottom: 10,
  },

  successText: {
    color: COLORS.primary,
    marginTop: 6,
  },

  infoText: {
    color: COLORS.subtext,
    fontStyle: 'italic',
  },
});

export default ClimbLoggingFlow;
