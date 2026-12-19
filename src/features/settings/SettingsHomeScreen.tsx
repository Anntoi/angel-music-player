import React, { useEffect, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useThemeColors, useThemeContext } from '../../design-system/ThemeProvider';
import type { AuthUser } from '../../services/firebaseAuth.types';
import {
  getFirebaseAuthSetupError,
  subscribeToFirebaseUser,
} from '../../services/firebaseAuth';
import { useMusic } from '../../state/MusicProvider';

export const SettingsHomeScreen = () => {
  const colors = useThemeColors();
  const { theme, toggleTheme } = useThemeContext();
  const { songs, importSongs } = useMusic();
  const navigation = useNavigation();
  const authSetupError = getFirebaseAuthSetupError();
  const [firebaseUser, setFirebaseUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    if (authSetupError) return undefined;
    return subscribeToFirebaseUser(setFirebaseUser);
  }, [authSetupError]);

  const openAuth = () => {
    navigation.getParent()?.getParent()?.getParent()?.navigate('Auth' as never);
  };

  const importLibrary = async () => {
    try {
      await importSongs();
    } catch (error) {
      Alert.alert('Import impossible', error instanceof Error ? error.message : 'Une erreur est survenue.');
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background.primary }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={[styles.eyebrow, { color: colors.text.tertiary }]}>PERSONNALISATION</Text>
        <Text style={[styles.title, { color: colors.text.primary }]}>Réglages</Text>

        <Text style={[styles.sectionTitle, { color: colors.text.tertiary }]}>COMPTE</Text>
        <View style={[styles.group, { backgroundColor: colors.surface.default }]}>
          <SettingsRow
            icon="person-outline"
            label={firebaseUser ? firebaseUser.displayName || 'Compte connecté' : 'Connexion et synchronisation'}
            detail={firebaseUser ? firebaseUser.email || 'Connecté' : 'Optionnelle'}
            colors={colors}
            onPress={openAuth}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.tertiary }]}>APPARENCE</Text>
        <View style={[styles.group, { backgroundColor: colors.surface.default }]}>
          <View style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: colors.brand.secondary + '18' }]}>
              <Ionicons name="moon-outline" size={18} color={colors.brand.secondary} />
            </View>
            <Text style={[styles.label, { color: colors.text.primary }]}>Apparence sombre</Text>
            <Switch
              accessibilityLabel="Activer l’apparence sombre"
              value={theme.isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.border.default, true: colors.brand.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.tertiary }]}>BIBLIOTHÈQUE</Text>
        <View style={[styles.group, { backgroundColor: colors.surface.default }]}>
          <SettingsRow
            icon="musical-notes-outline"
            label="Morceaux importés"
            detail={String(songs.length)}
            colors={colors}
          />
          <View style={[styles.separator, { backgroundColor: colors.border.default }]} />
          <SettingsRow
            icon="add-circle-outline"
            label="Importer des morceaux"
            colors={colors}
            onPress={() => void importLibrary()}
          />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text.tertiary }]}>CONFIDENTIALITÉ</Text>
        <View style={[styles.group, { backgroundColor: colors.surface.default }]}>
          <SettingsRow
            icon="phone-portrait-outline"
            label="Stockage local"
            detail="Activé"
            colors={colors}
          />
          <View style={[styles.separator, { backgroundColor: colors.border.default }]} />
          <View style={styles.privacyNote}>
            <Ionicons name="lock-closed-outline" size={15} color={colors.text.tertiary} />
            <Text style={[styles.privacyText, { color: colors.text.tertiary }]}>
              Vos fichiers audio ne quittent pas cet appareil.
            </Text>
          </View>
        </View>

        <Text style={[styles.version, { color: colors.text.tertiary }]}>Angel Music Player · Version 1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

function SettingsRow({
  icon,
  label,
  detail,
  colors,
  onPress,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  detail?: string;
  colors: ReturnType<typeof useThemeColors>;
  onPress?: () => void;
}) {
  const content = (
    <>
      <View style={[styles.rowIcon, { backgroundColor: colors.surface.selected }]}>
        <Ionicons name={icon} size={18} color={colors.text.secondary} />
      </View>
      <Text style={[styles.label, { color: colors.text.primary }]}>{label}</Text>
      {detail && <Text style={[styles.detail, { color: colors.text.tertiary }]}>{detail}</Text>}
      {onPress && <Ionicons name="chevron-forward" size={16} color={colors.text.tertiary} />}
    </>
  );

  return onPress ? (
    <TouchableOpacity accessibilityRole="button" onPress={onPress} style={styles.row}>
      {content}
    </TouchableOpacity>
  ) : (
    <View style={styles.row}>{content}</View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.1, marginBottom: 5 },
  title: { fontSize: 32, fontWeight: '700', letterSpacing: -0.7, marginBottom: 28 },
  sectionTitle: { fontSize: 11, fontWeight: '700', letterSpacing: 0.9, marginBottom: 9, marginTop: 22, marginLeft: 4 },
  group: { borderRadius: 16, overflow: 'hidden' },
  row: { minHeight: 57, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 12 },
  rowIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 15, fontWeight: '500' },
  detail: { fontSize: 14 },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: 58 },
  privacyNote: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  privacyText: { fontSize: 12 },
  version: { textAlign: 'center', fontSize: 12, marginTop: 30 },
});
