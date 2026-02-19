import {Alert, Button, Pressable, StyleSheet, Text, View} from 'react-native';
import React, {useLayoutEffect, useMemo, useState} from 'react';
import {CommonActions, useNavigation, useRoute} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

const SelectTimeScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [isStartTimePickerVisible, setStartTimePickerVisibility] =
    useState(false);
  const [isEndTimePickerVisible, setEndTimePickerVisibility] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);

  const timeSlots = useMemo(
    () => [
      {
        id: 'morning',
        type: 'Morning',
        timings: '12:00 AM - 9:00 AM',
        icon: <Ionicons name="partly-sunny-outline" size={24} color="black" />,
      },
      {
        id: 'day',
        type: 'Day',
        timings: '9:00 AM - 4:00 PM',
        icon: <Feather name="sun" size={24} color="black" />,
      },
      {
        id: 'evening',
        type: 'Evening',
        timings: '4:00 PM - 9:00 PM',
        icon: <Feather name="sunset" size={24} color="black" />,
      },
      {
        id: 'night',
        type: 'Night',
        timings: '9:00 PM - 11:00 PM',
        icon: <Ionicons name="moon-outline" size={24} color="black" />,
      },
    ],
    [],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: true,
      title: 'Select Suitable Time',
      headerTitleStyle: {
        fontSize: 20,
        fontWeight: 'bold',
      },
    });
  }, [navigation]);

  const formatTime = value => {
    if (!value) {
      return 'Select Time';
    }
    const hours = value.getHours();
    const minutes = value.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };

  const pushIntervalToCreateAndBack = timeInterval => {
    const createRouteKey = route?.params?.createRouteKey;

    if (createRouteKey) {
      navigation.dispatch({
        ...CommonActions.setParams({timeInterval}),
        source: createRouteKey,
      });
      navigation.goBack();
      return;
    }

    navigation.navigate('Create', {timeInterval});
  };

  const selectTimeSlot = slot => {
    pushIntervalToCreateAndBack(slot.timings);
  };

  const handleConfirmStartTime = value => {
    setStartTime(value);
    setStartTimePickerVisibility(false);
  };

  const handleConfirmEndTime = value => {
    setEndTime(value);
    setEndTimePickerVisibility(false);
  };

  const applyCustomInterval = () => {
    if (!startTime || !endTime) {
      Alert.alert('Missing time', 'Please select both start and end time.');
      return;
    }

    if (endTime <= startTime) {
      Alert.alert('Invalid time', 'End time must be after start time.');
      return;
    }

    const timeInterval = `${formatTime(startTime)} - ${formatTime(endTime)}`;
    pushIntervalToCreateAndBack(timeInterval);
  };

  return (
    <View style={styles.screen}>
      <View style={styles.grid}>
        {timeSlots.map(slot => (
          <Pressable
            key={slot.id}
            onPress={() => selectTimeSlot(slot)}
            style={styles.slotCard}>
            {slot.icon}
            <Text style={styles.slotType}>{slot.type}</Text>
            <Text style={styles.slotTime}>{slot.timings}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.container}>
        <View style={styles.timeContainer}>
          <Text style={styles.label}>Start Time</Text>
          <Button
            title={formatTime(startTime)}
            onPress={() => setStartTimePickerVisibility(true)}
          />
          <DateTimePickerModal
            isVisible={isStartTimePickerVisible}
            mode="time"
            onConfirm={handleConfirmStartTime}
            onCancel={() => setStartTimePickerVisibility(false)}
            is24Hour={false}
          />
        </View>

        <View style={styles.timeContainer}>
          <Text style={styles.label}>End Time</Text>
          <Button
            title={formatTime(endTime)}
            onPress={() => setEndTimePickerVisibility(true)}
          />
          <DateTimePickerModal
            isVisible={isEndTimePickerVisible}
            mode="time"
            onConfirm={handleConfirmEndTime}
            onCancel={() => setEndTimePickerVisibility(false)}
            is24Hour={false}
          />
        </View>

        <Pressable onPress={applyCustomInterval} style={styles.applyButton}>
          <Text style={styles.applyButtonText}>Apply Custom Time</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default SelectTimeScreen;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#fff',
  },
  grid: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  slotCard: {
    backgroundColor: 'white',
    margin: 20,
    width: 160,
    height: 120,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#171717',
    shadowOffset: {width: -2, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  slotType: {
    fontSize: 18,
    fontWeight: '500',
  },
  slotTime: {
    color: 'gray',
  },
  container: {
    justifyContent: 'center',
    padding: 16,
    backgroundColor: '#fff',
  },
  timeContainer: {
    marginBottom: 16,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },
  applyButton: {
    backgroundColor: '#07bc0c',
    borderRadius: 6,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
});
