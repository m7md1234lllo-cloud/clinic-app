import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius } from '../../src/theme';
import { Input, Select, Btn } from '../../src/components/UI';
import { createPatient, getPatient, updatePatient } from '../../src/database/db';

const GENDERS = [
  { label: 'ذكر', value: 'ذكر' },
  { label: 'أنثى', value: 'أنثى' },
];

const BLOOD_TYPES = [
  { label: 'A+', value: 'A+' }, { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' }, { label: 'B-', value: 'B-' },
  { label: 'AB+', value: 'AB+' }, { label: 'AB-', value: 'AB-' },
  { label: 'O+', value: 'O+' }, { label: 'O-', value: 'O-' },
];

export default function NewPatient() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;

  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', age: '', gender: '', phone: '',
    national_id: '', address: '', blood_type: '',
    allergies: '', chronic_diseases: '', current_medications: '', notes: '',
  });

  useEffect(() => {
    if (isEdit) loadPatient();
  }, [id]);

  async function loadPatient() {
    const p = await getPatient(Number(id));
    if (p) setForm({
      name: p.name || '', age: String(p.age || ''), gender: p.gender || '',
      phone: p.phone || '', national_id: p.national_id || '', address: p.address || '',
      blood_type: p.blood_type || '', allergies: p.allergies || '',
      chronic_diseases: p.chronic_diseases || '', current_medications: p.current_medications || '',
      notes: p.notes || '',
    });
  }

  function set(key: string, val: string) {
    setForm(prev => ({ ...prev, [key]: val }));
  }

  async function handleSave() {
    if (!form.name.trim()) {
      Alert.alert('خطأ', 'اسم المريض مطلوب');
      return;
    }
    setLoading(true);
    try {
      if (isEdit) {
        await updatePatient(Number(id), form);
        router.back();
      } else {
        const newId = await createPatient(form);
        router.replace(`/patients/${newId}`);
      }
    } catch (e) {
      Alert.alert('خطأ', 'حدث خطأ أثناء الحفظ');
    }
    setLoading(false);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()} style={s.backBtn}>
          <Text style={{ color: '#fff', fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={s.headerTitle}>{isEdit ? 'تعديل المريض' : 'مريض جديد'}</Text>
        <View style={{ width: 38 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

          {/* Basic Info */}
          <SectionCard title="👤 المعلومات الأساسية">
            <Input label="الاسم الكامل" value={form.name} onChangeText={v => set('name', v)} placeholder="أدخل اسم المريض" required />
            <View style={s.row2}>
              <View style={{ flex: 1 }}>
                <Input label="العمر" value={form.age} onChangeText={v => set('age', v)} placeholder="السنوات" keyboardType="numeric" />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="رقم الهاتف" value={form.phone} onChangeText={v => set('phone', v)} placeholder="09xxxxxxxx" keyboardType="phone-pad" />
              </View>
            </View>
            <Select label="الجنس" value={form.gender} options={GENDERS} onSelect={v => set('gender', v)} />
            <Input label="رقم الهوية / الإقامة" value={form.national_id} onChangeText={v => set('national_id', v)} placeholder="اختياري" />
            <Input label="العنوان" value={form.address} onChangeText={v => set('address', v)} placeholder="المدينة / الحي" />
          </SectionCard>

          {/* Medical Info */}
          <SectionCard title="🩺 المعلومات الطبية">
            <Select label="فصيلة الدم" value={form.blood_type} options={BLOOD_TYPES} onSelect={v => set('blood_type', v)} />
            <Input label="⚠️ الحساسية" value={form.allergies} onChangeText={v => set('allergies', v)} placeholder="أدوية أو مواد تسبب حساسية" multiline />
            <Input label="الأمراض المزمنة" value={form.chronic_diseases} onChangeText={v => set('chronic_diseases', v)} placeholder="السكري، ضغط الدم..." multiline />
            <Input label="الأدوية الحالية" value={form.current_medications} onChangeText={v => set('current_medications', v)} placeholder="أسماء الأدوية والجرعات" multiline />
            <Input label="ملاحظات إضافية" value={form.notes} onChangeText={v => set('notes', v)} placeholder="أي معلومات أخرى مهمة" multiline />
          </SectionCard>

          {/* Save button */}
          <Btn
            label={isEdit ? '💾 حفظ التعديلات' : '✅ إضافة المريض'}
            onPress={handleSave}
            loading={loading}
            block
            style={{ marginHorizontal: 16, marginBottom: 24 }}
          />

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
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
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
  backBtn: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  scroll: { padding: 16, paddingBottom: 40 },
  row2: { flexDirection: 'row-reverse', gap: 12 },
  section: {
    backgroundColor: '#fff', borderRadius: Radius.lg,
    padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 14, fontWeight: '800', color: Colors.primaryDark,
    marginBottom: 14, textAlign: 'right',
    borderRightWidth: 3, borderRightColor: Colors.accent,
    paddingRight: 10,
  },
});
