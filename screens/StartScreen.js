import React from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const heroPlayers = [
  {
    id: '1',
    image:
      'https://images.pexels.com/photos/2913125/pexels-photo-2913125.jpeg?auto=compress&cs=tinysrgb&w=800',
    message: "Let's play",
    top: 72,
    left: 18,
  },
  {
    id: '2',
    image:
      'https://images.pexels.com/photos/4307678/pexels-photo-4307678.jpeg?auto=compress&cs=tinysrgb&w=800',
    message: 'At 8 PM?',
    top: 140,
    right: 24,
  },
  {
    id: '3',
    image:
      'https://images.pexels.com/photos/3264235/pexels-photo-3264235.jpeg?auto=compress&cs=tinysrgb&w=800',
    message: 'Badminton',
    top: 220,
    left: 34,
  },
];

const popularSports = ['Badminton', 'Football', 'Cricket', 'Tennis'];

const StartScreen = () => {
  const navigation = useNavigation();
  const {width} = useWindowDimensions();
  const isSmallPhone = width < 360;
  const heroMinHeight = isSmallPhone ? 300 : 330;

  return (
    <View style={styles.page}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={[styles.heroWrap, {minHeight: heroMinHeight}]}>
            <View style={styles.heroGlowOne} />
            <View style={styles.heroGlowTwo} />

            <View style={styles.badge}>
              <Text style={styles.badgeText}>SPORT MODE ON</Text>
            </View>
            <Text style={styles.heroTitle}>
              Find Players. Build Teams. Play Daily.
            </Text>
            <Text style={styles.heroSubtitle}>
              Book courts and join nearby games in seconds.
            </Text>

            {heroPlayers.map(player => (
              <View
                key={player.id}
                style={[
                  styles.playerBubble,
                  isSmallPhone && styles.playerBubbleSmall,
                  {
                    top: isSmallPhone ? player.top - 18 : player.top,
                    left: player.left,
                    right: player.right,
                  },
                ]}>
                <Image
                  source={{uri: player.image}}
                  style={styles.playerAvatar}
                />
                <Text style={styles.playerMessage}>{player.message}</Text>
              </View>
            ))}
          </View>

          <View style={styles.copyWrap}>
            <Text
              style={[styles.mainTitle, isSmallPhone && styles.mainTitleSmall]}>
              Find Players in Your Neighbourhood
            </Text>
            <Text style={styles.mainSubTitle}>
              Your city, your sport, your people.
            </Text>
          </View>

          <View style={styles.sportRow}>
            {popularSports.map(sport => (
              <View key={sport} style={styles.sportChip}>
                <Text style={styles.sportChipText}>{sport}</Text>
              </View>
            ))}
          </View>

          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Ionicons name="people" size={20} color="#0E9F6E" />
              <Text style={styles.statValue}>2,400+</Text>
              <Text style={styles.statLabel}>Active Players</Text>
            </View>
            <View style={styles.statCard}>
              <MaterialCommunityIcons
                name="badminton"
                size={20}
                color="#0E9F6E"
              />
              <Text style={styles.statValue}>180+</Text>
              <Text style={styles.statLabel}>Venues Nearby</Text>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="flash" size={20} color="#0E9F6E" />
              <Text style={styles.statValue}>5 min</Text>
              <Text style={styles.statLabel}>Avg Match Join</Text>
            </View>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Login')}
            style={styles.loginLinkWrap}>
            <Text style={styles.loginLink}>Already have an account? Login</Text>
          </Pressable>

          <View style={styles.logoWrap}>
            <Image
              style={styles.logo}
              source={{
                uri: 'https://playo-website.gumlet.io/playo-website-v2/logos-icons/new-logo-playo.png?q=50',
              }}
            />
          </View>
        </ScrollView>
      </SafeAreaView>

      <View style={styles.footer}>
        <Pressable
          onPress={() => navigation.navigate('Register')}
          style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>READY, SET, GO</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default StartScreen;

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#EFF4FA',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: 12,
  },
  scrollContent: {
    paddingBottom: 16,
  },
  heroWrap: {
    marginTop: 10,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: '#123753',
    minHeight: 330,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: '#21506B',
  },
  heroGlowOne: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 195, 74, 0.18)',
    top: -50,
    right: -20,
  },
  heroGlowTwo: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(19, 186, 130, 0.22)',
    bottom: -55,
    left: -45,
  },
  badge: {
    alignSelf: 'flex-start',
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 10,
  },
  badgeText: {
    color: '#EAF2FF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 31,
    fontWeight: '800',
    lineHeight: 40,
    maxWidth: '95%',
  },
  heroSubtitle: {
    color: '#CBE2F5',
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  playerBubble: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 7,
    borderWidth: 1,
    borderColor: '#D7E2EE',
  },
  playerBubbleSmall: {
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  playerAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  playerMessage: {
    color: '#1A2C44',
    fontSize: 11,
    fontWeight: '700',
  },
  copyWrap: {
    marginTop: 22,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#13253F',
    textAlign: 'center',
    lineHeight: 35,
    width: '90%',
  },
  mainTitleSmall: {
    fontSize: 26,
    lineHeight: 31,
  },
  mainSubTitle: {
    marginTop: 8,
    color: '#4F627B',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  sportRow: {
    marginTop: 16,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  sportChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    borderColor: '#D7E0EA',
    borderWidth: 1,
  },
  sportChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#233B55',
  },
  statsGrid: {
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderColor: '#DCE5EF',
    borderWidth: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  statValue: {
    marginTop: 5,
    fontSize: 17,
    fontWeight: '800',
    color: '#14314D',
  },
  statLabel: {
    marginTop: 3,
    fontSize: 11,
    fontWeight: '600',
    color: '#667A90',
  },
  loginLinkWrap: {
    marginTop: 18,
    alignItems: 'center',
  },
  loginLink: {
    color: '#4D627A',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
  logoWrap: {
    marginTop: 14,
    alignItems: 'center',
  },
  logo: {
    width: 110,
    height: 58,
    resizeMode: 'contain',
  },
  footer: {
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 24,
    backgroundColor: '#EFF4FA',
  },
  primaryButton: {
    backgroundColor: '#14B64A',
    borderRadius: 12,
    paddingVertical: 15,
    shadowColor: '#0F8C3C',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: {width: 0, height: 4},
    elevation: 5,
  },
  primaryButtonText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
