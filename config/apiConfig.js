import {Platform} from 'react-native';

// PC IP: 10.247.93.136
// Backend runs on port 8000

const API_BASE_URL =
  Platform.OS === 'android'
    ? 'http://10.247.93.136:8000'
    : 'http://localhost:8000';

export default API_BASE_URL;
