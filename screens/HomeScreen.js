import React, {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  useRef,
} from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  Platform,
  Animated,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import {AuthContext} from '../AuthContext';
import API_BASE_URL from '../config/apiConfig';

const CARD_SPOTLIGHT = [
  {
    id: '10',
    image:
      'https://playov2.gumlet.io/v3_homescreen/marketing_journey/Tennis%20Spotlight.png',
    title: 'Serve Better',
    subtitle: 'Master your opening serve',
  },
  {
    id: '11',
    image:
      'https://playov2.gumlet.io/v3_homescreen/marketing_journey/playo_spotlight_08.png',
    title: 'Find a Coach',
    subtitle: 'Train with verified experts',
  },
  {
    id: '12',
    image:
      'https://playov2.gumlet.io/v3_homescreen/marketing_journey/playo_spotlight_03.png',
    title: 'Winning Hacks',
    subtitle: 'Smart practice shortcuts',
  },
];

const HomeScreen = () => {
  const DEFAULT_PROFILE_IMAGE =
    'https://cdn-icons-png.flaticon.com/128/149/149071.png';

  const navigation = useNavigation();
  const {userId, themeMode} = useContext(AuthContext);
  const [upcomingGames, setUpcomingGames] = useState([]);
  const [user, setUser] = useState(null);
  const [avatarUri, setAvatarUri] = useState(DEFAULT_PROFILE_IMAGE);
  const isDim = themeMode === 'dim';
  const iconColor = isDim ? '#D5E2F5' : '#172B4D';
  const headerTextColor = isDim ? '#EAF1FF' : '#172B4D';
  const screenBg = isDim ? '#0F1722' : '#F4F7FB';

  const hasUpcomingGames = upcomingGames.length > 0;

  useEffect(() => {
    const profileImage = user?.user?.image;
    const isValidRemoteImage =
      typeof profileImage === 'string' &&
      (profileImage.startsWith('http://') || profileImage.startsWith('https://'));

    setAvatarUri(isValidRemoteImage ? profileImage : DEFAULT_PROFILE_IMAGE);
  }, [user, DEFAULT_PROFILE_IMAGE]);

  // Initialize animated values for spotlight cards
  const spotlightScaleAnims = useRef(
    CARD_SPOTLIGHT.map(() => new Animated.Value(1))
  ).current;

  useLayoutEffect(() => {
    navigation.setOptions({
      headerTitle: '',
      headerLeft: () => (
        <View style={styles.headerLeft}>
          <Text style={[styles.locationText, {color: headerTextColor}]}>
            Playo
          </Text>
        </View>
      ),
      headerRight: () => (
        <View style={styles.headerRight}>
          <Pressable onPress={() => navigation.navigate('ProfileDetail')}>
            <Image
              style={styles.avatar}
              source={{uri: avatarUri}}
              onError={() => setAvatarUri(DEFAULT_PROFILE_IMAGE)}
            />
          </Pressable>
        </View>
      ),
      headerStyle: {
        backgroundColor: screenBg,
      },
    });
  }, [navigation, avatarUri, headerTextColor, iconColor, screenBg, DEFAULT_PROFILE_IMAGE]);

  const fetchUser = useCallback(async () => {
    if (!userId) {
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/user/${userId}`);
      setUser(response.data);
    } catch (error) {
      // Keep UI usable when backend is temporarily unavailable.
      setUser({
        user: {
          image: DEFAULT_PROFILE_IMAGE,
        },
      });
    }
  }, [API_BASE_URL, userId, DEFAULT_PROFILE_IMAGE]);

  const fetchUpcomingGames = useCallback(async () => {
    if (!userId) {
      return;
    }
    try {
      const response = await axios.get(
        `${API_BASE_URL}/upcoming?userId=${userId}`,
      );
      setUpcomingGames(response.data || []);
    } catch (error) {
      console.log('Failed to fetch upcoming games');
    }
  }, [API_BASE_URL, userId]);

  useFocusEffect(
    useCallback(() => {
      fetchUser();
      fetchUpcomingGames();
    }, [fetchUser, fetchUpcomingGames]),
  );

  const statsText = useMemo(() => {
    if (hasUpcomingGames) {
      return `${upcomingGames.length} game(s) lined up`;
    }
    return 'No games lined up today';
  }, [hasUpcomingGames, upcomingGames.length]);

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: screenBg}]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.heroCard}>
        <View style={styles.heroRow}>
          <View style={styles.heroIconWrap}>
            <MaterialCommunityIcons name="fire" size={22} color="#FF6B35" />
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroTitle}>Set Your Weekly Fit Goal</Text>
            <Text style={styles.heroSubtitle}>
              Build a streak. Stay game ready.
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.calendarCard}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>GEAR UP FOR YOUR GAME</Text>
        </View>

        <View style={styles.calendarBody}>
          <View style={styles.calendarContent}>
            <View style={styles.calendarHeader}>
              <Text style={styles.calendarTitle}>Badminton Activity</Text>
            </View>

            <Text style={styles.calendarSub}>{statsText}</Text>

            <Pressable
              onPress={() =>
                navigation.navigate('PLAY', {initialOption: 'Calendar'})
              }
              style={styles.calendarPrimaryBtn}>
              <Text style={styles.calendarPrimaryBtnText}>Open Calendar</Text>
            </Pressable>
          </View>

          <View style={styles.calendarSideCard}>
            <View style={styles.calendarSideIconWrap}>
              <Ionicons name="calendar-outline" size={22} color="#1E5CB3" />
            </View>
            <Text style={styles.calendarSideCount}>{upcomingGames.length}</Text>
            <Text style={styles.calendarSideLabel}>Upcoming</Text>
          </View>
        </View>
      </View>

      <View style={styles.quickRow}>
        <Pressable
          onPress={() => navigation.navigate('PLAY')}
          style={styles.quickCard}>
          <Image
            style={styles.quickImage}
            source={{
              uri: 'https://images.pexels.com/photos/262524/pexels-photo-262524.jpeg?auto=compress&cs=tinysrgb&w=800',
            }}
          />
          <View style={styles.quickBody}>
            <Text style={styles.quickTitle}>Play</Text>
            <Text style={styles.quickDesc}>
              Find players and join activities
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate('BOOK')}
          style={styles.quickCard}>
          <Image
            style={styles.quickImage}
            source={{
              uri: 'https://images.pexels.com/photos/3660204/pexels-photo-3660204.jpeg?auto=compress&cs=tinysrgb&w=800',
            }}
          />
          <View style={styles.quickBody}>
            <Text style={styles.quickTitle}>Book</Text>
            <Text style={styles.quickDesc}>Reserve nearby venues fast</Text>
          </View>
        </Pressable>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoIconWrapGreen}>
          <AntDesign name="addusergroup" size={22} color="#0B7F57" />
        </View>
        <View>
          <Text style={styles.infoTitle}>Groups</Text>
          <Text style={styles.infoDesc}>Connect, compete and discuss</Text>
        </View>
      </View>

      <View style={styles.infoCard}>
        <View style={styles.infoIconWrapYellow}>
          <Ionicons name="tennisball-outline" size={22} color="#3D3D00" />
        </View>
        <View>
          <Text style={styles.infoTitle}>Game Time Activities</Text>
          <Text style={styles.infoDesc}>355 Playo hosted games</Text>
        </View>
      </View>

      <View style={styles.spotlightCard}>
        <Text style={styles.spotlightTitle}>Spotlight</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CARD_SPOTLIGHT.map((item, index) => (
            <Pressable
              key={item.id}
              onPressIn={() => {
                Animated.spring(spotlightScaleAnims[index], {
                  toValue: 0.95,
                  useNativeDriver: true,
                }).start();
              }}
              onPressOut={() => {
                Animated.spring(spotlightScaleAnims[index], {
                  toValue: 1,
                  useNativeDriver: true,
                }).start();
              }}>
              <Animated.View
                style={[
                  styles.spotlightItem,
                  {transform: [{scale: spotlightScaleAnims[index]}]},
                ]}>
                <Image source={{uri: item.image}} style={styles.spotlightImage} />
                <View style={styles.spotlightOverlay}>
                  <Text style={styles.spotlightItemTitle}>{item.title}</Text>
                  <Text style={styles.spotlightItemSub}>{item.subtitle}</Text>
                </View>
              </Animated.View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={styles.brandWrap}>
        <Image
          style={styles.brandImage}
          source={{
            uri: 'https://playo-website.gumlet.io/playo-website-v2/logos-icons/new-logo-playo.png?q=50',
          }}
        />
        <Text style={styles.brandText}>Your sports community app</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    marginLeft: 14,
    fontSize: 15,
    color: '#172B4D',
    fontWeight: '600',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: 14,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  heroCard: {
    backgroundColor: '#E8F7ED',
    marginHorizontal: 14,
    marginTop: 12,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#D2F0DB',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTextWrap: {
    flex: 1,
  },
  heroTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#133A1C',
  },
  heroSubtitle: {
    marginTop: 4,
    fontSize: 13,
    color: '#2F5F3A',
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E8EDF3',
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EBEFF5',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#4A5B70',
    fontSize: 12,
    fontWeight: '700',
  },
  calendarHeader: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarBody: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  calendarContent: {
    flex: 1,
  },
  calendarTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#15263B',
  },
  calendarSub: {
    marginTop: 8,
    color: '#5D6B7A',
    fontSize: 14,
  },
  calendarPrimaryBtn: {
    marginTop: 14,
    alignSelf: 'flex-start',
    backgroundColor: '#EAF2FF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  calendarPrimaryBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#215BBE',
  },
  calendarSideCard: {
    width: 92,
    borderRadius: 12,
    backgroundColor: '#F2F7FF',
    borderWidth: 1,
    borderColor: '#DDE8FA',
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  calendarSideIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#E3EEFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarSideCount: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '700',
    color: '#183A66',
  },
  calendarSideLabel: {
    marginTop: 2,
    fontSize: 11,
    fontWeight: '600',
    color: '#607999',
  },
  quickRow: {
    marginTop: 12,
    marginHorizontal: 14,
    flexDirection: 'row',
    gap: 10,
  },
  quickCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8EDF3',
  },
  quickImage: {
    width: '100%',
    height: 112,
  },
  quickBody: {
    padding: 10,
  },
  quickTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16283D',
  },
  quickDesc: {
    marginTop: 6,
    fontSize: 13,
    color: '#667587',
  },
  infoCard: {
    marginTop: 10,
    marginHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    padding: 12,
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  infoIconWrapGreen: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#D4F5E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIconWrapYellow: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#FFF3BF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#16283D',
  },
  infoDesc: {
    marginTop: 4,
    fontSize: 13,
    color: '#667587',
  },
  spotlightCard: {
    marginTop: 12,
    marginHorizontal: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8EDF3',
    padding: 12,
  },
  spotlightTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#16283D',
  },
  spotlightItem: {
    marginTop: 12,
    marginRight: 10,
    width: 210,
    height: 250,
    borderRadius: 14,
    overflow: 'hidden',
  },
  spotlightImage: {
    width: '100%',
    height: '100%',
  },
  spotlightOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(8,16,28,0.55)',
    padding: 10,
  },
  spotlightItemTitle: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  spotlightItemSub: {
    marginTop: 4,
    color: '#D8E7FF',
    fontSize: 12,
  },
  brandWrap: {
    marginTop: 20,
    marginBottom: 26,
    alignItems: 'center',
  },
  brandImage: {
    width: 120,
    height: 70,
    resizeMode: 'contain',
  },
  brandText: {
    marginTop: 2,
    color: '#67778A',
    fontSize: 13,
  },
});

export default HomeScreen;
