import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useThemeColors } from '../../design-system/ThemeProvider';
import type { AuthUser } from '../../services/firebaseAuth.types';
import {
  getFirebaseAuthSetupError,
  signInWithGitHub,
  signInWithGoogle,
  signOutFirebaseUser,
  subscribeToFirebaseUser,
} from '../../services/firebaseAuth';

export const AuthScreen = () => {
  const colors = useThemeColors();
  const navigation = useNavigation();
  const authSetupError = getFirebaseAuthSetupError();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(Boolean(authSetupError));
  const [busyProvider, setBusyProvider] = useState<'google' | 'github' | 'signout' | null>(null);
  const [authError, setAuthError] = useState<string | null>(authSetupError);

  useEffect(() => {
    if (authSetupError) return undefined;
    return subscribeToFirebaseUser((firebaseUser) => {
      setUser(firebaseUser);
      setAuthError(null);
      setAuthReady(true);
    });
  }, [authSetupError]);

  const handleSignIn = async (provider: 'google' | 'github') => {
    setBusyProvider(provider);
    setAuthError(null);
    try {
      let signedInUser: AuthUser | null;
      if (provider === 'google') {
        signedInUser = await signInWithGoogle();
      } else {
        signedInUser = await signInWithGitHub();
      }
      if (signedInUser) setUser(signedInUser);
    } catch (error) {
      const message = getSignInErrorMessage(error);
      setAuthError(message);
      if (Platform.OS !== 'web') Alert.alert('Connexion impossible', message);
    } finally {
      setBusyProvider(null);
    }
  };

  const handleSignOut = async () => {
    setBusyProvider('signout');
    setAuthError(null);
    try {
      await signOutFirebaseUser();
    } catch (error) {
      const message = getErrorMessage(error, 'Une erreur est survenue pendant la déconnexion.');
      setAuthError(message);
      if (Platform.OS !== 'web') Alert.alert('Déconnexion impossible', message);
    } finally {
      setBusyProvider(null);
    }
  };

  const handleReturnToApp = () => {
    if (!user) {
      navigation.navigate('Main' as never);
      return;
    }

    const state = navigation.getState();
    const previousRoute = state?.routes[state.index - 1]?.name;
    if (previousRoute === 'Main') {
      navigation.goBack();
    } else {
      navigation.navigate('Main' as never);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Retour"
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Ionicons name="chevron-back" size={23} color={colors.brand.primary} />
        <Text style={[styles.backText, { color: colors.brand.primary }]}>Retour</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={[styles.icon, { backgroundColor: colors.brand.primary + '18' }]}>
          <Ionicons name="person-circle-outline" size={42} color={colors.brand.primary} />
        </View>
        <Text style={[styles.title, { color: colors.text.primary }]}>
          {user ? 'Votre compte est connecté.' : 'Votre espace, en toute simplicité.'}
        </Text>
        <Text style={[styles.description, { color: colors.text.secondary }]}>
          {user
            ? 'Votre compte est géré par Firebase Authentication. Votre bibliothèque musicale reste stockée sur cet appareil.'
            : 'Connectez-vous avec Google ou GitHub. Votre bibliothèque musicale reste locale et un compte est facultatif.'}
        </Text>

        {authError && (
          <Text accessibilityRole="alert" style={[styles.authError, { color: colors.error }]}>
            {authError}
          </Text>
        )}

        <View style={[styles.providerCard, { backgroundColor: colors.surface.default, borderColor: colors.border.default }]}>
          {!authReady ? (
            <ActivityIndicator color={colors.brand.primary} style={styles.authLoading} />
          ) : user ? (
            <>
              <View style={styles.accountRow}>
                <Ionicons name="checkmark-circle" size={21} color={colors.brand.primary} />
                <View style={styles.accountCopy}>
                  <Text style={[styles.providerText, { color: colors.text.primary }]}>
                    {user.displayName || user.email || 'Utilisateur connecté'}
                  </Text>
                  {user.displayName && user.email && (
                    <Text style={[styles.accountEmail, { color: colors.text.secondary }]}>{user.email}</Text>
                  )}
                </View>
              </View>
              <Text style={[styles.accountEmail, { color: colors.text.secondary }]}>
                Google et GitHub restent des comptes distincts. Choisir un fournisseur ci-dessous bascule vers son compte.
              </Text>
              <View style={[styles.separator, { backgroundColor: colors.border.default }]} />
              <ProviderRow
                icon="logo-google"
                label="Changer de compte Google"
                colors={colors}
                disabled={busyProvider !== null}
                isLoading={busyProvider === 'google'}
                onPress={() => void handleSignIn('google')}
              />
              <View style={[styles.separator, { backgroundColor: colors.border.default }]} />
              <ProviderRow
                icon="logo-github"
                label="Changer de compte GitHub"
                colors={colors}
                disabled={busyProvider !== null}
                isLoading={busyProvider === 'github'}
                onPress={() => void handleSignIn('github')}
              />
              <TouchableOpacity
                accessibilityRole="button"
                disabled={busyProvider !== null}
                onPress={() => void handleSignOut()}
                style={styles.signOutButton}
              >
                {busyProvider === 'signout' ? (
                  <ActivityIndicator color={colors.error} />
                ) : (
                  <Text style={[styles.signOutText, { color: colors.error }]}>Se déconnecter</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
              <ProviderRow
                icon="logo-google"
                label="Continuer avec Google"
                colors={colors}
                disabled={busyProvider !== null}
                isLoading={busyProvider === 'google'}
                onPress={() => void handleSignIn('google')}
              />
              <View style={[styles.separator, { backgroundColor: colors.border.default }]} />
              <ProviderRow
                icon="logo-github"
                label="Continuer avec GitHub"
                colors={colors}
                disabled={busyProvider !== null}
                isLoading={busyProvider === 'github'}
                onPress={() => void handleSignIn('github')}
              />
            </>
          )}
        </View>
        <Text style={[styles.note, { color: colors.text.tertiary }]}>
          Firebase Auth enregistre uniquement votre identité de connexion. Aucun fichier audio n’est envoyé.
        </Text>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        onPress={handleReturnToApp}
        style={[styles.continueButton, { backgroundColor: colors.brand.primary }]}
      >
        <Text style={styles.continueText}>
          {user ? 'Retourner à l’application' : 'Continuer sans compte'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function getSignInErrorMessage(error: unknown): string {
  const code = getErrorCode(error);
  if (code === 'auth/invalid-cert-hash') {
    return 'Firebase ne reconnaît pas le certificat qui signe cette APK. Dans Firebase Console > Paramètres du projet > Vos applications > Android, ajoutez la SHA-1 du certificat de signature de cette APK. Téléchargez ensuite le nouveau google-services.json à la racine du projet et reconstruisez l’APK. Pour une APK publiée sur Play Store, utilisez l’empreinte du certificat de signature de l’application Play, pas celle du certificat d’envoi.';
  }
  if (code === 'auth/account-exists-with-different-credential') {
    return 'Firebase bloque les comptes distincts qui partagent la même adresse e-mail avec le réglage actuel. Dans Firebase Console > Authentication > Settings, autorisez plusieurs comptes par adresse e-mail, ou utilisez une autre adresse. Aucun compte ne sera associé.';
  }
  if (code === 'DEVELOPER_ERROR') {
    return 'La configuration Google Android ne correspond pas à cette APK. Vérifiez le nom de package et l’empreinte SHA-1 du certificat de signature dans Firebase/Google Cloud, puis téléchargez à nouveau google-services.json et reconstruisez l’APK.';
  }
  if (code === 'PLAY_SERVICES_NOT_AVAILABLE') {
    return 'Google Play Services est absent ou obsolète sur cet appareil.';
  }
  return getErrorMessage(error, 'Une erreur est survenue pendant la connexion.');
}

function getErrorCode(error: unknown): string | null {
  if (typeof error !== 'object' || error === null || !('code' in error)) return null;
  return typeof error.code === 'string' ? error.code : null;
}

function ProviderRow({
  icon,
  label,
  colors,
  disabled,
  isLoading,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  colors: ReturnType<typeof useThemeColors>;
  disabled: boolean;
  isLoading: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.providerRow, disabled && styles.disabledProvider]}
    >
      <Ionicons name={icon} size={20} color={colors.brand.primary} />
      <Text style={[styles.providerText, { color: colors.text.primary }]}>{label}</Text>
      {isLoading && <ActivityIndicator color={colors.brand.primary} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 24, paddingBottom: 20 },
  backButton: { flexDirection: 'row', alignItems: 'center', minHeight: 48, alignSelf: 'flex-start' },
  backText: { fontSize: 16, marginLeft: 3 },
  content: { flex: 1, justifyContent: 'center' },
  icon: { width: 72, height: 72, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  title: { fontSize: 31, lineHeight: 38, fontWeight: '700', letterSpacing: -0.7, marginBottom: 12 },
  description: { fontSize: 16, lineHeight: 24, marginBottom: 28 },
  authError: { fontSize: 13, lineHeight: 19, marginBottom: 12 },
  providerCard: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 16, paddingHorizontal: 16 },
  providerRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12 },
  disabledProvider: { opacity: 0.6 },
  providerText: { flex: 1, fontSize: 15, fontWeight: '600' },
  authLoading: { minHeight: 116 },
  accountRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  accountCopy: { flex: 1 },
  accountEmail: { fontSize: 13, marginTop: 4 },
  signOutButton: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  signOutText: { fontSize: 14, fontWeight: '600' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 32 },
  note: { fontSize: 12, lineHeight: 18, marginTop: 12 },
  continueButton: { minHeight: 52, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  continueText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
