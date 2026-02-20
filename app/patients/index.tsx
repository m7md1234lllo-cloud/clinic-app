import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  TextInput, Alert,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow } from '../../src/theme';
import { getPatients, deletePatient } from '../../src/database/db';
import { EmptyState, Btn } from '../../src/components/UI';

export default function PatientsList() {
  const router = useRouter();
  const [patients, setPatients] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [query, setQuery] = useState('');

  useFocusEffect(useCallback(() => {
    load();
  }, []));

  async function load() {
    const p = await getPatients();
    setPatients(p);
    setFiltered(p);
  }

  function handleSearch(q: string) {
    setQuery(q);
    if (!q) { setFiltered(patients); return; }
    const t = q.toLowerCase();
    setFiltered(patients.filter(p =>
      p.name?.toLowerCase().includes(t) ||
      p.phone?.includes(t) ||
      p.national_id?.includes(t)
    ));
  }

  function confirmDelete(id: number, name: string) {
    Alert.alert(
      'حذف المريض',
      `هل تريد حذف ملف "${name}" وجميع زياراته؟`,
      [
        { text: 'إلغاء', style: 'cancel' },
        { text: 'حذف', style: 'destructive', onPress: async () => {
          await deletePatient(id);
          load();
        }},
      ]
    );
  }

  const total = patients.length;
  const hasDept = patients.filter(p => p.total_debt > 0).length;
  const cleared = total - hasDept;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <Text style={s.headerTitle}>قائمة المرضى</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => router.push('/patients/new')}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '300' }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Stats strip */}
      <View style={s.statsStrip}>
        <StripStat value={total} label="مريض" color={Colors.primary} />
        <StripStat value={cleared} label="مسدد" color={Colors.success} />
        <StripStat value={hasDept} label="عليه دين" color={Colors.danger} />
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <View style={s.searchRow}>
          <Text style={{ fontSize: 16, marginLeft: 8 }}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={handleSearch}
            placeholder="بحث سريع..."
            placeholderTextColor={Colors.textLight}
            style={s.searchInput}
            textAlign="right"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Text style={{ color: Colors.textMuted }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={{ padding: 14, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState icon="👥" title="لا يوجد مرضى مسجلين" subtitle="اضغط + لإضافة مريض جديد" />
        }
        renderItem={({ item }) => (
          <PatientCard
            patient={item}
            onPress={() => router.push(`/patients/${item.id}`)}
            onNewVisit={() => router.push({ pathname: '/visits/new', params: { patientId: item.id } })}
            onDelete={() => confirmDelete(item.id, item.name)}
          />
        )}
      />
    </SafeAreaView>
  );
}

function StripStat({ value, label, color }: any) {
  return (
    <View style={[s.stripStat, { borderRightColor: color }]}>
      <Text style={[s.stripVal, { color }]}>{value}</Text>
      <Text style={s.stripLbl}>{label}</Text>
    </View>
  );
}

