import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput,
  TouchableOpacity, FlatList, RefreshControl,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow } from '../src/theme';
import { getDashboardStats, searchPatients } from '../src/database/db';

export default function Dashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  useFocusEffect(useCallback(() => {
    loadStats();
  }, []));

  async function loadStats() {
    const s = await getDashboardStats();
    setStats(s);
  }

  async function handleSearch(q: string) {
    setQuery(q);
    if (q.length < 1) { setResults([]); return; }
    setSearching(true);
    const r = await searchPatients(q);
    setResults(r);
    setSearching(false);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      <ScrollView style={s.scroll} contentContainerStyle={{ paddingBottom: 80 }} showsVerticalScrollIndicator={false}>

        {/* Hero */}
        <View style={s.hero}>
          <Text style={s.heroIcon}>☪</Text>
          <Text style={s.heroTitle}>عيادة د. عبد القادر</Text>
          <Text style={s.heroSub}>إدارة احترافية لعيادتك الطبية</Text>
        </View>

        {/* Revenue Cards */}
        <Text style={s.sectionLabel}>💰 الإيرادات المالية</Text>
        <View style={s.grid2}>
          <RevCard label="إجمالي الإيرادات" value={stats?.total_revenue} color="#28a745" icon="💰" />
          <RevCard label="المحصّل الفعلي" value={stats?.total_collected} color="#17a2b8" icon="✅" />
          <RevCard
            label={stats?.total_debt > 0 ? 'الديون المتبقية' : 'لا ديون ✓'}
            value={stats?.total_debt}
            color={stats?.total_debt > 0 ? Colors.danger : Colors.success}
            icon="⏳"
          />
          <RevCard
            label={stats?.total_profit > 0 ? 'أرباح إضافية' : 'الأرباح الإضافية'}
            value={stats?.total_profit}
            color={stats?.total_profit > 0 ? '#0d9f5a' : '#94a3b8'}
            icon="📈"
          />
        </View>

        {/* Quick Stats */}
        <Text style={s.sectionLabel}>📊 الإحصائيات السريعة</Text>
        <View style={s.grid3}>
          <QuickStat icon="👥" value={stats?.total_patients ?? '—'} label="مريض" color="#667eea" />
          <QuickStat icon="☪" value={stats?.total_visits ?? '—'} label="زيارة" color={Colors.red} />
          <QuickStat icon="📅" value={stats?.today_appointments ?? '—'} label="موعد اليوم" color="#fd7e14" />
        </View>

        {/* Search */}
        <Text style={s.sectionLabel}>🔍 البحث عن مريض</Text>
        <View style={s.searchCard}>
          <View style={s.searchRow}>
            <Text style={{ fontSize: 18, marginLeft: 8 }}>🔍</Text>
            <TextInput
              value={query}
              onChangeText={handleSearch}
              placeholder="ابحث بالاسم أو رقم الهاتف..."
              placeholderTextColor={Colors.textLight}
              style={s.searchInput}
              textAlign="right"
            />
            {query.length > 0 && (
              <TouchableOpacity onPress={() => { setQuery(''); setResults([]); }}>
                <Text style={{ color: Colors.textMuted, fontSize: 16, marginRight: 8 }}>✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {results.length > 0 && (
            <View style={{ marginTop: 12 }}>
              {results.map(p => (
                <TouchableOpacity
                  key={p.id}
                  style={s.searchResult}
                  onPress={() => router.push(`/patients/${p.id}`)}
                  activeOpacity={0.7}
                >
                  <View>
                    <Text style={s.searchName}>{p.name}</Text>
                    <Text style={s.searchMeta}>
                      {p.phone ? `📱 ${p.phone}` : ''}
                      {p.age ? `  🎂 ${p.age} سنة` : ''}
                    </Text>
                  </View>
                  {p.total_debt > 0 ? (
                    <View style={s.debtBadge}>
                      <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>دين</Text>
                      <Text style={{ color: '#fff', fontSize: 14, fontWeight: '900' }}>{p.total_debt.toFixed(0)}</Text>
                    </View>
                  ) : (
                    <View style={s.paidBadge}><Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>✅ مسدد</Text></View>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <Text style={s.sectionLabel}>⚡ إجراءات سريعة</Text>
        <View style={s.grid2}>
          {[
            { label: 'مريض جديد', icon: '👤', color: '#667eea', route: '/patients/new' },
            { label: 'قائمة المرضى', icon: '📋', color: '#28a745', route: '/patients' },
            { label: 'المواعيد', icon: '📅', color: '#6f42c1', route: '/appointments' },
            { label: 'التقارير', icon: '📊', color: '#fd7e14', route: '/reports' },
          ].map(item => (
            <TouchableOpacity
              key={item.route}
              style={s.actionCard}
              onPress={() => router.push(item.route as any)}
              activeOpacity={0.8}
            >
              <View style={[s.actionIcon, { backgroundColor: item.color }]}>
                <Text style={{ fontSize: 24 }}>{item.icon}</Text>
              </View>
              <Text style={s.actionLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function RevCard({ label, value, color, icon }: any) {
  return (
    <View style={[s.revCard, { borderTopColor: color }]}>
      <View style={[s.revIcon, { backgroundColor: color + '22' }]}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <Text style={s.revLabel}>{label}</Text>
      <Text style={[s.revValue, { color }]}>{(value ?? 0).toFixed(2)}</Text>
      <Text style={s.revCurrency}>ل.س</Text>
    </View>
  );
}

function QuickStat({ icon, value, label, color }: any) {
  return (
    <View style={[s.quickStat, { borderRightColor: color }]}>
      <View style={[s.quickIcon, { backgroundColor: color }]}>
        <Text style={{ fontSize: 18 }}>{icon}</Text>
      </View>
      <Text style={[s.quickVal, { color }]}>{value}</Text>
      <Text style={s.quickLbl}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: Colors.bg },

  hero: {
    backgroundColor: Colors.primaryDark,
    margin: 16, borderRadius: Radius.lg,
    padding: 24, alignItems: 'center',
  },
  heroIcon: { fontSize: 36, color: Colors.red, marginBottom: 8 },
  heroTitle: { color: '#fff', fontSize: 20, fontWeight: '900', marginBottom: 4 },
  heroSub: { color: 'rgba(255,255,255,.6)', fontSize: 13 },

  sectionLabel: {
    fontSize: 15, fontWeight: '800', color: Colors.text,
    marginHorizontal: 16, marginTop: 4, marginBottom: 8, textAlign: 'right',
  },

  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 16, marginBottom: 8 },
  grid3: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 8 },

  revCard: {
    backgroundColor: Colors.card, borderRadius: Radius.md,
    padding: 14, alignItems: 'center', width: '47.5%',
    borderTopWidth: 4, ...Shadow.sm, borderWidth: 1, borderColor: Colors.border,
  },
  revIcon: {
    width: 42, height: 42, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  revLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '600', textAlign: 'center', marginBottom: 4 },
  revValue: { fontSize: 20, fontWeight: '900' },
  revCurrency: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },

  quickStat: {
    flex: 1, backgroundColor: Colors.card,
    borderRadius: Radius.md, padding: 10,
    alignItems: 'center', borderRightWidth: 4,
    ...Shadow.sm, borderWidth: 1, borderColor: Colors.border,
  },
  quickIcon: {
    width: 38, height: 38, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center', marginBottom: 6,
  },
  quickVal: { fontSize: 22, fontWeight: '900', lineHeight: 24 },
  quickLbl: { fontSize: 11, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },

  searchCard: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    padding: 14, marginHorizontal: 16, marginBottom: 8,
    ...Shadow.sm, borderWidth: 1, borderColor: Colors.border,
  },
  searchRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: Colors.subtle, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1, paddingVertical: 11, fontSize: 15, color: Colors.text,
  },
  searchResult: {
    flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between',
    padding: 12, backgroundColor: Colors.subtle, borderRadius: Radius.md,
    marginBottom: 8, borderRightWidth: 3, borderRightColor: Colors.accent,
  },
  searchName: { fontSize: 15, fontWeight: '800', color: Colors.primaryDark, textAlign: 'right' },
  searchMeta: { fontSize: 12, color: Colors.textMuted, marginTop: 2, textAlign: 'right' },
  debtBadge: {
    backgroundColor: Colors.danger, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center',
  },
  paidBadge: {
    backgroundColor: Colors.success, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6,
  },

  actionCard: {
    backgroundColor: Colors.card, borderRadius: Radius.md,
    padding: 16, alignItems: 'center', width: '47.5%',
    ...Shadow.sm, borderWidth: 1, borderColor: Colors.border,
  },
  actionIcon: {
    width: 52, height: 52, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  actionLabel: { fontSize: 13, fontWeight: '800', color: Colors.text },
});
