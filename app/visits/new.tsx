import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius } from '../../src/theme';
import { Input, Select, Btn } from '../../src/components/UI';
import { createVisit, getDoctors, getPatient } from '../../src/database/db';

export default function NewVisit() {
  const router = useRouter();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();

  const [patient, setPatient] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    doctor_id: '',
    visit_date: new Date().toISOString().slice(0, 10),
    symptoms: '', vital_signs: '', diagnosis: '',
    treatment: '', prescriptions: '', lab_tests: '',
    notes: '', total_cost: '', paid_amount: '', next_visit_date: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const p = await getPatient(Number(patientId));
    const d = await getDoctors();
    setPatient(p);
    setDoctors(d);
  }

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }));
  }

  async function handleSave() {
    setLoading(true);
    try {
      await createVisit({ ...form, patient_id: Number(patientId) });
      router.back();
    } catch (e) {
      Alert.alert('خطأ', 'حدث خطأ أثناء الحفظ');
    }
    setLoading(false);
  }

  const doctorOptions = doctors.map(d => ({ label: `د. ${d.name}`, value: String(d.id) }));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={s.headerTitle}>زيارة جديدة</Text>
          {patient && <Text style={s.headerSub}>{patient.name}</Text>}
        </View>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

          {/* Allergy reminder */}
          {patient?.allergies && (
            <View style={s.allergyBanner}>
              <Text style={{ fontSize: 16 }}>⚠️</Text>
              <Text style={s.allergyText}>حساسية موثقة: {patient.allergies}</Text>
            </View>
          )}

          {/* Visit Info */}
          <SCard title="📅 بيانات الزيارة">
            <Input label="تاريخ الزيارة" value={form.visit_date} onChangeText={v => set('visit_date', v)} placeholder="YYYY-MM-DD" />
            {doctorOptions.length > 0 && (
              <Select label="الطبيب المعالج" value={form.doctor_id} options={doctorOptions} onSelect={v => set('doctor_id', v)} />
            )}
            <Input label="العلامات الحيوية" value={form.vital_signs} onChangeText={v => set('vital_signs', v)} placeholder="ضغط، حرارة، نبض..." multiline />
          </SCard>

          {/* Clinical */}
          <SCard title="🩺 الفحص السريري">
            <Input label="الأعراض" value={form.symptoms} onChangeText={v => set('symptoms', v)} placeholder="ما يشكو منه المريض" multiline />
            <Input label="التشخيص" value={form.diagnosis} onChangeText={v => set('diagnosis', v)} placeholder="التشخيص الطبي" multiline />
            <Input label="خطة العلاج" value={form.treatment} onChangeText={v => set('treatment', v)} placeholder="التدخل والإجراء الطبي" multiline />
          </SCard>

          {/* Prescription */}
          <SCard title="💊 الوصفة الطبية">
            <Input label="الأدوية الموصوفة" value={form.prescriptions} onChangeText={v => set('prescriptions', v)} placeholder="اسم الدواء — الجرعة — المدة" multiline />
            <Input label="الفحوصات المطلوبة" value={form.lab_tests} onChangeText={v => set('lab_tests', v)} placeholder="تحاليل أو أشعة" multiline />
            <Input label="ملاحظات" value={form.notes} onChangeText={v => set('notes', v)} placeholder="أي ملاحظة إضافية" multiline />
            <Input label="📅 الموعد القادم" value={form.next_visit_date} onChangeText={v => set('next_visit_date', v)} placeholder="YYYY-MM-DD" />
          </SCard>

          {/* Financial */}
          <SCard title="💰 المالية">
            <View style={s.row2}>
              <View style={{ flex: 1 }}>
                <Input label="إجمالي التكلفة (ل.س)" value={form.total_cost} onChangeText={v => set('total_cost', v)} placeholder="0" keyboardType="numeric" />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="المبلغ المدفوع (ل.س)" value={form.paid_amount} onChangeText={v => set('paid_amount', v)} placeholder="0" keyboardType="numeric" />
              </View>
            </View>

            {/* Financial preview */}
            {(form.total_cost || form.paid_amount) ? (
              <View style={s.finPreview}>
                {(() => {
                  const cost = parseFloat(form.total_cost) || 0;
                  const paid = parseFloat(form.paid_amount) || 0;
                  const diff = paid - cost;
                  const isDebt = diff < 0;
                  const isProfit = diff > 0;
                  return (
                    <View style={[s.finBadge, { backgroundColor: isDebt ? '#fef2f2' : isProfit ? '#f0fdf4' : '#f0f9ff' }]}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: isDebt ? Colors.danger : isProfit ? '#059669' : '#0284c7' }}>
                        {isDebt ? `⏳ دين متبقي: ${Math.abs(diff).toFixed(2)} ل.س` :
                         isProfit ? `📈 دفع زائد (ربح): +${diff.toFixed(2)} ل.س` :
                         '✅ مسدد بالكامل'}
                      </Text>
                    </View>
                  );
                })()}
              </View>
            ) : null}
          </SCard>

          <Btn
            label="💾 حفظ الزيارة"
            onPress={handleSave}
            loading={loading}
            block
            style={{ marginHorizontal: 16, marginBottom: 32 }}
          />

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: Colors.primaryDark,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 12,
  },
  headerTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
  headerSub: { color: 'rgba(255,255,255,.6)', fontSize: 12, marginTop: 1 },
  backBtn: {
    width: 36, height: 36, borderRadius: 9,
    backgroundColor: 'rgba(255,255,255,.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  scroll: { padding: 14, paddingBottom: 40 },
  allergyBanner: {
    backgroundColor: '#fff5f5', borderWidth: 1.5, borderColor: '#fca5a5',
    borderRadius: Radius.md, padding: 12,
    flexDirection: 'row-reverse', gap: 8, marginBottom: 12,
    alignItems: 'center',
  },
  allergyText: { fontSize: 13, fontWeight: '700', color: '#dc2626', flex: 1, textAlign: 'right' },
  section: {
    backgroundColor: '#fff', borderRadius: Radius.lg,
    padding: 14, marginBottom: 12,
    borderWidth: 1, borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 14, fontWeight: '800', color: Colors.primaryDark,
    marginBottom: 14, textAlign: 'right',
    borderRightWidth: 3, borderRightColor: Colors.accent, paddingRight: 10,
  },
  row2: { flexDirection: 'row-reverse', gap: 10 },
  finPreview: { marginTop: 4 },
  finBadge: {
    borderRadius: Radius.md, padding: 12, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.border,
  },
});
