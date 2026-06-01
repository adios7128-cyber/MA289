import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Palette } from '../theme';

type Props = {
  palette: Palette;
  title: string;
  canGoBack: boolean;
  loading: boolean;
  theme: 'light' | 'dark';
  onMenu: () => void;
  onBack: () => void;
  onReload: () => void;
  onToggleTheme: () => void;
};

/** Top app bar: menu, current service title, and navigation controls. */
export default function TopBar({
  palette,
  title,
  canGoBack,
  loading,
  theme,
  onMenu,
  onBack,
  onReload,
  onToggleTheme,
}: Props) {
  return (
    <View style={[styles.bar, { backgroundColor: palette.topbar, borderBottomColor: palette.border }]}>
      <TouchableOpacity onPress={onMenu} style={styles.btn} hitSlop={hit}>
        <Text style={[styles.icon, { color: palette.text }]}>☰</Text>
      </TouchableOpacity>

      {canGoBack ? (
        <TouchableOpacity onPress={onBack} style={styles.btn} hitSlop={hit}>
          <Text style={[styles.icon, { color: palette.text }]}>‹</Text>
        </TouchableOpacity>
      ) : null}

      <Text style={[styles.title, { color: palette.text }]} numberOfLines={1}>
        {title}
      </Text>

      {loading ? <Text style={[styles.loading, { color: palette.accent }]}>•••</Text> : null}

      <TouchableOpacity onPress={onReload} style={styles.btn} hitSlop={hit}>
        <Text style={[styles.icon, { color: palette.textDim }]}>⟳</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={onToggleTheme} style={styles.btn} hitSlop={hit}>
        <Text style={[styles.icon, { color: palette.textDim }]}>
          {theme === 'dark' ? '☀' : '☾'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const hit = { top: 8, bottom: 8, left: 8, right: 8 };

const styles = StyleSheet.create({
  bar: {
    height: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  btn: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 22,
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    marginHorizontal: 4,
  },
  loading: {
    fontSize: 14,
    marginRight: 4,
  },
});
