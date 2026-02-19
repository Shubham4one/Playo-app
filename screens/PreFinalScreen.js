import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {useEffect, useContext, useState} from 'react';
import axios from 'axios';
import {AuthContext} from '../AuthContext';
import {getRegistrationProgress} from '../registrationUtils';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL from '../config/apiConfig';

const PreFinalScreen = () => {
  const {setToken} = useContext(AuthContext);
  const [userData, setUserData] = useState();
  const [isRegistering, setIsRegistering] = useState(false);
  useEffect(() => {
    getAllUserData();
  }, []);
  const getAllUserData = async () => {
    try {
      const screens = ['Register', 'Password', 'Name', 'Image'];

      let userData = {};

      for (const screenName of screens) {
        const screenData = await getRegistrationProgress(screenName);
        if (screenData) {
          userData = {...userData, ...screenData};
        }
      }

      setUserData(userData);
    } catch (error) {
      console.log('Error', error);
    }
  };
  const clearAllScreenData = async () => {
    try {
      const screens = ['Register', 'Password', 'Name', 'Image'];

      for (const screenName of screens) {
        const key = `registration_progress_${screenName}`;
        await AsyncStorage.removeItem(key);
      }

      console.log('All screen data cleared!');
    } catch (error) {
      console.log('Error', error);
    }
  };

  console.log(userData);
  const registerUser = async () => {
    if (
      !userData ||
      !userData.email ||
      !userData.password ||
      !userData.firstName
    ) {
      Alert.alert(
        'Missing details',
        'Please complete all registration steps first.',
      );
      return;
    }

    try {
      setIsRegistering(true);
      const response = await axios.post(`${API_BASE_URL}/register`, userData);
      const authToken = response?.data?.token;

      if (!authToken) {
        Alert.alert('Registration failed', 'Token not received from server.');
        return;
      }

      await AsyncStorage.setItem('token', authToken);
      setToken(authToken);
      clearAllScreenData();
    } catch (error) {
      console.log('Error', error);
      if (error?.response) {
        Alert.alert(
          'Registration failed',
          error?.response?.data?.error ||
            error?.response?.data?.message ||
            'Server error while creating user.',
        );
      } else {
        Alert.alert(
          'Registration failed',
          'Server connect nahi hua. Ensure backend port 8000 pe run ho raha hai.',
        );
      }
    } finally {
      setIsRegistering(false);
    }
  };
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: 'white'}}>
      <View style={{marginTop: 80}}>
        <Text
          style={{
            fontSize: 32,
            fontWeight: 'bold',
            fontFamily: 'GeezaPro-Bold',
            marginLeft: 20,
          }}>
          All set to register
        </Text>
        <Text
          style={{
            fontSize: 32,
            fontWeight: 'bold',
            fontFamily: 'GeezaPro-Bold',
            marginLeft: 20,
            marginTop: 10,
          }}>
          Setting up your profile for you
        </Text>
      </View>

      <Pressable
        disabled={isRegistering}
        onPress={registerUser}
        style={{
          backgroundColor: isRegistering ? '#8fdc90' : '#03C03C',
          padding: 15,
          marginTop: 'auto',
        }}>
        <Text
          style={{
            textAlign: 'center',
            color: 'white',
            fontWeight: '600',
            fontSize: 15,
          }}>
          {isRegistering ? 'Registering...' : 'Finish Registering'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
};

export default PreFinalScreen;

const styles = StyleSheet.create({});
