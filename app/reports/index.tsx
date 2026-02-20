import React, { useCallback, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow } from '../../src/theme';
import { getDashboardStats, getDb } from '../../src/database/db';
import { SectionTitle } from '../../src/components/UI';

export default function Reports() {
  const [stats, setStats] = useState<any>(null);
  const [debtors, setDebtors] = useState<any[]>([]);

  useFocusEffect(useCallback(() => { load(); }, []));

  async function load() {
    const s = await getDashboardStats();
    setStats(s);

    const db = await getDb();
    const d = await db.getAllAsync<any>(`
      SELECT p.name, p.phone,
        COALESCE(SUM(CASE WHEN v.total_cost > v.paid_amount THEN v.total_cost - v.paid_amount ELSE 0 END), 0) as debt
      FROM patients p
      LEFT JOIN visits v ON p.id = v.patient_id
      GROUP BY p.id HAVING debt > 0
      ORDER BY debt DESC LIMIT 10
    `);
    setDebtors(d);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      <View style={s.header}>
        <Text style={s.headerTitle}>التقارير والإحصائيات</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 80 }} showsVerticalScrollIndicator={false}>

        {/* Revenue */}
        <SectionTitle title="💰 الملخص المالي" />
        <View style={s.grid2}>
          <ReportCard label="إجمالي الإيرادات" value={(stats?.total_revenue || 0).toFixed(2)} color={Colors.success} icon="💰" curr="ل.س" />
          <ReportCard label="المحصّل الفعلي" value={(stats?.total_collected || 0).toFixed(2)} color={Colors.info} icon="✅" curr="ل.س" />
          <ReportCard
            label={stats?.total_debt > 0 ? 'الديون المتبقية' : 'لا ديون ✓'}
            value={(stats?.total_debt || 0).toFixed(2)}
            color={stats?.total_debt > 0 ? Colors.danger : Colors.success}
            icon="⏳" curr="ل.س"
          />
          <ReportCard
            label={stats?.total_profit > 0 ? 'أرباح إضافية' : 'الأرباح الإضافية'}
            value={(stats?.total_profit || 0).toFixed(2)}
            color={stats?.total_profit > 0 ? '#0d9f5a' : '#94a3b8'}
            icon="📈" curr="ل.س"
          />
        </View>

        {/* General Stats */}
        <SectionTitle title="📊 إحصائيات عامة" />
        <View style={s.statsGrid}>
          <StatRow icon="👥" label="إجمالي المرضى" value={stats?.total_patients ?? 0} color="#667eea" />
          <StatRow icon="☪" label="إجمالي الزيارات" value={stats?.total_visits ?? 0} color={Colors.red} />
          <StatRow icon="📅" label="مواعيد اليوم" value={stats?.today_appointments ?? 0} color="#fd7e14" />
          <StatRow icon="💵" label="محصّل اليوم" value={`${(stats?.today_revenue || 0).toFixed(0)} ل.س`} color={Colors.success} />
        </View>

        {/* Top Debtors */}
        {debtors.length > 0 && (
          <>
            <SectionTitle title="⏳ أعلى الديون" />
            <View style={s.debtorsCard}>
              {debtors.map((d, i) => (
                <View key={i} style={[s.debtorRow, i < debtors.length - 1 && s.debtorBorder]}>
                  <View style={s.debtorRank}>
                    <Text style={s.debtorRankText}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.debtorName}>{d.name}</Text>
                    {d.phone ? <Text style={s.debtorPhone}>📱 {d.phone}</Text> : null}
                  </View>
                  <View style={s.debtBadge}>
                    <Text style={s.debtAmt}>{d.debt.toFixed(0)}</Text>
                    <Text style={s.debtCurr}>ل.س</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function ReportCard({ label, value, color, icon, curr }: any) {
  return (
    <View style={[s.reportCard, { borderTopColor: color }]}>
      <View style={[s.reportIcon, { backgroundColor: color + '22' }]}>
        <Text style={{ fontSize: 20 }}>{icon}</Text>
      </View>
      <Text style={s.reportLabel}>{label}</Text>
      <Text style={[s.reportValue, { color }]}>{value}</Text>
      {curr && <Text style={s.reportCurr}>{curr}</Text>}
    </View>
  );
}

function StatRow({ icon, label, value, color }: any) {
  return (
    <View style={[s.statRow, { borderRightColor: color }]}>
      <Text style={{ fontSize: 20 }}>{icon}</Text>
      <Text style={s.statLabel}>{label}</Text>
      <Text style={[s.statValue, { color }]}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: Colors.primaryDark, paddingHorizontal: 16, paddingVertical: 16,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'right' },

  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  reportCard: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    padding: 14, alignItems: 'center', width: '47.5%',
    borderTopWidth: 4, ...Shadow.sm, borderWidth: 1, borderColor: Colors.border,
  },
  reportIcon: {
    width: 44, height: 44, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  reportLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '600', textAlign: 'center', marginBottom: 4 },
  reportValue: { fontSize: 20, fontWeight: '900' },
  reportCurr: { fontSize: 11, color: Colors.textMuted, marginTop: 1 },

  statsGrid: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    overflow: 'hidden', marginBottom: 16, ...Shadow.sm,
  },
  statRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12,
    padding: 14, borderBottomWidth: 1, borderBottomColor: Colors.border,
    borderRightWidth: 4,
  },
  statLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text, textAlign: 'right' },
  statValue: { fontSize: 18, fontWeight: '900' },

  debtorsCard: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border,
    overflow: 'hidden', ...Shadow.sm, marginBottom: 16,
  },
  debtorRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    padding: 12, gap: 10,
  },
  debtorBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  debtorRank: {
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center',
  },
  debtorRankText: { fontSize: 12, fontWeight: '800', color: Colors.textMuted },
  debtorName: { fontSize: 14, fontWeight: '800', color: Colors.text, textAlign: 'right' },
  debtorPhone: { fontSize: 12, color: Colors.textMuted, marginTop: 1, textAlign: 'right' },
  debtBadge: {
    backgroundColor: Colors.danger, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 6, alignItems: 'center',
  },
  debtAmt: { color: '#fff', fontSize: 15, fontWeight: '900' },
  debtCurr: { color: 'rgba(255,255,255,.7)', fontSize: 9 },
});
