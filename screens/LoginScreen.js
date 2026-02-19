import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import React, {useContext, useEffect, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthContext} from '../AuthContext';
import axios from 'axios';
import API_BASE_URL from '../config/apiConfig';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigation = useNavigation();
  const {token, setToken} = useContext(AuthContext);
  const {width} = useWindowDimensions();
  const formWidth = Math.min(width - 28, 420);


  // Token state is managed by AuthContext
  // When token is set, NavigationContainer automatically switches to MainStack

  const handleLogin = async () => {
    const user = {
      email,
      password,
    };

    try {
      setIsSubmitting(true);
      const response = await axios.post(`${API_BASE_URL}/login`, user);
      const authToken = response?.data?.token;
      if (!authToken) {
        Alert.alert('Login failed', 'Token not received from server.');
        return;
      }
      await AsyncStorage.setItem('token', authToken);
      setToken(authToken);
    } catch (error) {
      console.log('Email login error', error?.response?.data || error.message);
      Alert.alert('Login failed', 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}>
          <View style={styles.titleWrap}>
            <Text style={styles.title}>Login to your account</Text>
          </View>

          <View style={[styles.form, {width: formWidth}]}>
            <View>
              <Text style={styles.label}>Email</Text>
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholderTextColor="#BEBEBE"
                style={styles.input}
                placeholder="Enter your email"
              />

              <Text style={styles.labelSecondary}>Password</Text>
              <TextInput
                secureTextEntry={true}
                value={password}
                onChangeText={setPassword}
                placeholderTextColor="#BEBEBE"
                style={styles.input}
                placeholder="Enter your password"
              />
            </View>

            <Pressable
              disabled={isSubmitting}
              onPress={handleLogin}
              style={styles.loginButton}>
              <Text style={styles.loginButtonText}>
                {isSubmitting ? 'Please wait...' : 'Login'}
              </Text>
            </Pressable>

            <Pressable onPress={() => navigation.navigate('Register')}>
              <Text style={styles.registerText}>
                Don't have an account? Sign Up
              </Text>
            </Pressable>
          </View>

          <View style={styles.logoWrap}>
            <Image
              style={styles.logo}
              source={{
                uri: 'https://playo-website.gumlet.io/playo-website-v2/logos-icons/new-logo-playo.png?q=50',
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: 'white',
  },
  container: {
    flex: 1,
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  keyboardWrap: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
  },
  titleWrap: {
    marginTop: 68,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '500',
  },
  form: {
    marginTop: 42,
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: 'gray',
  },
  labelSecondary: {
    fontSize: 18,
    fontWeight: '600',
    color: 'gray',
    marginTop: 24,
  },
  input: {
    width: '100%',
    marginTop: 14,
    borderBottomColor: '#BEBEBE',
    borderBottomWidth: 1,
    paddingBottom: 10,
    fontSize: 15,
    color: '#1F1F1F',
    backgroundColor: 'white',
    paddingLeft: 0,
  },
  loginButton: {
    width: '62%',
    alignSelf: 'center',
    backgroundColor: 'green',
    paddingVertical: 14,
    marginTop: 44,
    borderRadius: 6,
    minWidth: 170,
    maxWidth: 250,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  registerText: {
    textAlign: 'center',
    color: 'gray',
    fontSize: 16,
    marginTop: 12,
  },
  logoWrap: {
    marginTop: 46,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 12,
  },
  logo: {
    width: 110,
    height: 60,
    resizeMode: 'contain',
  },
});
