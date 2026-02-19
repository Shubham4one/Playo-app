import React, {useContext} from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Pressable} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import SimpleLineIcons from 'react-native-vector-icons/SimpleLineIcons';

import {NavigationContainer} from '@react-navigation/native';

// import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from '../screens/HomeScreen';
import PlayScreen from '../screens/PlayScreen';
import BookScreen from '../screens/BookScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ProfileScreen from '../screens/ProfileScreen';
import VenueInfoScreen from '../screens/VenueInfoScreen';
import SlotScreen from '../screens/SlotScreen';
import CreateActivity from '../screens/CreateActivity';
import StartScreen from '../screens/StartScreen';
import OtpScreen from '../screens/OtpScreen';
import NameScreen from '../screens/NameScreen';
import SelectImage from '../screens/SelectImage';
import PreFinalScreen from '../screens/PreFinalScreen';
import {AuthContext} from '../AuthContext';
import SelectTimeScreen from '../screens/SelectTimeScreen';
import GameSetUpScreen from '../screens/GameSetUpScreen';
import ProfileDetailScreen from '../screens/ProfileDetailScreen';
import PasswordScreen from '../screens/PasswordScreen';
import ManageRequests from '../screens/ManageRequests';
import PlayersScreen from '../screens/PlayersScreen';
import TagVenueScreen from '../screens/TagVenueScreen';
import PaymentScreen from '../screens/PaymentScreen';
import SplashScreen from '../screens/SplashScreen';
import MyBookingsScreen from '../screens/MyBookingsScreen';
import EditProfileScreen from '../screens/EditProfileScreen';

const StackNavigator = () => {
  const Stack = createNativeStackNavigator();
  const Tab = createBottomTabNavigator();

  const {isLoading, token, themeMode} = useContext(AuthContext);
  const isDim = themeMode === 'dim';

  function BottomTabs() {
    return (
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: isDim ? '#55E39A' : '#0A8A4B',
          tabBarInactiveTintColor: isDim ? '#9BA9BA' : '#738296',
          tabBarStyle: {
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: 12,
            height: 68,
            borderRadius: 18,
            borderTopWidth: 0,
            backgroundColor: isDim ? '#172333' : '#FFFFFF',
            elevation: 10,
            shadowColor: isDim ? '#000000' : '#0A1828',
            shadowOffset: {width: 0, height: 8},
            shadowOpacity: 0.12,
            shadowRadius: 14,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '700',
          },
          tabBarButton: props => (
            <Pressable
              {...props}
              style={({pressed}) => {
                const selected = props?.accessibilityState?.selected;
                return [
                  props.style,
                  {
                    marginHorizontal: 4,
                  },
                  {
                    borderRadius: 14,
                    transform: [{scale: pressed ? 0.96 : 1}],
                    opacity: pressed ? 0.9 : 1,
                    backgroundColor: pressed
                      ? isDim
                        ? '#2A3B52'
                        : '#DDEBFF'
                      : selected
                      ? isDim
                        ? '#223248'
                        : '#EAF2FF'
                      : 'transparent',
                  },
                ];
              }}
            />
          ),
        }}>
        <Tab.Screen
          name="HOME"
          component={HomeScreen}
          options={{
            headerShown: true,
            tabBarIcon: ({focused}) =>
              focused ? (
                <Ionicons
                  name="home-outline"
                  size={22}
                  color={isDim ? '#55E39A' : '#0A8A4B'}
                />
              ) : (
                <Ionicons
                  name="home-outline"
                  size={22}
                  color={isDim ? '#9BA9BA' : '#738296'}
                />
              ),
          }}
        />

        <Tab.Screen
          name="PLAY"
          component={PlayScreen}
          options={{
            headerShown: false,
            tabBarIcon: ({focused}) =>
              focused ? (
                <AntDesign
                  name="addusergroup"
                  size={22}
                  color={isDim ? '#55E39A' : '#0A8A4B'}
                />
              ) : (
                <AntDesign
                  name="addusergroup"
                  size={22}
                  color={isDim ? '#9BA9BA' : '#738296'}
                />
              ),
          }}
        />
        <Tab.Screen
          name="BOOK"
          component={BookScreen}
          options={{
            headerShown: false,
            tabBarIcon: ({focused}) =>
              focused ? (
                <SimpleLineIcons
                  name="book-open"
                  size={20}
                  color={isDim ? '#55E39A' : '#0A8A4B'}
                />
              ) : (
                <SimpleLineIcons
                  name="book-open"
                  size={20}
                  color={isDim ? '#9BA9BA' : '#738296'}
                />
              ),
          }}
        />
        <Tab.Screen
          name="PROFILE"
          component={ProfileScreen}
          options={{
            headerShown: false,
            tabBarIcon: ({focused}) =>
              focused ? (
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={isDim ? '#55E39A' : '#0A8A4B'}
                />
              ) : (
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={isDim ? '#9BA9BA' : '#738296'}
                />
              ),
          }}
        />
      </Tab.Navigator>
    );
  }

  const AuthStack = () => {
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="Start"
          component={StartScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Password"
          component={PasswordScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Otp"
          component={OtpScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Name"
          component={NameScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Image"
          component={SelectImage}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="PreFinal"
          component={PreFinalScreen}
          options={{headerShown: false}}
        />
      </Stack.Navigator>
    );
  };
  function MainStack() {
    return (
      <Stack.Navigator>
        <Stack.Screen
          name="Main"
          component={BottomTabs}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Venue"
          component={VenueInfoScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Create"
          component={CreateActivity}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Slot"
          component={SlotScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Game"
          component={GameSetUpScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen name="Time" component={SelectTimeScreen} />
        <Stack.Screen name="ProfileDetail" component={ProfileDetailScreen} />
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{title: 'Edit Profile'}}
        />
        <Stack.Screen
          name="MyBookings"
          component={MyBookingsScreen}
          options={{title: 'My Bookings'}}
        />
        <Stack.Screen
          name="Manage"
          component={ManageRequests}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Players"
          component={PlayersScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="TagVenue"
          component={TagVenueScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Payment"
          component={PaymentScreen}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{headerShown: false}}
        />
      </Stack.Navigator>
    );
  }

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <NavigationContainer>
      {token === null || token === '' ? <AuthStack /> : <MainStack />}
    </NavigationContainer>
  );
};

export default StackNavigator;
