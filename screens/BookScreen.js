import {
  FlatList,
  Image,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import React, {useCallback, useMemo, useState} from 'react';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import VenueCard from '../components/VenueCard';
import SkeletonBlock from '../components/SkeletonBlock';
import axios from 'axios';
import {useNavigation} from '@react-navigation/native';
import {AuthContext} from '../AuthContext';
import API_BASE_URL from '../config/apiConfig';

const FALLBACK_VENUES = [
  {
    _id: 'offline-1',
    name: "DDSA - St.Joseph's Boys' High School (European)",
    image:
      'https://playo.gumlet.io/DDSASTJOSEPHSBOYSHIGHSCHOOLEUROPEANS20220919091705834667/DDSAStJosephsBoysHighSchoolEuropeans1666166846682.jpg?mode=crop&crop=smart&h=200&width=450&q=40&format=webp',
    newImage:
      'https://images.pexels.com/photos/3660204/pexels-photo-3660204.jpeg?auto=compress&cs=tinysrgb&w=800',
    address: 'Ashok Nagar',
    location:
      'No. 27, Museum Rd, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka',
    rating: 4.1,
    timings: '5.30 AM - 9:00 PM',
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {id: '10', name: 'Standard synthetic court 1', number: 1},
          {id: '11', name: 'Standard synthetic court 2', number: 2},
        ],
      },
    ],
    bookings: [],
  },
  {
    _id: 'offline-2',
    name: 'Panchajanya Badminton & Fitness Academy',
    image:
      'https://playo.gumlet.io/PANCHAJANYABADMINTONFITNESSACADEMY/panchajanyabadmintonfitnessacademy1597334767773.jpeg?mode=crop&crop=smart&h=200&width=450&q=40&format=webp',
    newImage:
      'https://images.pexels.com/photos/262524/pexels-photo-262524.jpeg?auto=compress&cs=tinysrgb&w=800',
    address: 'Kittur Rani Chennamma Stadium',
    location:
      'Gate 01, Kittur Rani Chennamma Stadium, Sports Complex, Jayanagar, Bengaluru',
    rating: 4.0,
    timings: '5 AM - 10 PM',
    sportsAvailable: [
      {
        id: '10',
        name: 'Badminton',
        icon: 'badminton',
        price: 500,
        courts: [
          {id: '10', name: 'Standard synthetic court 1', number: 1},
          {id: '11', name: 'Standard synthetic court 2', number: 2},
        ],
      },
    ],
    bookings: [],
  },
  {
    _id: 'offline-3',
    name: 'Sportexx',
    image:
      'https://playo.gumlet.io/SPORTEXX20220319100016960702/sportexx1647683524186.jpg?mode=crop&crop=smart&h=200&width=450&q=40&format=webp',
    newImage:
      'https://images.pexels.com/photos/2202685/pexels-photo-2202685.jpeg?auto=compress&cs=tinysrgb&w=800',
    address: 'Hebbal Kempapura',
    location: '#43/2, 3rd Cross, Sonnappa Layout, Bhuvaneshwari Nagar',
    rating: 4.1,
    timings: '5.30 AM - 9:00 PM',
    sportsAvailable: [
      {
        id: '11',
        name: 'Cricket',
        icon: 'cricket',
        price: 1100,
        courts: [
          {id: '10', name: 'Full Pitch 1', number: 1},
          {id: '11', name: 'Full Pitch 2', number: 2},
        ],
      },
    ],
    bookings: [],
  },
];

