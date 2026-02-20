import { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, I18nManager } from 'react-native';
import { Tabs, useRouter, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../src/theme';
import { getDb } from '../src/database/db';

// Force RTL
I18nManager.allowRTL(true);
I18nManager.forceRTL(true);

export default function RootLayout() {
  useEffect(() => {
    // Initialize DB on app start
    getDb().catch(console.error);
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor={Colors.primaryDark} />
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <BottomNav {...props} />}
      >
        <Tabs.Screen name="index" />
        <Tabs.Screen name="patients/index" />
        <Tabs.Screen name="patients/new" />
        <Tabs.Screen name="patients/[id]" />
        <Tabs.Screen name="visits/new" />
        <Tabs.Screen name="appointments/index" />
        <Tabs.Screen name="doctors/index" />
        <Tabs.Screen name="reports/index" />
        <Tabs.Screen name="settings/index" />
      </Tabs>
    </SafeAreaProvider>
  );
}

// ===== Bottom Navigation =====
const NAV_ITEMS = [
  { name: 'reports/index', label: 'التقارير', icon: '📊' },
  { name: 'appointments/index', label: 'المواعيد', icon: '📅' },
  { name: 'patients/new', label: '', icon: '+', isCenter: true },
  { name: 'patients/index', label: 'المرضى', icon: '👥' },
  { name: 'index', label: 'الرئيسية', icon: '🏠' },
];

function BottomNav({ state, navigation }: any) {
  const pathname = usePathname();

  // Hide bottom nav on add/edit screens that aren't the center button target
  const hiddenScreens = ['/visits/new', '/patients/new', '/settings/index'];
  if (hiddenScreens.includes(pathname) && pathname !== '/patients/new') {
    return null;
  }

  const isActive = (name: string) => {
    if (name === 'index') return pathname === '/';
    return pathname.includes(name.replace('/index', ''));
  };

  return (
    <View style={bnStyles.bar}>
      {NAV_ITEMS.map((item) => {
        const active = isActive(item.name);
        if (item.isCenter) {
          return (
            <TouchableOpacity
              key={item.name}
              onPress={() => navigation.navigate(item.name)}
              activeOpacity={0.85}
              style={bnStyles.centerWrap}
            >
              <View style={bnStyles.centerBtn}>
                <Text style={{ color: '#fff', fontSize: 28, fontWeight: '300', lineHeight: 32 }}>+</Text>
              </View>
            </TouchableOpacity>
          );
        }
        return (
          <TouchableOpacity
            key={item.name}
            onPress={() => navigation.navigate(item.name)}
            activeOpacity={0.7}
            style={bnStyles.item}
          >
            {active && <View style={bnStyles.activeBar} />}
            <Text style={{ fontSize: 22, marginBottom: 2 }}>{item.icon}</Text>
            <Text style={[bnStyles.label, active && { color: Colors.accent }]}>{item.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const bnStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    height: 64,
    alignItems: 'stretch',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
    position: 'relative',
  },
  activeBar: {
    position: 'absolute',
    top: 0, left: '25%', right: '25%',
    height: 3,
    backgroundColor: Colors.accent,
    borderRadius: 3,
  },
  label: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textLight,
    marginTop: 1,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBtn: {
    width: 52, height: 52,
    borderRadius: 16,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
});
