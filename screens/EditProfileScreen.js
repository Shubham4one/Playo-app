import React, {useCallback, useContext, useEffect, useState} from 'react';
import {
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import axios from 'axios';
import {AuthContext} from '../AuthContext';
import {useNavigation} from '@react-navigation/native';
import API_BASE_URL from '../config/apiConfig';

const EditProfileScreen = () => {
  const navigation = useNavigation();
  const {userId} = useContext(AuthContext);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [image, setImage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchUser = useCallback(async () => {
    if (!userId) {
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/user/${userId}`);
      const currentUser = response?.data?.user || {};
      setFirstName(currentUser.firstName || '');
      setLastName(currentUser.lastName || '');
      setImage(currentUser.image || '');
    } catch (error) {
      console.log('Error fetching profile for edit', error);
      Alert.alert('Error', 'Unable to load profile data.');
    }
  }, [API_BASE_URL, userId]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleSave = async () => {
    if (!firstName.trim()) {
      Alert.alert('Validation', 'First name is required.');
      return;
    }
    if (!image.trim()) {
      Alert.alert('Validation', 'Image URL is required.');
      return;
    }

    try {
      setIsSaving(true);
      await axios.put(`${API_BASE_URL}/user/${userId}`, {
        firstName,
        lastName,
        image,
      });
      Alert.alert('Success', 'Profile updated.');
      navigation.goBack();
    } catch (error) {
      console.log('Error updating profile', error?.response?.data || error);
      Alert.alert('Update failed', 'Could not update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.formWrap}>
        <Text style={styles.label}>First Name</Text>
        <TextInput
          value={firstName}
          onChangeText={setFirstName}
          style={styles.input}
          placeholder="Enter first name"
          placeholderTextColor="#8A98A8"
        />

        <Text style={styles.label}>Last Name</Text>
        <TextInput
          value={lastName}
          onChangeText={setLastName}
          style={styles.input}
          placeholder="Enter last name (optional)"
          placeholderTextColor="#8A98A8"
        />

        <Text style={styles.label}>Profile Image URL</Text>
        <TextInput
          value={image}
          onChangeText={setImage}
          style={styles.input}
          placeholder="https://..."
          placeholderTextColor="#8A98A8"
          autoCapitalize="none"
        />

        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={[styles.saveBtn, isSaving && styles.saveBtnDisabled]}>
          <Text style={styles.saveText}>
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default EditProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FB',
  },
  formWrap: {
    margin: 14,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E9F2',
  },
  label: {
    marginTop: 8,
    marginBottom: 6,
    fontSize: 14,
    color: '#1A2C44',
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D3DEE9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#12233A',
  },
  saveBtn: {
    marginTop: 20,
    backgroundColor: '#13AF45',
    borderRadius: 10,
    paddingVertical: 12,
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
});
