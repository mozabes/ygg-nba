import { createTheme } from '@mozabes/ygg-sports/web';

export { THEME_CHOICES, type ThemeChoice } from '@mozabes/ygg-sports/web';

/** Dark unless the viewer picked otherwise. The bar colours match the page background. */
export const { storedTheme, isDark, applyTheme, initTheme, useTheme, useIsDark } = createTheme({
  key: 'ygg-nba:theme',
  fallback: 'dark',
  barColor: { dark: '#0f0f0e', light: '#ffffff' },
});