const BookScreen = () => {
  const API_HOST_CANDIDATES = useMemo(
    () => [API_BASE_URL],
    [],
  );
  const DEFAULT_PROFILE_IMAGE =
    'https://cdn-icons-png.flaticon.com/128/149/149071.png';
  const navigation = useNavigation();
  const {userId, themeMode} = React.useContext(AuthContext);
  const isDim = themeMode === 'dim';
  const screenBg = isDim ? '#0F1722' : '#F3F6FB';
  const topTextColor = isDim ? '#EAF1FF' : '#13243A';
  const iconColor = isDim ? '#D6E4F8' : '#13243A';
  const [venues, setVenues] = useState([]);
  const [user, setUser] = useState(null);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All Areas');
  const [showLocationMenu, setShowLocationMenu] = useState(false);
  const [activeFilter, setActiveFilter] = useState('All');
  const [ratingFilter, setRatingFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [sortBy, setSortBy] = useState('Recommended');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorText, setErrorText] = useState('');

  const profileImage = user?.user?.image;
  const avatarUri =
    typeof profileImage === 'string' &&
    (profileImage.startsWith('http://') || profileImage.startsWith('https://'))
      ? profileImage
      : DEFAULT_PROFILE_IMAGE;

  const fetchUser = useCallback(async () => {
    if (!userId) {
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/user/${userId}`);
      setUser(response.data);
      setAvatarLoadFailed(false);
    } catch (error) {
      setUser({
        user: {
          image: DEFAULT_PROFILE_IMAGE,
        },
      });
      setAvatarLoadFailed(false);
    }
  }, [API_BASE_URL, userId, DEFAULT_PROFILE_IMAGE]);

  const normalizeVenues = useCallback(list => {
    const seen = new Set();
    return (Array.isArray(list) ? list : []).filter((venue, index) => {
      const key =
        venue?._id ||
        `${venue?.name || ''}|${venue?.address || ''}|${
          venue?.location || ''
        }|${index}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }, []);

  const fetchFromAvailableHost = useCallback(
    async endpoint => {
      let lastError = null;
      for (const host of API_HOST_CANDIDATES) {
        try {
          const response = await axios.get(`${host}${endpoint}`, {
            timeout: 2500,
          });
          return response;
        } catch (error) {
          lastError = error;
        }
      }
      throw lastError || new Error('No API host reachable');
    },
    [API_HOST_CANDIDATES],
  );

  const fetchVenues = useCallback(
    async isRefresh => {
      try {
        if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorText('');
      const response = await fetchFromAvailableHost('/venues');
      setVenues(normalizeVenues(response.data));
    } catch (error) {
      console.log('Failed to fetch venues, using fallback list');
      setErrorText('Offline mode: showing saved venues');
      setVenues(normalizeVenues(FALLBACK_VENUES));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  },
    [fetchFromAvailableHost, normalizeVenues],
  );

  React.useEffect(() => {
    fetchVenues(false);
  }, [fetchVenues]);

  React.useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const filters = ['All', 'Badminton', 'Cricket', 'Tennis'];
  const ratingOptions = ['All', '4.0+', '4.2+'];
  const priceOptions = ['All', '<=600', '<=1000'];
  const sortOptions = ['Recommended', 'Rating', 'Price Low', 'Price High'];

  const getVenueMinPrice = useCallback(
    venue => {
      const sports = Array.isArray(venue?.sportsAvailable)
        ? venue.sportsAvailable
        : [];
      const applicableSports =
        activeFilter === 'All'
          ? sports
          : sports.filter(
              sport =>
                sport?.name?.toLowerCase() === activeFilter.toLowerCase(),
            );
      const prices = applicableSports
        .map(sport => Number(sport?.price))
        .filter(price => Number.isFinite(price) && price > 0);
      if (prices.length === 0) {
        return Number.MAX_SAFE_INTEGER;
      }
      return Math.min(...prices);
    },
    [activeFilter],
  );

  const getVenueAreaLabel = useCallback(venue => {
    const raw =
      String(venue?.address || '').trim() ||
      String(venue?.location || '').trim() ||
      String(venue?.name || '').trim();
    if (!raw) {
      return 'Unknown Area';
    }
    return raw.split(',')[0].trim();
  }, []);

  const getVenueRating = useCallback(venue => {
    const avgRating = Number(venue?.avgRating);
    const rating = Number(venue?.rating);

    if (Number.isFinite(avgRating) && avgRating > 0) {
      return avgRating;
    }
    if (Number.isFinite(rating) && rating > 0) {
      return rating;
    }
    return 0;
  }, []);

  const locationOptions = useMemo(() => {
    const options = new Set();
    (Array.isArray(venues) ? venues : []).forEach(venue => {
      options.add(getVenueAreaLabel(venue));
    });
    return ['All Areas', ...Array.from(options)];
  }, [venues, getVenueAreaLabel]);

  const filteredVenues = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = venues.filter(venue => {
      const name = (venue?.name || '').toLowerCase();
      const address = (venue?.address || '').toLowerCase();
      const locationText = (venue?.location || '').toLowerCase();
      const areaLabel = getVenueAreaLabel(venue).toLowerCase();
      const selectedLocationValue = selectedLocation.toLowerCase();
      const matchesSearch =
        !query || name.includes(query) || address.includes(query);
      const matchesLocation =
        selectedLocation === 'All Areas' ||
        areaLabel.includes(selectedLocationValue) ||
        address.includes(selectedLocationValue) ||
        locationText.includes(selectedLocationValue);

      const sports = venue?.sportsAvailable || [];
      const matchesSport =
        activeFilter === 'All' ||
        sports.some(
          sport => sport?.name?.toLowerCase() === activeFilter.toLowerCase(),
        );

      const rating = getVenueRating(venue);
      const matchesRating =
        ratingFilter === 'All' ||
        (ratingFilter === '4.0+' && rating >= 4.0) ||
        (ratingFilter === '4.2+' && rating >= 4.2);

      const venueMinPrice = getVenueMinPrice(venue);
      const matchesPrice =
        priceFilter === 'All' ||
        (priceFilter === '<=600' && venueMinPrice <= 600) ||
        (priceFilter === '<=1000' && venueMinPrice <= 1000);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesSport &&
        matchesRating &&
        matchesPrice
      );
    });

    if (sortBy === 'Rating') {
      return [...list].sort((a, b) => getVenueRating(b) - getVenueRating(a));
    }
    if (sortBy === 'Price Low') {
      return [...list].sort(
        (a, b) => getVenueMinPrice(a) - getVenueMinPrice(b),
      );
    }
    if (sortBy === 'Price High') {
      return [...list].sort(
        (a, b) => getVenueMinPrice(b) - getVenueMinPrice(a),
      );
    }
    return list;
  }, [
    activeFilter,
    searchQuery,
    venues,
    selectedLocation,
    ratingFilter,
    priceFilter,
    sortBy,
    getVenueMinPrice,
    getVenueRating,
    getVenueAreaLabel,
  ]);

  const renderHeader = () => (
    <>
      <View style={styles.topBar}>
        <Pressable
          style={styles.locationWrap}
          onPress={() => setShowLocationMenu(prev => !prev)}>
          <Text style={[styles.locationText, {color: topTextColor}]}>
            {selectedLocation}
          </Text>
          <MaterialIcons
            name="keyboard-arrow-down"
            size={22}
            color={iconColor}
          />
        </Pressable>

        <View style={styles.headerActions}>
          <Pressable onPress={() => navigation.navigate('ProfileDetail')}>
            {avatarLoadFailed ? (
              <Ionicons name="person-circle-outline" size={30} color="#667A90" />
            ) : (
              <Image
                style={styles.avatar}
                source={{uri: avatarUri}}
                onError={() => setAvatarLoadFailed(true)}
              />
            )}
          </Pressable>
        </View>
      </View>

      {showLocationMenu ? (
        <View style={styles.locationMenu}>
          {locationOptions.map(option => {
            const selected = selectedLocation === option;
            return (
              <Pressable
                key={option}
                style={[
                  styles.locationMenuItem,
                  selected && styles.locationMenuItemActive,
                ]}
                onPress={() => {
                  setSelectedLocation(option);
                  setShowLocationMenu(false);
                }}>
                <Text
                  style={[
                    styles.locationMenuText,
                    selected && styles.locationMenuTextActive,
                  ]}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>Book Nearby Venues</Text>
        <Text style={styles.heroSubtitle}>
          Find courts, compare slots, book instantly
        </Text>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color="#7B8797" />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search venue or area"
          placeholderTextColor="#7B8797"
          style={styles.searchInput}
        />
      </View>

      <View style={styles.filterRow}>
        {filters.map(filter => {
          const selected = activeFilter === filter;
          return (
            <Pressable
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[styles.filterChip, selected && styles.filterChipActive]}>
              <Text
                style={[
                  styles.filterText,
                  selected && styles.filterTextActive,
                ]}>
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.filterSectionTitle}>Filter by Rating</Text>
      <View style={styles.filterRow}>
        {ratingOptions.map(option => {
          const selected = ratingFilter === option;
          return (
            <Pressable
              key={option}
              onPress={() => setRatingFilter(option)}
              style={[styles.filterChip, selected && styles.filterChipActive]}>
              <Text
                style={[
                  styles.filterText,
                  selected && styles.filterTextActive,
                ]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.filterSectionTitle}>Filter by Price</Text>
      <View style={styles.filterRow}>
        {priceOptions.map(option => {
          const selected = priceFilter === option;
          return (
            <Pressable
              key={option}
              onPress={() => setPriceFilter(option)}
              style={[styles.filterChip, selected && styles.filterChipActive]}>
              <Text
                style={[
                  styles.filterText,
                  selected && styles.filterTextActive,
                ]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.filterSectionTitle}>Sort</Text>
      <View style={styles.filterRow}>
        {sortOptions.map(option => {
          const selected = sortBy === option;
          return (
            <Pressable
              key={option}
              onPress={() => setSortBy(option)}
              style={[styles.filterChip, selected && styles.filterChipActive]}>
              <Text
                style={[
                  styles.filterText,
                  selected && styles.filterTextActive,
                ]}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </>
  );

  const renderLoadingSkeleton = () => (
    <View style={styles.skeletonWrap}>
      <View style={styles.skeletonTopRow}>
        <SkeletonBlock width={130} height={20} />
        <View style={{flexDirection: 'row', gap: 10}}>
          <SkeletonBlock width={24} height={24} borderRadius={12} />
          <SkeletonBlock width={24} height={24} borderRadius={12} />
          <SkeletonBlock width={30} height={30} borderRadius={15} />
        </View>
      </View>

      <SkeletonBlock
        width="100%"
        height={84}
        borderRadius={16}
        style={{marginTop: 12}}
      />

      <SkeletonBlock
        width="100%"
        height={42}
        borderRadius={12}
        style={{marginTop: 12}}
      />

      <View style={styles.skeletonChips}>
        {Array.from({length: 4}).map((_, index) => (
          <SkeletonBlock
            key={`chip-${index}`}
            width={74}
            height={30}
            borderRadius={15}
          />
        ))}
      </View>

      {Array.from({length: 3}).map((_, index) => (
        <View key={`card-${index}`} style={styles.skeletonCard}>
          <SkeletonBlock width="100%" height={170} borderRadius={12} />
          <SkeletonBlock width="80%" height={18} style={{marginTop: 10}} />
          <SkeletonBlock width="60%" height={14} style={{marginTop: 8}} />
          <View style={styles.skeletonCardBottom}>
            <SkeletonBlock width={90} height={14} />
            <SkeletonBlock width={110} height={14} />
          </View>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, {backgroundColor: screenBg}]}>
      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <FlatList
          data={filteredVenues}
          keyExtractor={(item, index) =>
            item?._id
              ? String(item._id)
              : `${item?.name || 'venue'}-${item?.address || 'addr'}-${index}`
          }
          renderItem={({item}) => <VenueCard item={item} />}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Text style={styles.emptyTitle}>No venues found</Text>
              <Text style={styles.emptySub}>
                Try changing search text or selected sport filter.
              </Text>
            </View>
          }
          refreshing={refreshing}
          onRefresh={() => fetchVenues(true)}
        />
      )}

      {!loading && errorText ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorText}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
};

export default BookScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FB',
  },
  topBar: {
    marginTop: 6,
    marginHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  locationWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    color: '#13243A',
    fontSize: 16,
    fontWeight: '700',
  },
  locationMenu: {
    marginTop: 6,
    marginHorizontal: 14,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E3EAF2',
    paddingVertical: 4,
  },
  locationMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  locationMenuItemActive: {
    backgroundColor: '#EAF2FF',
  },
  locationMenuText: {
    color: '#2B4058',
    fontSize: 13,
    fontWeight: '600',
  },
  locationMenuTextActive: {
    color: '#215BBE',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  heroCard: {
    marginTop: 12,
    marginHorizontal: 14,
    borderRadius: 16,
    padding: 14,
    backgroundColor: '#12334A',
  },
  heroTitle: {
    color: '#E8F4FF',
    fontSize: 20,
    fontWeight: '700',
  },
  heroSubtitle: {
    color: '#C3D9EB',
    marginTop: 6,
    fontSize: 13,
    fontWeight: '500',
  },
  searchWrap: {
    marginTop: 12,
    marginHorizontal: 14,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderColor: '#E3EAF2',
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    color: '#16283D',
    fontSize: 14,
  },
  filterRow: {
    marginTop: 12,
    marginHorizontal: 14,
    marginBottom: 4,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterSectionTitle: {
    marginTop: 10,
    marginHorizontal: 14,
    fontSize: 12,
    fontWeight: '700',
    color: '#5B6D83',
  },
  filterChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D5DEEA',
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
  },
  filterChipActive: {
    borderColor: '#1A8754',
    backgroundColor: '#E8F8EF',
  },
  filterText: {
    fontSize: 12,
    color: '#4D6076',
    fontWeight: '700',
  },
  filterTextActive: {
    color: '#1A8754',
  },
  listContent: {
    paddingBottom: 120,
  },
  skeletonWrap: {
    paddingHorizontal: 14,
    paddingTop: 8,
    paddingBottom: 20,
  },
  skeletonTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skeletonChips: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 8,
  },
  skeletonCard: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5EBF2',
  },
  skeletonCardBottom: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  emptyWrap: {
    marginTop: 70,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#16283D',
  },
  emptySub: {
    marginTop: 8,
    fontSize: 13,
    color: '#6D7B8B',
    textAlign: 'center',
  },
  errorBanner: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 88,
    borderRadius: 10,
    backgroundColor: '#FFF1F1',
    borderColor: '#F5CACA',
    borderWidth: 1,
    padding: 10,
  },
  errorText: {
    color: '#A53A3A',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
