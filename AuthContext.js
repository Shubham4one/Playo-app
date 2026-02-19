import React, {createContext, useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {jwtDecode} from 'jwt-decode';
import 'core-js/stable/atob';

const AuthContext = createContext();
const THEME_STORAGE_KEY = 'theme_mode';

const AuthProvider = ({children}) => {
  const [token, setToken] = useState('');
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [themeMode, setThemeMode] = useState('light');

  const [upcomingGames, setUpcomingGames] = useState([]);

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      const userToken = await AsyncStorage.getItem('token');
      if (!userToken) {
        setToken('');
        setIsLoading(false);
        return;
      }

      try {
        const decodedToken = jwtDecode(userToken);
        setToken(userToken);
        setUserId(decodedToken?.userId || '');
      } catch (error) {
        await AsyncStorage.removeItem('token');
        setToken('');
        setUserId('');
      }
      setIsLoading(false);
    } catch (error) {
      console.log('error', error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setUserId('');
      return;
    }
    try {
      const decodedToken = jwtDecode(token);
      setUserId(decodedToken?.userId || '');
    } catch (error) {
      console.log('error decoding token', error);
      setUserId('');
    }
  }, [token]);
  useEffect(() => {
    isLoggedIn();
  }, []);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (storedTheme === 'light' || storedTheme === 'dim') {
          setThemeMode(storedTheme);
        }
      } catch (error) {
        console.log('error loading theme', error);
      }
    };
    loadTheme();
  }, []);

  const toggleThemeMode = async () => {
    const nextTheme = themeMode === 'light' ? 'dim' : 'light';
    setThemeMode(nextTheme);
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch (error) {
      console.log('error saving theme', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        isLoading,
        setToken,
        userId,
        setUserId,
        upcomingGames,
        setUpcomingGames,
        themeMode,
        toggleThemeMode,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export {AuthContext, AuthProvider};
