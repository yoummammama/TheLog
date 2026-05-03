# Climb Logging Flow - React Native Component Guide

## Overview
`ClimbLoggingFlow.js` is a complete multi-step React Native component that manages the process of logging climbing routes at bouldering gyms. It handles gym/branch selection, session creation, grading selection, and final submission with automatic save functionality.

## Features

✅ **Step 1: Setup & Selection**
- Fetch and display all gyms
- Select a gym and fetch its branches
- Select a branch to start a session
- Automatically fetch grading scales for the selected gym

✅ **Step 2: Active Logging**
- Mock camera functionality for taking pictures
- Grid of grading scale values to select from
- Attempt counter with +/- buttons
- Status selection (Send, Flash, Projecting)
- Optional notes field

✅ **Step 3: Submission**
- Submit climb log with all data
- Auto-save as "Projecting" if user leaves without submitting
- Success confirmation screen
- Option to log another route

## Installation

### 1. Install Dependencies

```bash
npm install axios
```

If using Expo, you can use the built-in fetch. If you want to use Expo Camera later:
```bash
npx expo install expo-camera expo-image-picker
```

### 2. Add Component to Your Project

Copy `ClimbLoggingFlow.js` to your project:
```
your-project/
├── screens/
│   └── ClimbLoggingFlow.js
├── App.js
└── ...
```

### 3. Configure API Base URL

Update the `API_BASE_URL` in `ClimbLoggingFlow.js`:

```javascript
const API_BASE_URL = 'http://192.168.x.x:3000/api'; // For Android Emulator
const API_BASE_URL = 'http://localhost:3000/api';   // For Expo on local machine
const API_BASE_URL = 'https://your-backend.com/api'; // For production
```

## Usage

### Basic Usage in App.js

```javascript
import React from 'react';
import { SafeAreaView } from 'react-native';
import ClimbLoggingFlow from './screens/ClimbLoggingFlow';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ClimbLoggingFlow userId={1} />
    </SafeAreaView>
  );
}
```

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `userId` | number | 1 | The ID of the currently logged-in user |

## API Endpoints Required

The component expects the following backend endpoints:

### 1. GET /api/gyms
Returns all gyms
```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "BUMP" },
    { "id": 2, "name": "Batuu" }
  ],
  "count": 2
}
```

### 2. GET /api/branches/:gymId
Returns branches for a specific gym
```json
{
  "success": true,
  "data": [
    { "id": 1, "gym_id": 1, "name": "Jaya One" }
  ],
  "count": 1
}
```

### 3. GET /api/grading/:gymId
Returns grading scales for a gym
```json
{
  "success": true,
  "data": [
    { "id": 1, "grading_id": 1, "value": "1", "scale_name": "Dots" },
    { "id": 2, "grading_id": 1, "value": "2", "scale_name": "Dots" }
  ],
  "count": 37
}
```

### 4. POST /api/sessions
Creates a new climb session
```json
Request:
{
  "user_id": 1,
  "branch_id": 1,
  "date_time": "2024-05-03T10:30:00.000Z"
}

Response:
{
  "success": true,
  "data": {
    "id": 5,
    "user_id": 1,
    "branch_id": 1,
    "date_time": "2024-05-03T10:30:00.000Z"
  }
}
```

### 5. POST /api/logs
Creates a climb log entry
```json
Request:
{
  "climb_id": 5,
  "grade_value": "5",
  "status": "Send",
  "attempt": 3,
  "image": "uri/to/image.jpg",
  "note": "Great route!"
}

Response:
{
  "success": true,
  "data": {
    "id": 12,
    "climb_id": 5,
    "grade_value": "5",
    "status": "Send",
    "attempt": 3,
    "image": "uri/to/image.jpg",
    "note": "Great route!"
  }
}
```

## Component State Management

### State Variables

