import React from 'react';
import { Dimensions, ImageBackground, StyleSheet, ViewStyle } from 'react-native';

const { width, height } = Dimensions.get('window');

interface Props {
  readonly children: React.ReactNode;
  readonly style?: ViewStyle;
  readonly source: 'splash' | 'app';
}

const SOURCES = {
  splash: require('../assets/splash-bg.jpg'),
  app: require('../assets/app-bg.jpg'),
};

export function ScreenBackground({ children, style, source }: Props) {
  return (
    <ImageBackground
      source={SOURCES[source]}
      resizeMode="stretch"
      style={[styles.bg, style]}
    >
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: {
    width,
    height,
  },
});