function PatientCard({ patient: p, onPress, onNewVisit, onDelete }: any) {
  const hasDebt = p.total_debt > 0;
  const hasProfit = p.total_profit > 0;
  return (
    <TouchableOpacity style={[s.card, { borderRightColor: hasDebt ? Colors.danger : Colors.success }]} onPress={onPress} activeOpacity={0.8}>
      {/* Top row */}
      <View style={s.cardTop}>
        <View style={{ flex: 1 }}>
          <Text style={s.patientName}>{p.name}</Text>
          <View style={s.metaRow}>
            {p.age ? <Text style={s.metaItem}>🎂 {p.age} سنة</Text> : null}
            {p.gender ? <Text style={s.metaItem}>{p.gender === 'ذكر' ? '👨' : '👩'}</Text> : null}
            {p.blood_type ? <View style={s.bloodBadge}><Text style={s.bloodText}>🩸 {p.blood_type}</Text></View> : null}
          </View>
          {p.phone ? <Text style={s.phone}>📱 {p.phone}</Text> : null}
        </View>
        {/* Status badge */}
        {hasDebt ? (
          <View style={s.debtBadge}>
            <Text style={s.badgeLabel}>دين</Text>
            <Text style={s.badgeValue}>{p.total_debt.toFixed(0)}</Text>
            <Text style={s.badgeCurr}>ل.س</Text>
          </View>
        ) : hasProfit ? (
          <View style={[s.debtBadge, { backgroundColor: '#0d9f5a' }]}>
            <Text style={s.badgeLabel}>📈 ربح</Text>
            <Text style={s.badgeValue}>+{p.total_profit.toFixed(0)}</Text>
          </View>
        ) : (
          <View style={[s.debtBadge, { backgroundColor: Colors.success }]}>
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: '700' }}>✅ مسدد</Text>
          </View>
        )}
      </View>

      {/* Financial mini */}
      <View style={s.finRow}>
        <View style={s.finItem}>
          <Text style={s.finLabel}>إجمالي الرسوم</Text>
          <Text style={s.finValue}>{(p.total_charges || 0).toFixed(2)}</Text>
        </View>
        <View style={s.finDivider} />
        <View style={s.finItem}>
          <Text style={s.finLabel}>المدفوع</Text>
          <Text style={[s.finValue, { color: Colors.success }]}>{(p.total_paid || 0).toFixed(2)}</Text>
        </View>
      </View>

      {/* Action buttons */}
      <View style={s.btnRow}>
        <TouchableOpacity style={s.btnSecondary} onPress={onPress} activeOpacity={0.8}>
          <Text style={s.btnSecText}>📄 عرض الملف</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.btnPrimary} onPress={onNewVisit} activeOpacity={0.8}>
          <Text style={s.btnPrimText}>➕ زيارة جديدة</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  addBtn: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  statsStrip: {
    flexDirection: 'row-reverse', backgroundColor: Colors.card,
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    gap: 16,
  },
  stripStat: { alignItems: 'center', borderRightWidth: 3, paddingRight: 12 },
  stripVal: { fontSize: 22, fontWeight: '900' },
  stripLbl: { fontSize: 11, color: Colors.textMuted, fontWeight: '600' },
  searchWrap: { padding: 12, backgroundColor: Colors.card, borderBottomWidth: 1, borderBottomColor: Colors.border },
  searchRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    backgroundColor: Colors.subtle, borderRadius: Radius.md,
    borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: 12,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: Colors.text },
  card: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    borderRightWidth: 4, borderWidth: 1, borderColor: Colors.border,
    marginBottom: 12, ...Shadow.sm, overflow: 'hidden',
  },
  cardTop: {
    flexDirection: 'row-reverse', alignItems: 'flex-start',
    padding: 14, gap: 12,
  },
  patientName: { fontSize: 17, fontWeight: '900', color: Colors.text, textAlign: 'right' },
  metaRow: { flexDirection: 'row-reverse', gap: 8, marginTop: 4, flexWrap: 'wrap' },
  metaItem: { fontSize: 12, color: Colors.textMuted },
  bloodBadge: { backgroundColor: '#fef2f2', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  bloodText: { fontSize: 11, color: Colors.danger, fontWeight: '700' },
  phone: { fontSize: 12, color: Colors.textMuted, marginTop: 4, textAlign: 'right' },
  debtBadge: {
    backgroundColor: Colors.danger, borderRadius: 10,
    paddingHorizontal: 10, paddingVertical: 8, alignItems: 'center', minWidth: 70,
  },
  badgeLabel: { color: '#fff', fontSize: 10, fontWeight: '700' },
  badgeValue: { color: '#fff', fontSize: 16, fontWeight: '900' },
  badgeCurr: { color: 'rgba(255,255,255,.7)', fontSize: 10 },
  finRow: {
    flexDirection: 'row-reverse', borderTopWidth: 1, borderTopColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 10,
  },
  finItem: { flex: 1, alignItems: 'center' },
  finDivider: { width: 1, backgroundColor: Colors.border, marginVertical: 4 },
  finLabel: { fontSize: 11, color: Colors.textMuted, fontWeight: '600', marginBottom: 3 },
  finValue: { fontSize: 15, fontWeight: '800', color: Colors.text },
  btnRow: {
    flexDirection: 'row-reverse', gap: 8, padding: 12,
    backgroundColor: '#f8fafc', borderTopWidth: 1, borderTopColor: Colors.border,
  },
  btnSecondary: {
    flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 11, borderRadius: 10,
    borderWidth: 1.5, borderColor: Colors.border, backgroundColor: '#fff',
    gap: 6,
  },
  btnSecText: { color: Colors.primary, fontSize: 13, fontWeight: '700' },
  btnPrimary: {
    flex: 1, flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 11, borderRadius: 10,
    backgroundColor: Colors.accent,
    gap: 6,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  btnPrimText: { color: '#fff', fontSize: 13, fontWeight: '700' },
});
