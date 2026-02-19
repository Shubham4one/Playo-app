import React, {useCallback, useContext, useState} from 'react';
import {Image, Pressable, Text, View, Platform} from 'react-native';
import axios from 'axios';
import {AuthContext} from '../AuthContext';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import API_BASE_URL from '../config/apiConfig';

const ProfileDetailScreen = () => {
  const DEFAULT_PROFILE_IMAGE =
    'https://cdn-icons-png.flaticon.com/128/149/149071.png';
  const [user, setUser] = useState('');
  const navigation = useNavigation();
  const {userId} = useContext(AuthContext);

  const fetchUser = useCallback(async () => {
    if (!userId) {
      return;
    }
    try {
      const response = await axios.get(`${API_BASE_URL}/user/${userId}`);
      setUser(response.data);
    } catch (error) {
      setUser({
        user: {
          firstName: 'Player',
          lastName: '',
          image: DEFAULT_PROFILE_IMAGE,
          noOfGames: 0,
          playpals: [],
        },
      });
    }
  }, [API_BASE_URL, userId, DEFAULT_PROFILE_IMAGE]);

  useFocusEffect(
    useCallback(() => {
      fetchUser();
    }, [fetchUser]),
  );

  return (
    <View>
      <View
        style={{
          backgroundColor: 'white',
          padding: 12,
          margin: 12,
          borderRadius: 8,
        }}>
        <View
          style={{
            flexDirection: 'row',
            gap: 20,
          }}>
          <Pressable
            onPress={() => navigation.navigate('EditProfile')}
            style={{}}>
            <Image
              style={{width: 70, height: 70, borderRadius: 35}}
              source={{uri: user?.user?.image || DEFAULT_PROFILE_IMAGE}}
            />
          </Pressable>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 30,
              justifyContent: 'space-around',
              width: '80%',
            }}>
            <View>
              <Text style={{textAlign: 'center'}}>{user?.user?.noOfGames}</Text>
              <Text style={{color: 'gray', marginTop: 6, fontSize: 13}}>
                GAMES
              </Text>
            </View>

            <View>
              <Text style={{textAlign: 'center'}}>
                {user?.user?.playpals?.length}
              </Text>
              <Text style={{color: 'gray', marginTop: 6, fontSize: 13}}>
                PLAYPALS
              </Text>
            </View>

            <View>
              <Text style={{textAlign: 'center'}}>60</Text>
              <Text style={{color: 'gray', marginTop: 6, fontSize: 13}}>
                KARMA
              </Text>
            </View>
          </View>
        </View>

        <View>
          <Text style={{marginTop: 10, fontWeight: '500'}}>
            {[user?.user?.firstName, user?.user?.lastName]
              .filter(Boolean)
              .join(' ')}
          </Text>
          <Text style={{color: 'gray', marginTop: 6}}>
            Last Played on 13th July
          </Text>
          <Pressable
            onPress={() => navigation.navigate('EditProfile')}
            style={{
              marginTop: 12,
              alignSelf: 'flex-start',
              borderWidth: 1,
              borderColor: '#AFC2D6',
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}>
            <Text style={{color: '#234D78', fontWeight: '600'}}>
              Edit Profile
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default ProfileDetailScreen;
