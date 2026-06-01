import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  BackHandler,
  ActivityIndicator,
  Text,
  Platform,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

import { AppState, Service, ThemeName } from './src/types';
import { loadState, saveState } from './src/storage';
import { getPalette } from './src/theme';
import TopBar from './src/components/TopBar';
import Drawer from './src/components/Drawer';
import AddServiceModal from './src/components/AddServiceModal';

export default function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  // Per-service navigation state and WebView refs.
  const [canGoBack, setCanGoBack] = useState(false);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const webRefs = useRef<Map<string, WebView | null>>(new Map());

  // ---- Load persisted state on first mount --------------------------------
  useEffect(() => {
    loadState().then((loaded) => {
      const active = loaded.activeId ?? loaded.services[0]?.id ?? null;
      setState({ ...loaded, activeId: active });
      if (active) setVisited(new Set([active]));
    });
  }, []);

  // ---- Persist whenever state changes -------------------------------------
  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const palette = useMemo(() => getPalette(state?.theme ?? 'dark'), [state?.theme]);

  const activeService: Service | undefined = useMemo(
    () => state?.services.find((s) => s.id === state?.activeId),
    [state?.services, state?.activeId]
  );

  // ---- Android hardware back routes into the active WebView ---------------
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (canGoBack && state?.activeId) {
        webRefs.current.get(state.activeId)?.goBack();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [drawerOpen, canGoBack, state?.activeId]);

  // ---- Actions ------------------------------------------------------------
  const selectService = useCallback((id: string) => {
    setVisited((prev) => (prev.has(id) ? prev : new Set(prev).add(id)));
    setCanGoBack(false);
    setState((prev) => (prev ? { ...prev, activeId: id } : prev));
    setDrawerOpen(false);
  }, []);

  const removeService = useCallback((id: string) => {
    setState((prev) => {
      if (!prev) return prev;
      const services = prev.services.filter((s) => s.id !== id);
      const activeId = prev.activeId === id ? services[0]?.id ?? null : prev.activeId;
      return { ...prev, services, activeId };
    });
    webRefs.current.delete(id);
    setVisited((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const addService = useCallback((name: string, url: string) => {
    const id = 'custom-' + Date.now().toString(36);
    const palette2 = ['#7c4dff', '#00bfa5', '#ff7043', '#42a5f5', '#ec407a', '#26a69a'];
    setState((prev) => {
      if (!prev) return prev;
      const color = palette2[prev.services.length % palette2.length];
      return { ...prev, services: [...prev.services, { id, name, url, color }], activeId: id };
    });
    setVisited((prev) => new Set(prev).add(id));
    setAddOpen(false);
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) =>
      prev ? { ...prev, theme: (prev.theme === 'dark' ? 'light' : 'dark') as ThemeName } : prev
    );
  }, []);

  const goBack = () => state?.activeId && webRefs.current.get(state.activeId)?.goBack();
  const reload = () => state?.activeId && webRefs.current.get(state.activeId)?.reload();

  // ---- Render -------------------------------------------------------------
  if (!state) {
    return (
      <View style={[styles.boot, { backgroundColor: palette.bg }]}>
        <ActivityIndicator color={palette.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={state.theme === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={[styles.root, { backgroundColor: palette.topbar }]} edges={['top']}>
        <TopBar
          palette={palette}
          title={activeService?.name ?? 'Socialite'}
          canGoBack={canGoBack}
          loading={loadingId === state.activeId}
          theme={state.theme}
          onMenu={() => setDrawerOpen(true)}
          onBack={goBack}
          onReload={reload}
          onToggleTheme={toggleTheme}
        />

        <View style={[styles.body, { backgroundColor: palette.bg }]}>
          {state.services
            .filter((svc) => visited.has(svc.id))
            .map((svc) => {
              const isActive = svc.id === state.activeId;
              return (
                <View
                  key={svc.id}
                  style={[styles.webWrap, { display: isActive ? 'flex' : 'none' }]}
                >
                  <WebView
                    ref={(r) => webRefs.current.set(svc.id, r)}
                    source={{ uri: svc.url }}
                    // Keep cookies/logins across services and launches.
                    sharedCookiesEnabled
                    thirdPartyCookiesEnabled
                    domStorageEnabled
                    javaScriptEnabled
                    cacheEnabled
                    pullToRefreshEnabled
                    allowsBackForwardNavigationGestures
                    // Open popups/new-tab links in the same WebView so logins work.
                    setSupportMultipleWindows={false}
                    onShouldStartLoadWithRequest={() => true}
                    onNavigationStateChange={(navState) => {
                      if (isActive) setCanGoBack(navState.canGoBack);
                    }}
                    onLoadStart={() => setLoadingId(svc.id)}
                    onLoadEnd={() => setLoadingId((cur) => (cur === svc.id ? null : cur))}
                    startInLoadingState
                    renderLoading={() => (
                      <View style={[styles.webLoading, { backgroundColor: palette.bg }]}>
                        <ActivityIndicator color={palette.accent} />
                      </View>
                    )}
                  />
                </View>
              );
            })}

          {!activeService ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: palette.textDim }]}>
                Open the menu (☰) and pick a service to begin.
              </Text>
            </View>
          ) : null}
        </View>
      </SafeAreaView>

      <Drawer
        visible={drawerOpen}
        palette={palette}
        services={state.services}
        activeId={state.activeId}
        onClose={() => setDrawerOpen(false)}
        onSelect={selectService}
        onRemove={removeService}
        onAdd={() => {
          setDrawerOpen(false);
          setAddOpen(true);
        }}
      />

      <AddServiceModal
        visible={addOpen}
        palette={palette}
        onCancel={() => setAddOpen(false)}
        onAdd={addService}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  root: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  webWrap: {
    ...StyleSheet.absoluteFillObject,
  },
  webLoading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});
