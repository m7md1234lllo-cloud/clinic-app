import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
} from 'react-native';
import { useFocusEffect, useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow } from '../../src/theme';
import { getPatient, getVisits, deletePatient } from '../../src/database/db';
import { SectionTitle, EmptyState } from '../../src/components/UI';

export default function PatientDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [patient, setPatient] = useState<any>(null);
  const [visits, setVisits] = useState<any[]>([]);

  useFocusEffect(useCallback(() => {
    load();
  }, [id]));

  async function load() {
    const p = await getPatient(Number(id));
    const v = await getVisits(Number(id));
    setPatient(p);
    setVisits(v);
  }

  function confirmDelete() {
    Alert.alert('حذف المريض', 'سيتم حذف جميع بيانات وزيارات المريض. هل أنت متأكد؟', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: async () => {
        await deletePatient(Number(id));
        router.replace('/patients');
      }},
    ]);
  }

  if (!patient) return null;

  const hasDebt = patient.total_debt > 0;
  const hasProfit = patient.total_profit > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.iconBtn}>
          <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle} numberOfLines={1}>{patient.name}</Text>
        <View style={s.headerActions}>
          <TouchableOpacity
            style={s.iconBtn}
            onPress={() => router.push({ pathname: '/patients/new', params: { id: patient.id } })}
          >
            <Text style={{ color: '#fff', fontSize: 16 }}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.iconBtn, { backgroundColor: Colors.danger + '33' }]} onPress={confirmDelete}>
            <Text style={{ color: '#fff', fontSize: 16 }}>🗑</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 80 }} showsVerticalScrollIndicator={false}>

        {/* Patient Identity Card */}
        <View style={s.identityCard}>
          <View style={s.avatarBox}>
            <Text style={{ fontSize: 28, color: '#fff' }}>
              {patient.gender === 'ذكر' ? '👨' : patient.gender === 'أنثى' ? '👩' : '👤'}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.identityName}>{patient.name}</Text>
            <View style={s.vitalsRow}>
              {patient.age ? <VitalCell label="العمر" value={`${patient.age} سنة`} /> : null}
              {patient.gender ? <VitalCell label="الجنس" value={patient.gender} /> : null}
              {patient.blood_type ? <VitalCell label="فصيلة الدم" value={patient.blood_type} valueColor={Colors.danger} /> : null}
              {patient.phone ? <VitalCell label="الهاتف" value={patient.phone} /> : null}
            </View>
          </View>
        </View>

        {/* Allergy Alert */}
        {patient.allergies ? (
          <View style={s.allergyAlert}>
            <Text style={s.allergyIcon}>⚠️</Text>
            <View style={{ flex: 1 }}>
              <Text style={s.allergyTitle}>تنبيه — حساسية موثقة</Text>
              <Text style={s.allergyText}>{patient.allergies}</Text>
            </View>
          </View>
        ) : null}

        {/* Medical Info */}
        {(patient.chronic_diseases || patient.current_medications) ? (
          <View style={[s.sectionCard, { marginHorizontal: 14, marginBottom: 12 }]}>
            <SectionTitle title="المعلومات الطبية" />
            {patient.chronic_diseases ? <InfoRow label="الأمراض المزمنة" value={patient.chronic_diseases} /> : null}
            {patient.current_medications ? <InfoRow label="الأدوية الحالية" value={patient.current_medications} /> : null}
          </View>
        ) : null}

        {/* Financial Summary */}
        <View style={[s.sectionCard, { marginHorizontal: 14, marginBottom: 12 }]}>
          <SectionTitle title="الملخص المالي" />
          <View style={s.finGrid}>
            <FinBox label="إجمالي الرسوم" value={(patient.total_charges || 0).toFixed(2)} color={Colors.primary} />
            <FinBox label="المحصّل" value={(patient.total_paid || 0).toFixed(2)} color={Colors.success} />
            {hasDebt ? <FinBox label="الديون" value={(patient.total_debt || 0).toFixed(2)} color={Colors.danger} /> : null}
            {hasProfit ? <FinBox label="أرباح إضافية" value={`+${(patient.total_profit || 0).toFixed(2)}`} color="#0d9f5a" /> : null}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={s.actionRow}>
          <TouchableOpacity
            style={s.btnPrimary}
            onPress={() => router.push({ pathname: '/visits/new', params: { patientId: id } })}
            activeOpacity={0.8}
          >
            <Text style={s.btnPrimText}>➕ زيارة جديدة</Text>
          </TouchableOpacity>
        </View>

        {/* Visits */}
        <View style={{ marginHorizontal: 14 }}>
          <SectionTitle title={`السجل الطبي — ${visits.length} زيارة`} />

          {visits.length === 0 ? (
            <EmptyState icon="🏥" title="لا توجد زيارات بعد" subtitle="أضف زيارة جديدة لهذا المريض" />
          ) : (
            visits.map((v, i) => <VisitCard key={v.id} visit={v} index={i + 1} total={visits.length} />)
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function VitalCell({ label, value, valueColor }: any) {
  return (
    <View style={s.vitalCell}>
      <Text style={s.vitalLabel}>{label}</Text>
      <Text style={[s.vitalValue, valueColor && { color: valueColor }]}>{value}</Text>
    </View>
  );
}

function InfoRow({ label, value }: any) {
  return (
    <View style={s.infoRow}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={s.infoValue}>{value}</Text>
    </View>
  );
}

function FinBox({ label, value, color }: any) {
  return (
    <View style={s.finBox}>
      <Text style={[s.finValue, { color }]}>{value}</Text>
      <Text style={s.finLabel}>{label}</Text>
      <Text style={s.finCurr}>ل.س</Text>
    </View>
  );
}

function VisitCard({ visit: v, index, total }: any) {
  const [expanded, setExpanded] = useState(index === 1);
  return (
    <View style={s.visitCard}>
      <TouchableOpacity style={s.visitHeader} onPress={() => setExpanded(!expanded)} activeOpacity={0.8}>
        <Text style={s.visitDate}>{v.visit_date?.slice(0, 10) || '—'}</Text>
        {v.doctor_name ? <Text style={s.visitDoctor}>د. {v.doctor_name}</Text> : null}
        <Text style={s.visitNum}>{index} / {total}  {expanded ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {expanded && (
        <View style={s.visitBody}>
          {v.symptoms ? <VisitField label="الأعراض" value={v.symptoms} /> : null}
          {v.vital_signs ? <VisitField label="العلامات الحيوية" value={v.vital_signs} /> : null}
          {v.diagnosis ? <VisitField label="التشخيص" value={v.diagnosis} highlight="yellow" /> : null}
          {v.treatment ? <VisitField label="خطة العلاج" value={v.treatment} /> : null}
          {v.prescriptions ? <VisitField label="الوصفة الطبية" value={v.prescriptions} highlight="green" /> : null}
          {v.lab_tests ? <VisitField label="الفحوصات" value={v.lab_tests} /> : null}
          {v.notes ? <VisitField label="ملاحظات" value={v.notes} /> : null}
          {v.next_visit_date ? (
            <View style={s.nextVisit}>
              <Text style={s.nextVisitLabel}>📅 الموعد القادم</Text>
              <Text style={s.nextVisitValue}>{v.next_visit_date}</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

function VisitField({ label, value, highlight }: any) {
  const bg = highlight === 'yellow' ? '#fffbeb' : highlight === 'green' ? '#f0fdf4' : '#f8fafc';
  const border = highlight === 'yellow' ? '#fbbf24' : highlight === 'green' ? '#34d399' : Colors.border;
  return (
    <View style={[s.vField, { backgroundColor: bg, borderRightColor: border }]}>
      <Text style={s.vFieldLabel}>{label}</Text>
      <Text style={s.vFieldValue}>{value}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12, paddingVertical: 12,
  },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '800', flex: 1, textAlign: 'center' },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 36, height: 36, borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  identityCard: {
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row-reverse',
    padding: 16, gap: 14,
    borderBottomLeftRadius: 20, borderBottomRightRadius: 20,
    marginBottom: 14,
  },
  avatarBox: {
    width: 60, height: 60, borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,.15)',
    alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  identityName: { color: '#fff', fontSize: 18, fontWeight: '900', marginBottom: 8, textAlign: 'right' },
  vitalsRow: {
    flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 6,
  },
  vitalCell: {
    backgroundColor: 'rgba(255,255,255,.12)',
    borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5, alignItems: 'center',
  },
  vitalLabel: { color: 'rgba(255,255,255,.6)', fontSize: 10, fontWeight: '600' },
  vitalValue: { color: '#fff', fontSize: 13, fontWeight: '800', marginTop: 1 },

  allergyAlert: {
    backgroundColor: '#fff5f5', borderWidth: 1.5, borderColor: '#fca5a5',
    borderRightWidth: 4, borderRightColor: Colors.danger,
    borderRadius: Radius.md, padding: 12,
    flexDirection: 'row-reverse', gap: 10, marginHorizontal: 14, marginBottom: 12,
  },
  allergyIcon: { fontSize: 18, flexShrink: 0, marginTop: 1 },
  allergyTitle: { fontSize: 11, fontWeight: '800', color: '#dc2626', letterSpacing: 0.5, marginBottom: 2, textAlign: 'right' },
  allergyText: { fontSize: 13, fontWeight: '600', color: '#7f1d1d', textAlign: 'right' },

  sectionCard: {
    backgroundColor: '#fff', borderRadius: Radius.lg,
    padding: 14, borderWidth: 1, borderColor: Colors.border, ...Shadow.sm,
  },

  finGrid: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  finBox: {
    flex: 1, minWidth: '45%',
    backgroundColor: Colors.subtle, borderRadius: Radius.md,
    padding: 12, alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  finValue: { fontSize: 18, fontWeight: '900' },
  finLabel: { fontSize: 10, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },
  finCurr: { fontSize: 10, color: Colors.textLight },

  actionRow: { paddingHorizontal: 14, marginBottom: 14 },
  btnPrimary: {
    backgroundColor: Colors.accent, borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center',
    shadowColor: Colors.accent, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  btnPrimText: { color: '#fff', fontSize: 15, fontWeight: '800' },

  visitCard: {
    borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.lg, marginBottom: 12,
    backgroundColor: '#fff', overflow: 'hidden', ...Shadow.sm,
  },
  visitHeader: {
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row-reverse', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 11, gap: 8,
  },
  visitDate: { color: '#fff', fontSize: 14, fontWeight: '800', flex: 1, textAlign: 'right' },
  visitDoctor: { color: 'rgba(255,255,255,.7)', fontSize: 12 },
  visitNum: { color: 'rgba(255,255,255,.4)', fontSize: 11 },
  visitBody: { padding: 12, gap: 8 },
  vField: {
    borderRightWidth: 3, borderRadius: Radius.sm,
    padding: 10, borderWidth: 1, borderColor: Colors.border,
    marginBottom: 4,
  },
  vFieldLabel: { fontSize: 10, fontWeight: '800', color: Colors.textMuted, letterSpacing: 0.5, marginBottom: 3, textAlign: 'right' },
  vFieldValue: { fontSize: 13, fontWeight: '500', color: Colors.text, textAlign: 'right', lineHeight: 20 },
  nextVisit: {
    backgroundColor: '#eff6ff', borderRadius: Radius.sm,
    borderRightWidth: 3, borderRightColor: '#3b82f6',
    borderWidth: 1, borderColor: '#bfdbfe',
    padding: 10, flexDirection: 'row-reverse', alignItems: 'center', gap: 8,
  },
  nextVisitLabel: { fontSize: 11, fontWeight: '800', color: '#1d4ed8' },
  nextVisitValue: { fontSize: 14, fontWeight: '800', color: '#1e40af' },

  infoRow: { marginBottom: 10 },
  infoLabel: { fontSize: 11, fontWeight: '700', color: Colors.textMuted, marginBottom: 3, textAlign: 'right', letterSpacing: 0.4 },
  infoValue: { fontSize: 13, color: Colors.text, textAlign: 'right', lineHeight: 19 },
});