```javascript
// Step 1: Setup
const [gyms, setGyms]                           // All gyms
const [selectedGym, setSelectedGym]             // Selected gym object
const [branches, setBranches]                   // Branches for selected gym
const [selectedBranch, setSelectedBranch]       // Selected branch object
const [gradingScales, setGradingScales]         // Grading scales for gym

// Step 2 & 3: Logging
const [currentStep, setCurrentStep]             // 'setup' | 'logging' | 'submitted'
const [climbId, setClimbId]                     // Session ID returned from POST
const [selectedGrade, setSelectedGrade]         // Selected grade value
const [attempts, setAttempts]                   // Attempt counter (starts at 1)
const [picture, setPicture]                     // Picture object or null
const [notes, setNotes]                         // Optional notes
const [status, setStatus]                       // 'Send' | 'Flash' | 'Projecting'

// UI States
const [loading, setLoading]                     // Loading state for API calls
const [error, setError]                         // Error messages
```

## Key Functions

### `handleGymSelect(gym)`
When user selects a gym, fetch branches and grading scales

### `handleStartSession()`
Create a climb (session) in the database and move to logging step

### `handleTakePicture()`
Mock implementation - replace with actual camera in production

### `incrementAttempts() / decrementAttempts()`
Manage attempt counter

### `handleSubmitClimbLog(submitStatus)`
Submit the climb log with specified status (Send, Flash, Projecting)

### `autoSaveAsProjecting()`
Auto-saves with "Projecting" status if user leaves without submitting

## Customization

### Change API Base URL
```javascript
const API_BASE_URL = 'your-url-here';
```

### Modify Styling
All styles are in the `StyleSheet.create()` at the bottom. Key style objects:
- `container` - Main container
- `primaryButton`, `secondaryButton`, `dangerButton` - Button styles
- `gradeGrid` - Grade selection grid
- `attemptCounter` - Attempt controls

### Add Real Camera Integration (Expo)
Replace `handleTakePicture()` with:

```javascript
import * as ImagePicker from 'expo-image-picker';

const handleTakePicture = async () => {
  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.8,
  });

  if (!result.canceled) {
    setPicture(result.assets[0]);
  }
};
```

### Add Notes Input Field
Replace the notes section with:

```javascript
import { TextInput } from 'react-native';

// In renderLogging()
<TextInput
  style={styles.textInput}
  placeholder="Add notes..."
  value={notes}
  onChangeText={setNotes}
  multiline
  numberOfLines={3}
/>

// In styles
textInput: {
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 6,
  padding: 10,
  marginTop: 8,
  fontSize: 14,
}
```

## Error Handling

The component handles common errors:
- Network failures
- Missing required fields
- API response errors
- Missing gym/branch selection

All errors are displayed to the user in a red error message.

## Auto-Save Feature

When the component unmounts (user navigates away), if there's an active climbing session (`climbId` exists), the app will automatically POST the current log with `status: 'Projecting'` unless it was already submitted.

This ensures no climbing data is lost.

## Performance Considerations

- Uses `useRef` for tracking component mount state to prevent memory leaks
- API calls use `isMountedRef.current` check before state updates
- ScrollView with `showsVerticalScrollIndicator={false}` for better UX
- Conditional rendering for loading states

## Testing

### Test Data Setup
The backend should have:
- At least 3 gyms (BUMP, Batuu, B-Hub)
- Branches for each gym
- Grading scales (10-15 levels per gym)
- At least 1 user

Use `npm run seed` to populate test data.

### Test Flow
1. Start app and see gym list
2. Select BUMP gym
3. See 3 branches (Jaya One, Pavilion, Sunway)
4. Select a branch and click "Start Session"
5. Take picture, select grade 5
6. Set attempts to 3
7. Select "Send" status
8. Click "Submit Route"
9. Verify success screen

## Troubleshooting

### "Failed to load gyms" error
- Check API_BASE_URL is correct
- Ensure backend is running (`npm start`)
- Check network connectivity

### Grading scales not loading
- Verify gym has grading data in database
- Check GET /api/grading/:gymId endpoint
- Ensure seed.js was run successfully

### Session not creating
- Check user_id is valid
- Verify branch_id is correct
- Check backend POST /api/sessions endpoint

### Auto-save not working
- Ensure climb_id is stored before navigation
- Check grade_value is selected
- Verify selectedGrade state has a value

## Future Enhancements

- Real camera integration with Expo Camera
- Image compression before upload
- Offline support with local storage
- Route history/stats dashboard
- User authentication
- Grading system customization per gym
- Video recording capability
