import {StyleSheet, Text, View, Pressable, Image, Animated} from 'react-native';
import React, {useRef} from 'react';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {useNavigation} from '@react-navigation/native';

const VenueCard = ({item}) => {
  const navigation = useNavigation();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const imageUri =
    item?.image ||
    item?.newImage ||
    'https://images.pexels.com/photos/262524/pexels-photo-262524.jpeg?auto=compress&cs=tinysrgb&w=800';

  const venueName = item?.name || 'Unnamed Venue';
  const addressText = item?.address || 'Address not available';
  const rating = Number(item?.rating || 0).toFixed(1);

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={() =>
          navigation.navigate('Venue', {
            name: item?.name,
            image: item?.newImage || imageUri,
            sportsAvailable: item?.sportsAvailable || [],
            rating: item?.rating || 0,
            timings: item?.timings || '6:00 AM - 10:00 PM',
            address: item?.address || '',
            location: item?.location || '',
            bookings: item?.bookings || [],
          })
        }
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}>
        <Animated.View
          style={[
            styles.card,
            {
              transform: [{scale: scaleAnim}],
            },
          ]}>
        <View>
          <Image style={styles.image} source={{uri: imageUri}} />
        </View>

        <View style={styles.content}>
          <View style={styles.rowBetween}>
            <Text style={styles.nameText}>
              {venueName.length > 40
                ? `${venueName.substring(0, 40)}...`
                : venueName}
            </Text>
            <View style={styles.ratingBadge}>
              <AntDesign name="star" size={14} color="#FFFFFF" />
              <Text style={styles.ratingText}>{rating}</Text>
            </View>
          </View>

          <Text style={styles.addressText}>
            {addressText.length > 52
              ? `${addressText.substring(0, 52)}...`
              : addressText}
          </Text>

          <View style={styles.separator} />

          <View style={styles.rowBetween}>
            <Text style={styles.offerText}>Up to 10% off</Text>

            <Text style={styles.priceText}>INR 250 onwards</Text>
          </View>
        </View>
        </Animated.View>
      </Pressable>
    </View>
  );
};

export default React.memo(VenueCard);

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 14,
    marginTop: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5EAF1',
  },
  image: {
    width: '100%',
    height: 190,
  },
  content: {
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  nameText: {
    flex: 1,
    fontSize: 15,
    color: '#12243B',
    fontWeight: '700',
  },
  ratingBadge: {
    backgroundColor: '#118F5C',
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  ratingText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  addressText: {
    marginTop: 8,
    color: '#6B788A',
    fontSize: 13,
    fontWeight: '500',
  },
  separator: {
    height: 1,
    backgroundColor: '#E6ECF2',
    marginVertical: 12,
  },
  offerText: {
    color: '#2B3E57',
    fontSize: 13,
    fontWeight: '500',
  },
  priceText: {
    color: '#0F5E99',
    fontSize: 13,
    fontWeight: '700',
  },
});
