import React, {useEffect, useRef} from 'react';
import {Animated, StyleSheet, View} from 'react-native';

const SkeletonBlock = ({
  width = '100%',
  height = 14,
  borderRadius = 8,
  style,
  baseColor = '#E6EDF5',
  highlightColor = '#F2F7FC',
}) => {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(shimmer, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [shimmer]);

  const opacity = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  });

  return (
    <View
      style={[
        styles.block,
        {width, height, borderRadius, backgroundColor: baseColor},
        style,
      ]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          {
            borderRadius,
            backgroundColor: highlightColor,
            opacity,
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  block: {
    overflow: 'hidden',
  },
});

export default SkeletonBlock;
