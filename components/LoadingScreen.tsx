import { Activity, Eye, Lock, Shield } from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({ message = 'Initializing...' }: LoadingScreenProps) {
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    // Pulse animation for the main icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotate animation for shield
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Fade in animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();

    // Scale animation
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start();

    // Slide up animation
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 500,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.2],
  });

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 1],
  });

  return (
    <Animated.View 
      style={[
        styles.container,
        { opacity: fadeAnim }
      ]}
    >
      {/* Background gradient effect */}
      <View style={styles.backgroundLayer}>
        <View style={styles.gradientOrb1} />
        <View style={styles.gradientOrb2} />
      </View>

      {/* Main content */}
      <Animated.View 
        style={[
          styles.content,
          { 
            transform: [
              { scale: scaleAnim },
              { translateY: slideAnim }
            ]
          }
        ]}
      >
        {/* Logo container with animations */}
        <View style={styles.logoContainer}>
          {/* Rotating outer ring */}
          <Animated.View 
            style={[
              styles.outerRing,
              { transform: [{ rotate: spin }] }
            ]}
          >
            <View style={styles.ringSegment1} />
            <View style={styles.ringSegment2} />
            <View style={styles.ringSegment3} />
            <View style={styles.ringSegment4} />
          </Animated.View>

          {/* Pulsing inner icon */}
          <Animated.View 
            style={[
              styles.iconWrapper,
              { 
                transform: [{ scale: pulseScale }],
                opacity: pulseOpacity
              }
            ]}
          >
            <View style={styles.iconBackground}>
              <Shield size={48} color="#3b82f6" strokeWidth={2} />
            </View>
          </Animated.View>

          {/* Floating security icons */}
          <Animated.View style={[styles.floatingIcon1, { transform: [{ rotate: spin }] }]}>
            <Lock size={20} color="#22c55e" strokeWidth={2} />
          </Animated.View>
          <Animated.View style={[styles.floatingIcon2, { transform: [{ rotate: spin }] }]}>
            <Eye size={20} color="#ef4444" strokeWidth={2} />
          </Animated.View>
          <Animated.View style={[styles.floatingIcon3, { transform: [{ rotate: spin }] }]}>
            <Activity size={20} color="#f59e0b" strokeWidth={2} />
          </Animated.View>
        </View>

        {/* App name */}
        <Text style={styles.appName}>Watch Out</Text>
        <Text style={styles.tagline}>Security Monitoring</Text>

        {/* Loading indicator */}
        <View style={styles.loadingSection}>
          <View style={styles.dotsContainer}>
            <Animated.View 
              style={[
                styles.dot,
                styles.dot1,
                { 
                  transform: [{ scale: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1]
                  }) }],
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 1]
                  })
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.dot,
                styles.dot2,
                { 
                  transform: [{ scale: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1]
                  }) }],
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 1]
                  })
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.dot,
                styles.dot3,
                { 
                  transform: [{ scale: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1]
                  }) }],
                  opacity: pulseAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.3, 1]
                  })
                }
              ]} 
            />
          </View>
          <Text style={styles.loadingText}>{message}</Text>
        </View>
      </Animated.View>

      {/* Bottom decorative elements */}
      <View style={styles.bottomDecorations}>
        <View style={styles.line1} />
        <View style={styles.line2} />
        <View style={styles.line3} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0d14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  gradientOrb1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    top: -100,
    left: -100,
    filter: 'blur(60px)',
  },
  gradientOrb2: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    bottom: -50,
    right: -50,
    filter: 'blur(50px)',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  logoContainer: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: 'transparent',
    borderTopColor: 'rgba(59, 130, 246, 0.6)',
    borderRightColor: 'rgba(59, 130, 246, 0.3)',
  },
  ringSegment1: {
    position: 'absolute',
    top: -3,
    left: '50%',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    marginLeft: -4,
  },
  ringSegment2: {
    position: 'absolute',
    top: '50%',
    right: -3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(59, 130, 246, 0.6)',
    marginTop: -3,
  },
  ringSegment3: {
    position: 'absolute',
    bottom: -3,
    left: '50%',
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    marginLeft: -2,
  },
  ringSegment4: {
    position: 'absolute',
    top: '50%',
    left: -3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    marginTop: -2,
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBackground: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(59, 130, 246, 0.4)',
  },
  floatingIcon1: {
    position: 'absolute',
    top: 0,
    right: 10,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.3)',
  },
  floatingIcon2: {
    position: 'absolute',
    bottom: 10,
    left: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  floatingIcon3: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.3)',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#f1f5f9',
    letterSpacing: 1,
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    color: '#64748b',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 40,
  },
  loadingSection: {
    alignItems: 'center',
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#3b82f6',
  },
  dot1: {
    backgroundColor: '#3b82f6',
  },
  dot2: {
    backgroundColor: '#22c55e',
  },
  dot3: {
    backgroundColor: '#ef4444',
  },
  loadingText: {
    fontSize: 14,
    color: '#94a3b8',
    fontWeight: '500',
  },
  bottomDecorations: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  line1: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(59, 130, 246, 0.4)',
  },
  line2: {
    width: 20,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(34, 197, 94, 0.4)',
  },
  line3: {
    width: 40,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(239, 68, 68, 0.4)',
  },
});
