import React, {useCallback, useContext, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import axios from 'axios';
import {useFocusEffect} from '@react-navigation/native';
import {AuthContext} from '../AuthContext';
import API_BASE_URL from '../config/apiConfig';

const MyBookingsScreen = () => {
  const {userId} = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorText, setErrorText] = useState('');

  const fetchBookings = useCallback(
    async isRefresh => {
      if (!userId) {
        setBookings([]);
        setLoading(false);
        return;
      }
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }
        setErrorText('');
        const response = await axios.get(`${API_BASE_URL}/bookings/${userId}`);
        setBookings(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Failed to fetch my bookings', error);
        setErrorText('Could not fetch your bookings. Please try again.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [API_BASE_URL, userId],
  );

  useFocusEffect(
    useCallback(() => {
      fetchBookings(false);
    }, [fetchBookings]),
  );

  const renderItem = ({item}) => (
    <View style={styles.card}>
      <Image source={{uri: item.venueImage}} style={styles.image} />
      <View style={styles.content}>
        <Text style={styles.venueName}>{item.venueName}</Text>
        <Text style={styles.metaText}>{item.venueAddress}</Text>
        <View style={styles.tagRow}>
          <Text style={styles.tag}>Court: {item.courtNumber}</Text>
          <Text style={styles.tag}>Date: {item.date}</Text>
          <Text style={styles.tag}>Time: {item.time}</Text>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.centerWrap}>
        <ActivityIndicator size="large" color="#1A8754" />
        <Text style={styles.loadingText}>Loading your bookings...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item, index) => item.bookingId || `booking-${index}`}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchBookings(true)}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>No bookings yet</Text>
            <Text style={styles.emptySub}>
              Book a venue from BOOK tab and it will appear here.
            </Text>
          </View>
        }
      />
      {errorText ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorText}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
};

export default MyBookingsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FB',
  },
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F6FB',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#4F6075',
    fontWeight: '500',
  },
  listContent: {
    padding: 12,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderColor: '#E1E8F1',
    borderWidth: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 150,
  },
  content: {
    padding: 10,
  },
  venueName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#15283E',
  },
  metaText: {
    marginTop: 6,
    color: '#68788C',
    fontSize: 13,
  },
  tagRow: {
    marginTop: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#ECF3FF',
    color: '#1D5DA8',
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  emptyWrap: {
    marginTop: 80,
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#1B2F48',
  },
  emptySub: {
    marginTop: 8,
    textAlign: 'center',
    color: '#6B7B90',
    fontSize: 14,
  },
  errorBanner: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 18,
    backgroundColor: '#FFF1F1',
    borderColor: '#F6CDCD',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    color: '#9E3D3D',
    textAlign: 'center',
    fontWeight: '600',
  },
});
