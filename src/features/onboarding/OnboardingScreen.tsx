import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemeColors } from '../../design-system/ThemeProvider';
import { AngelButton } from '../../components/AngelButton';
import { useNavigation } from '@react-navigation/native';

const onboardingSteps = [
  {
    icon: 'library',
    title: 'Une bibliothèque qui vous appartient',
    description: 'Lecture locale et privée. Vos fichiers, votre musique, votre espace.',
  },
  {
    icon: 'color-palette',
    title: 'Une atmosphère pour chaque écoute',
    description: 'Couleurs et pochette dynamiques pour une expérience immersive.',
  },
  {
    icon: 'heart',
    title: 'Des souvenirs attachés à vos morceaux',
    description: 'Notes personnelles, humeurs et moments pour chaque chanson.',
  },
];

export const OnboardingScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < onboardingSteps.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.navigate('Main' as never);
    }
  };

  const handleSkip = () => {
    navigation.navigate('Main' as never);
  };

  const handleLogin = () => {
    navigation.navigate('Auth' as never);
  };

  const currentStep = onboardingSteps[currentIndex];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={[styles.iconContainer, { backgroundColor: colors.surface.selected }]}>
            <Ionicons name={currentStep.icon as any} size={64} color={colors.brand.primary} />
          </View>

          <Text style={[styles.title, { color: colors.text.primary }]}>
            {currentStep.title}
          </Text>

          <Text style={[styles.description, { color: colors.text.secondary }]}>
            {currentStep.description}
          </Text>

          <View style={styles.pagination}>
            {onboardingSteps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor:
                      index === currentIndex ? colors.brand.primary : colors.border.default,
                  },
                ]}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.background.primary }]}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: colors.text.tertiary }]}>
            Passer
          </Text>
        </TouchableOpacity>

        <AngelButton
          title={currentIndex === onboardingSteps.length - 1 ? 'Commencer' : 'Suivant'}
          onPress={handleNext}
          style={styles.button}
        />

        {currentIndex === onboardingSteps.length - 1 && (
          <TouchableOpacity onPress={handleLogin} style={styles.loginButton}>
            <Text style={[styles.loginText, { color: colors.brand.primary }]}>
              J&apos;ai déjà un compte
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 48,
  },
  pagination: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 32,
    paddingTop: 16,
  },
  skipButton: {
    alignSelf: 'center',
    marginBottom: 16,
  },
  skipText: {
    fontSize: 15,
  },
  button: {
    marginBottom: 16,
  },
  loginButton: {
    alignSelf: 'center',
  },
  loginText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
