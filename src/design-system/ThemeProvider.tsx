import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { Alert } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { darkTheme, lightTheme, Theme } from './theme';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
  initialDark?: boolean;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialDark = false,
}) => {
  const database = useSQLiteContext();
  const [isDark, setIsDark] = React.useState(initialDark);

  useEffect(() => {
    let active = true;

    void database.getFirstAsync<{ value: string }>(
      "SELECT value FROM app_state WHERE key = 'theme'",
    ).then((savedTheme) => {
      if (active && savedTheme) setIsDark(savedTheme.value === 'dark');
    }).catch((error: unknown) => {
      Alert.alert(
        'Préférence non chargée',
        error instanceof Error ? error.message : 'Impossible de lire le thème enregistré.',
      );
    });

    return () => {
      active = false;
    };
  }, [database]);

  const toggleTheme = () => {
    const nextIsDark = !isDark;
    setIsDark(nextIsDark);
    void database.runAsync(
      "INSERT OR REPLACE INTO app_state (key, value) VALUES ('theme', ?)",
      nextIsDark ? 'dark' : 'light',
    ).catch((error: unknown) => {
      Alert.alert(
        'Préférence non enregistrée',
        error instanceof Error ? error.message : 'Impossible d’enregistrer le thème.',
      );
    });
  };

  const theme: Theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};



export const useThemeContext = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeContext must be used within a ThemeProvider');
  }
  return context;
};

export const useThemeColors = () => {
  const { theme } = useThemeContext();
  return theme.colors;
};
