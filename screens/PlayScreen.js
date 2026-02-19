import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  Image,
  Pressable,
  ScrollView,
  FlatList,
  Platform,
} from 'react-native';
import React, {useCallback, useContext, useEffect, useState} from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useFocusEffect, useNavigation, useRoute} from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {jwtDecode} from 'jwt-decode';
import Game from '../components/Game';
import {AuthContext} from '../AuthContext';
import UpComingGame from '../components/UpComingGame';
import API_BASE_URL from '../config/apiConfig';

const PlayScreen = () => {
  const DEFAULT_PROFILE_IMAGE =
    'https://cdn-icons-png.flaticon.com/128/149/149071.png';
  // const [option, setOption] = useState('My Sports');
  const [sport, setSport] = useState('All');
  const navigation = useNavigation();
  const [upcomingGames, setUpcomingGames] = useState([]);
  const [games, setGames] = useState([]);

  const route = useRoute();

  const [user, setUser] = useState('');

  const initialOption = route.params?.initialOption || 'My Sports';
  const [option, setOption] = useState(initialOption);

  useEffect(() => {
    if (initialOption) {
      setOption(initialOption);
    }
  }, [initialOption]);

  const {userId, themeMode} = useContext(AuthContext);
  const isDim = themeMode === 'dim';
  const screenBg = isDim ? '#0F1722' : '#FFFFFF';
  const panelBg = isDim ? '#1B2838' : '#FFFFFF';
  const panelTextColor = isDim ? '#EAF1FF' : '#000000';
  const [resolvedUserId, setResolvedUserId] = useState(userId || '');

  useEffect(() => {
    if (userId) {
      setResolvedUserId(userId);
    }
  }, [userId]);

  useEffect(() => {
    const loadUserIdFromToken = async () => {
      if (resolvedUserId) {
        return;
      }
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) {
          return;
        }
        const decodedToken = jwtDecode(token);
        setResolvedUserId(decodedToken?.userId || '');
      } catch (error) {
        console.log('error resolving userId in PlayScreen', error);
      }
    };

    loadUserIdFromToken();
  }, [resolvedUserId]);

  console.log('useriD', userId);

  useEffect(() => {
    fetchGames();
  }, []);

  console.log('games', games);

  const fetchGames = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/games`);
      setGames(response.data);
    } catch (error) {
      console.log('Failed to fetch games');
      // Handle error
    }
  };

  // console.log('games', games);

  useEffect(() => {
    if (resolvedUserId) {
      fetchUpcomingGames();
    }
  }, [resolvedUserId]);
  const fetchUpcomingGames = async () => {
    try {
      console.log('myysdyfydyfdf', resolvedUserId);
      const response = await axios.get(
        `${API_BASE_URL}/upcoming?userId=${resolvedUserId}`,
      );
      setUpcomingGames(response.data);
    } catch (error) {
      console.log('Failed to fetch upcoming games');
    }
  };

  console.log(upcomingGames);
  const normalizeSport = value => {
    const raw = String(value || '').trim().toLowerCase();
    if (raw === 'all') {
      return 'all';
    }
    if (raw.includes('badminton')) {
      return 'badminton';
    }
    if (raw.includes('cricket') || raw.includes('cricekt')) {
      return 'cricket';
    }
    if (raw.includes('cycling')) {
      return 'cycling';
    }
    if (raw.includes('running')) {
      return 'running';
    }
    return raw;
  };

  const filteredGames = (Array.isArray(games) ? games : []).filter(game => {
    const selectedSport = normalizeSport(sport);
    if (selectedSport === 'all') {
      return true;
    }
    return normalizeSport(game?.sport) === selectedSport;
  });

  const allUpcomingGames = Array.isArray(upcomingGames) ? upcomingGames : [];

  useEffect(() => {
    if (resolvedUserId) {
      fetchUser();
    }
  }, [resolvedUserId]);
  const fetchUser = async () => {
    try {
      console.log('mysysy', resolvedUserId);
      const response = await axios.get(`${API_BASE_URL}/user/${resolvedUserId}`);
      setUser(response.data);
    } catch (error) {
      setUser({
        user: {
          image: DEFAULT_PROFILE_IMAGE,
        },
      });
    }
  };

  useEffect(() => {
    if (option === 'Calendar' && resolvedUserId) {
      fetchUpcomingGames();
    }
  }, [option, resolvedUserId]);

  useFocusEffect(
    useCallback(() => {
      if (resolvedUserId) {
        fetchGames();
        fetchUpcomingGames();
        fetchUser();
      }
    }, [resolvedUserId]),
  );
  return (
    <SafeAreaView style={{flex: 1, backgroundColor: screenBg}}>
      <View style={{padding: 12, backgroundColor: isDim ? '#152232' : '#223536'}}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
            <Text style={{fontSize: 16, fontWeight: '500', color: 'white'}}>
              Playo
            </Text>
            <MaterialIcons name="keyboard-arrow-down" size={24} color="white" />
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
            }}>
            <View>
              <Image
                style={{width: 30, height: 30, borderRadius: 15}}
                source={{
                  uri: user?.user?.image || DEFAULT_PROFILE_IMAGE,
                }}
              />
            </View>
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            marginVertical: 14,
          }}>
          <Pressable onPress={() => setOption('Calendar')}>
            <Text
              style={{
                fontWeight: '500',
                color: option == 'Calendar' ? '#12e04c' : 'white',
                fontSize: 15,
              }}>
              Calendar
            </Text>
          </Pressable>

          <Pressable onPress={() => setOption('My Sports')}>
            <Text
              style={{
                fontWeight: '500',
                color: option == 'My Sports' ? '#12e04c' : 'white',
                fontSize: 15,
              }}>
              My Sports
            </Text>
          </Pressable>

          <Pressable onPress={() => setOption('Other Sports')}>
            <Text
              style={{
                fontWeight: '500',
                color: option == 'Other Sports' ? '#12e04c' : 'white',
                fontSize: 15,
              }}>
              Other Sports
            </Text>
          </Pressable>
        </View>

        <View style={{marginVertical: 7}}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <Pressable
              onPress={() => setSport('All')}
              style={{
                padding: 10,
                borderColor: 'white',
                borderWidth: sport == 'All' ? 0 : 1,
                marginRight: 10,
                borderRadius: 8,
                backgroundColor: sport == 'All' ? '#1dbf22' : 'transparent',
              }}>
              <Text style={{color: 'white', fontWeight: '600', fontSize: 15}}>
                All
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setSport('Badminton')}
              style={{
                padding: 10,
                borderColor: 'white',
                borderWidth: sport == 'Badminton' ? 0 : 1,
                marginRight: 10,
                borderRadius: 8,
                backgroundColor:
                  sport == 'Badminton' ? '#1dbf22' : 'transparent',
              }}>
              <Text style={{color: 'white', fontWeight: '600', fontSize: 15}}>
                Badminton
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSport('Cricket')}
              style={{
                padding: 10,
                borderColor: 'white',
                borderWidth: sport == 'Cricket' ? 0 : 1,
                marginRight: 10,
                borderRadius: 8,
                backgroundColor: sport == 'Cricket' ? '#1dbf22' : 'transparent',
              }}>
              <Text style={{color: 'white', fontWeight: '600', fontSize: 15}}>
                Cricket
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSport('Cycling')}
              style={{
                padding: 10,
                borderColor: 'white',
                borderWidth: sport == 'Cycling' ? 0 : 1,
                marginRight: 10,
                borderRadius: 8,
                backgroundColor: sport == 'Cycling' ? '#1dbf22' : 'transparent',
              }}>
              <Text style={{color: 'white', fontWeight: '600', fontSize: 15}}>
                Cycling
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setSport('Running')}
              style={{
                padding: 10,
                borderColor: 'white',
                borderWidth: sport == 'Running' ? 0 : 1,
                marginRight: 10,
                borderRadius: 8,
                backgroundColor: sport == 'Running' ? '#1dbf22' : 'transparent',
              }}>
              <Text style={{color: 'white', fontWeight: '600', fontSize: 15}}>
                Running
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',
          padding: 12,
          backgroundColor: panelBg,
        }}>
        <Pressable onPress={() => navigation.navigate('Create')}>
          <Text style={{fontWeight: 'bold', color: panelTextColor}}>Create Game</Text>
        </Pressable>
      </View>

      {option == 'My Sports' && (
        <FlatList
          showsVerticalScrollIndicator={false}
          data={filteredGames}
          contentContainerStyle={{ paddingBottom: 200 }}
          keyExtractor={(item, index) => item?._id || `game-${index}`}
          renderItem={({item}) => <Game item={item} />}
          ListEmptyComponent={
            <Text style={{textAlign: 'center', marginTop: 20, color: 'gray'}}>
              No {sport} games found
            </Text>
          }
        />
      )}

      {option == 'Calendar' && (
        <FlatList
          data={allUpcomingGames}
          keyExtractor={(item, index) => item?._id || `upcoming-${index}`}
          renderItem={({item}) => <UpComingGame item={item} />}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <Text style={{textAlign: 'center', marginTop: 20, color: 'gray'}}>
              No upcoming games found
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
};

export default PlayScreen;

const styles = StyleSheet.create({});
