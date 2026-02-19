import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  Switch,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {useContext} from 'react';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {GoogleSignin} from '@react-native-google-signin/google-signin';
import {AuthContext} from '../AuthContext';
import {useNavigation} from '@react-navigation/native';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const {setToken, setUserId, setUpcomingGames, themeMode, toggleThemeMode} =
    useContext(AuthContext);
  const isDim = themeMode === 'dim';
  const screenBg = isDim ? '#0F1722' : '#F6F8FC';
  const cardBg = isDim ? '#1A2433' : '#FFFFFF';
  const textPrimary = isDim ? '#EAF1FF' : '#0F2137';
  const textSecondary = isDim ? '#9FB0C6' : 'gray';
  const iconBg = isDim ? '#2A374A' : '#E0E0E0';
  const lineColor = isDim ? '#2F3B4F' : '#E0E0E0';

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.removeItem('token');
            try {
              await GoogleSignin.signOut();
            } catch (error) {
              console.log('Google sign out skipped', error?.message || error);
            }
            setToken('');
            setUserId('');
            setUpcomingGames([]);
          } catch (error) {
            console.log('Logout failed', error);
            Alert.alert('Logout failed', 'Please try again.');
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: screenBg}}>
      <ScrollView style={{backgroundColor: screenBg}}>
        <View style={{padding: 12}}>
          <View
            style={{backgroundColor: cardBg, padding: 10, borderRadius: 10}}>
            <Pressable
              style={{flexDirection: 'row', alignItems: 'center', gap: 10}}
              onPress={() => navigation.navigate('MyBookings')}>
              <View style={[styles.iconWrap, {backgroundColor: iconBg}]}>
                <AntDesign name="calendar" size={24} color="green" />
              </View>
              <View>
                <Text style={[styles.title, {color: textPrimary}]}>
                  My Bookings
                </Text>
                <Text style={[styles.subtitle, {color: textSecondary}]}>
                  View Transactions & Receipts
                </Text>
              </View>
            </Pressable>

            <View style={[styles.separatorMargin, {borderColor: lineColor}]} />

            <View style={styles.rowSwitch}>
              <View style={[styles.iconWrap, {backgroundColor: iconBg}]}>
                <Ionicons name="moon-outline" size={22} color="green" />
              </View>
              <View style={{flex: 1}}>
                <Text style={[styles.title, {color: textPrimary}]}>
                  Dim Theme
                </Text>
                <Text style={[styles.subtitle, {color: textSecondary}]}>
                  Use a softer dark look
                </Text>
              </View>
              <Switch
                value={isDim}
                onValueChange={toggleThemeMode}
                thumbColor={isDim ? '#EAF1FF' : '#FFFFFF'}
                trackColor={{false: '#C9D2DE', true: '#26A269'}}
              />
            </View>
            <View style={[styles.separatorMargin, {borderColor: lineColor}]} />

            <Pressable onPress={handleLogout} style={styles.row}>
              <View style={[styles.iconWrap, {backgroundColor: iconBg}]}>
                <MaterialIcons name="logout" size={24} color="green" />
              </View>
              <View>
                <Text style={[styles.title, {color: textPrimary}]}>Logout</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
  },
  subtitle: {
    marginTop: 7,
    color: 'gray',
  },
  separator: {
    height: 1,
    borderColor: '#E0E0E0',
    borderWidth: 0.5,
  },
  separatorMargin: {
    height: 1,
    borderColor: '#E0E0E0',
    borderWidth: 0.5,
    marginTop: 15,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 15,
    marginBottom: 10,
  },
  rowSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 15,
    marginBottom: 8,
  },
});
