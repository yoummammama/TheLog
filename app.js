import React, { useState } from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import ClimbLoggingFlow from './screens/ClimbLoggingFlow.jsx';
import LogbookScreen from './screens/LogbookScreen';

export default function App() {
  const [activeScreen, setActiveScreen] = useState('log');

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.screenContainer}>
        {activeScreen === 'log' ? <ClimbLoggingFlow userId={1} /> : <LogbookScreen userId={1} />}
      </View>

      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabButton, activeScreen === 'log' && styles.tabButtonActive]}
          onPress={() => setActiveScreen('log')}
        >
          <Text style={[styles.tabText, activeScreen === 'log' && styles.tabTextActive]}>📝 Log Route</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabButton, activeScreen === 'history' && styles.tabButtonActive]}
          onPress={() => setActiveScreen('history')}
        >
          <Text style={[styles.tabText, activeScreen === 'history' && styles.tabTextActive]}>📚 Logbook</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const COLORS = {
  background: '#020617',
  card: '#0f172a',
  primary: '#22c55e',
  text: '#f8fafc',
  subtext: '#94a3b8',
  border: '#1e293b',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  screenContainer: {
    flex: 1,
  },

  tabBar: {
    flexDirection: 'row',
    margin: 12,
    padding: 8,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'space-between',
  },

  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },

  tabButtonActive: {
    backgroundColor: COLORS.primary,
  },

  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.subtext,
  },

  tabTextActive: {
    color: '#fff',
  },
});