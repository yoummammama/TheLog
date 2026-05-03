# API Service - Climb Logging App

This service provides a centralized way to handle all HTTP requests to your bouldering log backend API.

## Setup

### 1. Update Base URL

Edit the `API_BASE_URL` in `services/api.js`:

```javascript
// For development (replace with your computer's IP)
const API_BASE_URL = 'http://192.168.1.100:3000/api';

// For production
const API_BASE_URL = 'https://your-api-domain.com/api';
```

### 2. Import in Components

```javascript
import {
  getAllGyms,
  getBranchesByGym,
  createClimbSession,
  createClimbLog
} from '../services/api';
```

## Available Methods

### Gym Methods

#### `getAllGyms()`
Fetches all gyms from the database.

```javascript
const gyms = await getAllGyms();
// Returns: { success: true, data: [...], count: 3 }
```

### Branch Methods

#### `getBranchesByGym(gymId)`
Fetches all branches for a specific gym.

```javascript
const branches = await getBranchesByGym(1);
// Returns: { success: true, data: [...], count: 2 }
```

### Grading Methods

#### `getGradingScalesByGym(gymId)`
Fetches grading scales for a specific gym.

```javascript
const grades = await getGradingScalesByGym(1);
// Returns: { success: true, data: [...], count: 12 }
```

### Session Methods

#### `createClimbSession(sessionData)`
Creates a new climbing session.

```javascript
const sessionData = {
  user_id: 1,
  branch_id: 2,
  date_time: new Date().toISOString()
};

const session = await createClimbSession(sessionData);
// Returns: { success: true, data: { id: 5, ... } }
```

#### `getClimbsByUser(userId)`
Gets all climbs for a user with gym/branch details.

```javascript
const climbs = await getClimbsByUser(1);
// Returns: { success: true, data: [...], count: 5 }
```

### Log Methods

#### `createClimbLog(logData)`
Creates a new climb log entry.

```javascript
const logData = {
  climb_id: 5,
  grade_value: '5',
  status: 'Send',
  attempt: 3,
  image: 'uri/to/image.jpg',
  note: 'Great route!'
};

const log = await createClimbLog(logData);
// Returns: { success: true, data: { id: 12, ... } }
```

## Error Handling

The service includes built-in error handling with helpful utilities:

### Error Helper Functions

```javascript
import { getErrorMessage, isNetworkError, isApiError } from '../services/api';

// Get user-friendly error message
try {
  await getAllGyms();
} catch (error) {
  const message = getErrorMessage(error);
  Alert.alert('Error', message);
}

// Check error types
if (isNetworkError(error)) {
  // Handle network issues
} else if (isApiError(error)) {
  // Handle API errors (4xx/5xx)
}
```

### Automatic Error Logging

All API calls automatically log errors to the console with context.

## Advanced Usage

### Custom Axios Instance

For advanced usage, you can import the configured axios instance:

```javascript
import { api } from '../services/api';

// Add custom headers
api.defaults.headers.common['Custom-Header'] = 'value';

// Make custom requests
const response = await api.get('/custom-endpoint');
```

### Update Base URL Dynamically

```javascript
import { updateApiBaseUrl, getApiBaseUrl } from '../services/api';

// Switch to production
updateApiBaseUrl('https://api.production.com');

// Get current URL
const currentUrl = getApiBaseUrl();
```

### Test Connection

```javascript
import { testConnection } from '../services/api';

const isConnected = await testConnection();
// Returns server response or throws error
```

## Request/Response Interceptors

The service includes axios interceptors for:

- **Request Interceptor**: Automatically adds auth tokens (when implemented)
- **Response Interceptor**: Handles common errors and provides user-friendly messages

## Network Configuration

### Timeout
All requests have a 10-second timeout. Modify in `services/api.js`:

```javascript
const api = axios.create({
  // ... other config
  timeout: 15000, // 15 seconds
});
```

### Headers
Default JSON content-type is set. Add custom headers as needed.

## Error Response Format

API errors follow this structure:

```javascript
{
  response: {
    status: 400,
    data: {
      error: 'Validation error',
      message: 'branch_id is required'
    }
  }
}
```

## Best Practices

1. **Always wrap API calls in try-catch blocks**
2. **Use the error helper functions** for consistent error handling
3. **Check network connectivity** before making requests
4. **Handle loading states** in your components
5. **Update base URL** for different environments

## Example Component Usage

```javascript
import React, { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { getAllGyms, getErrorMessage } from '../services/api';

const GymList = () => {
  const [gyms, setGyms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadGyms();
  }, []);

  const loadGyms = async () => {
    try {
      setLoading(true);
      const response = await getAllGyms();
      setGyms(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <ActivityIndicator />;
  if (error) return <Text>Error: {error}</Text>;

  return (
    <View>
      {gyms.map(gym => (
        <Text key={gym.id}>{gym.name}</Text>
      ))}
    </View>
  );
};
```

## Troubleshooting

### "Network Error" - Check IP Address
Make sure the IP address in `API_BASE_URL` matches your computer's network IP.

### "Timeout" - Slow Network
Increase the timeout value or check network speed.

### "404 Not Found" - Wrong Endpoint
Verify the endpoint URLs match your backend routes.

### Authentication Errors
Implement token handling in the request interceptor when you add authentication.
