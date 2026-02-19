import {Dimensions, PixelRatio} from 'react-native';

const {width: SCREEN_WIDTH, height: SCREEN_HEIGHT} = Dimensions.get('window');

export const wp = percent => (SCREEN_WIDTH * percent) / 100;
export const hp = percent => (SCREEN_HEIGHT * percent) / 100;

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

export const scaleFont = size => {
  const scaled = size * (SCREEN_WIDTH / 375);
  return Math.round(
    PixelRatio.roundToNearestPixel(clamp(scaled, size * 0.88, size * 1.2)),
  );
};

export const isSmallDevice = SCREEN_WIDTH < 360;
