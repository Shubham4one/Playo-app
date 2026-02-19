/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Platform,
  LogBox,
} from 'react-native';

import {
  Colors,
  DebugInstructions,
  Header,
  LearnMoreLinks,
  ReloadInstructions,
} from 'react-native/Libraries/NewAppScreen';
import AntDesign from 'react-native-vector-icons/AntDesign';
import StackNavigator from './navigation/StackNavigator';
import {AuthProvider} from './AuthContext';
import {ModalPortal} from 'react-native-modals';
import axios from 'axios';

function Section({children, title}) {
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <View style={styles.sectionContainer}>
      <Text
        style={[
          styles.sectionTitle,
          {
            color: isDarkMode ? Colors.white : Colors.black,
          },
        ]}>
        {title}
      </Text>
      <Text
        style={[
          styles.sectionDescription,
          {
            color: isDarkMode ? Colors.light : Colors.dark,
          },
        ]}>
        {children}
      </Text>
    </View>
  );
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const LOCAL_API_BASE_URL = 'http://localhost:8000';
  const EMULATOR_API_BASE_URL = 'http://10.0.2.2:8000';

  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };

  useEffect(() => {
    LogBox.ignoreLogs([
      'Support for defaultProps will be removed from function components',
    ]);

    const requestInterceptorId = axios.interceptors.request.use(config => {
      if (Platform.OS === 'android' && typeof config?.url === 'string') {
        if (config.url.startsWith(LOCAL_API_BASE_URL)) {
          return {
            ...config,
            url: config.url.replace(LOCAL_API_BASE_URL, EMULATOR_API_BASE_URL),
          };
        }
      }
      return config;
    });

    const responseInterceptorId = axios.interceptors.response.use(
      response => response,
      async error => {
        const config = error?.config;
        const url = config?.url;

        if (
          Platform.OS === 'android' &&
          !config?._hostRetry &&
          !error?.response &&
          typeof url === 'string'
        ) {
          if (url.startsWith(LOCAL_API_BASE_URL)) {
            return axios({
              ...config,
              _hostRetry: true,
              url: url.replace(LOCAL_API_BASE_URL, EMULATOR_API_BASE_URL),
            });
          }

          if (url.startsWith(EMULATOR_API_BASE_URL)) {
            return axios({
              ...config,
              _hostRetry: true,
              url: url.replace(EMULATOR_API_BASE_URL, LOCAL_API_BASE_URL),
            });
          }
        }

        return Promise.reject(error);
      },
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptorId);
      axios.interceptors.response.eject(responseInterceptorId);
    };
  }, []);

  return (
    <AuthProvider>
      <StackNavigator />
      <ModalPortal />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  sectionDescription: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '400',
  },
  highlight: {
    fontWeight: '700',
  },
});

export default App;
