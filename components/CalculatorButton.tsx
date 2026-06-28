import React from 'react';
import { Pressable, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export type ButtonType = 'number' | 'operator' | 'function' | 'equals' | 'clear';

interface CalculatorButtonProps {
  label: string;
  onPress: () => void;
  type?: ButtonType;
  size?: 'normal' | 'wide';
}

export default function CalculatorButton({
  label,
  onPress,
  type = 'number',
  size = 'normal',
}: CalculatorButtonProps) {
  const scale = useSharedValue(1);
  
  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const handlePressIn = () => {
    scale.value = withSequence(
      withTiming(0.9, { duration: 50 }),
      withSpring(1, { damping: 15, stiffness: 150 })
    );
  };

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.button,
      width: size === 'wide' ? styles.button.width * 2 + 12 : styles.button.width,
    };

    switch (type) {
      case 'number':
        return { ...baseStyle, backgroundColor: '#2d2d2d' };
      case 'operator':
        return { ...baseStyle, backgroundColor: '#ff9f0a' };
      case 'function':
        return { ...baseStyle, backgroundColor: '#a5a5a5' };
      case 'equals':
        return { ...baseStyle, backgroundColor: '#ff9f0a' };
      case 'clear':
        return { ...baseStyle, backgroundColor: '#a5a5a5' };
      default:
        return baseStyle;
    }
  };

  const getTextStyle = (): TextStyle => {
    const baseStyle: TextStyle = styles.text;

    switch (type) {
      case 'number':
        return { ...baseStyle, color: '#ffffff', fontSize: 32 };
      case 'operator':
        return { ...baseStyle, color: '#ffffff', fontSize: 32 };
      case 'function':
        return { ...baseStyle, color: '#000000', fontSize: 24 };
      case 'equals':
        return { ...baseStyle, color: '#ffffff', fontSize: 32 };
      case 'clear':
        return { ...baseStyle, color: '#000000', fontSize: 24 };
      default:
        return baseStyle;
    }
  };

  return (
    <AnimatedPressable
      style={[getButtonStyle(), animatedStyle]}
      onPress={onPress}
      onPressIn={handlePressIn}
    >
      <Text style={getTextStyle()}>{label}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 65,
    height: 65,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  text: {
    fontWeight: '600',
    fontSize: 28,
  },
});
