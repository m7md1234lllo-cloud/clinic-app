import React, { useCallback, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity, Alert,
  TextInput, Modal, ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow } from '../../src/theme';
import { getAppointments, createAppointment, updateAppointmentStatus, deleteAppointment, getPatients, getDoctors } from '../../src/database/db';
import { EmptyState, Select, Input } from '../../src/components/UI';

const STATUS_COLORS: Record<string, string> = {
  'مجدول': Colors.info,
  'مكتمل': Colors.success,
  'ملغي': Colors.danger,
};

export default function AppointmentsScreen() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [form, setForm] = useState({
    patient_id: '', doctor_id: '', appointment_date: new Date().toISOString().slice(0,10),
    appointment_time: '', reason: '', notes: '',
  });
  const [saving, setSaving] = useState(false);

  useFocusEffect(useCallback(() => { load(); }, []));

  async function load() {
    const [a, p, d] = await Promise.all([getAppointments(), getPatients(), getDoctors()]);
    setAppointments(a);
    setPatients(p);
    setDoctors(d);
  }

  async function handleAdd() {
    if (!form.appointment_date) { Alert.alert('خطأ', 'التاريخ مطلوب'); return; }
    setSaving(true);
    await createAppointment(form);
    setShowAdd(false);
    setForm({ patient_id:'', doctor_id:'', appointment_date: new Date().toISOString().slice(0,10), appointment_time:'', reason:'', notes:'' });
    await load();
    setSaving(false);
  }

  function handleStatusChange(appt: any) {
    Alert.alert('تغيير الحالة', `موعد: ${appt.patient_name || 'غير محدد'}`, [
      { text: 'مكتمل ✅', onPress: async () => { await updateAppointmentStatus(appt.id, 'مكتمل'); load(); }},
      { text: 'ملغي ❌', onPress: async () => { await updateAppointmentStatus(appt.id, 'ملغي'); load(); }},
      { text: 'مجدول 📅', onPress: async () => { await updateAppointmentStatus(appt.id, 'مجدول'); load(); }},
      { text: 'حذف 🗑', style: 'destructive', onPress: async () => { await deleteAppointment(appt.id); load(); }},
      { text: 'إلغاء', style: 'cancel' },
    ]);
  }

  const patientOpts = patients.map(p => ({ label: p.name, value: String(p.id) }));
  const doctorOpts = doctors.map(d => ({ label: `د. ${d.name}`, value: String(d.id) }));

  const today = appointments.filter(a => a.appointment_date === new Date().toISOString().slice(0,10) && a.status === 'مجدول');
  const upcoming = appointments.filter(a => a.appointment_date > new Date().toISOString().slice(0,10) && a.status === 'مجدول');
  const past = appointments.filter(a => a.status !== 'مجدول' || a.appointment_date < new Date().toISOString().slice(0,10));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      <View style={s.header}>
        <Text style={s.headerTitle}>المواعيد</Text>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '300' }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={s.summary}>
        <SumCard label="اليوم" value={today.length} color="#6f42c1" />
        <SumCard label="قادمة" value={upcoming.length} color={Colors.info} />
        <SumCard label="مكتملة" value={appointments.filter(a => a.status === 'مكتمل').length} color={Colors.success} />
        <SumCard label="ملغاة" value={appointments.filter(a => a.status === 'ملغي').length} color={Colors.danger} />
      </View>

      <FlatList
        data={appointments}
        keyExtractor={i => String(i.id)}
        contentContainerStyle={{ padding: 14, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<EmptyState icon="📅" title="لا توجد مواعيد" subtitle="أضف موعداً جديداً" />}
        renderItem={({ item }) => {
          const color = STATUS_COLORS[item.status] || Colors.textMuted;
          return (
            <TouchableOpacity style={[s.apptCard, { borderRightColor: color }]} onPress={() => handleStatusChange(item)} activeOpacity={0.8}>
              <View style={s.apptTop}>
                <View style={{ flex: 1 }}>
                  <Text style={s.apptName}>{item.patient_name || 'مريض غير محدد'}</Text>
                  {item.doctor_name ? <Text style={s.apptDoctor}>د. {item.doctor_name}</Text> : null}
                  {item.reason ? <Text style={s.apptReason}>{item.reason}</Text> : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.apptDate}>{item.appointment_date}</Text>
                  {item.appointment_time ? <Text style={s.apptTime}>🕐 {item.appointment_time}</Text> : null}
                  <View style={[s.statusBadge, { backgroundColor: color + '22', borderColor: color }]}>
                    <Text style={{ color, fontSize: 11, fontWeight: '700' }}>{item.status}</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />

      {/* Add Modal */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => setShowAdd(false)}>
              <Text style={{ color: '#fff', fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
            <Text style={s.modalTitle}>موعد جديد</Text>
            <TouchableOpacity onPress={handleAdd} disabled={saving}>
              <Text style={{ color: Colors.accent, fontWeight: '800', fontSize: 15 }}>حفظ</Text>
            </TouchableOpacity>
          </View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
              <Select label="المريض" value={form.patient_id} options={patientOpts} onSelect={v => setForm(p => ({...p, patient_id: v}))} />
              {doctorOpts.length > 0 && (
                <Select label="الطبيب" value={form.doctor_id} options={doctorOpts} onSelect={v => setForm(p => ({...p, doctor_id: v}))} />
              )}
              <Input label="التاريخ" value={form.appointment_date} onChangeText={v => setForm(p => ({...p, appointment_date: v}))} placeholder="YYYY-MM-DD" />
              <Input label="الوقت" value={form.appointment_time} onChangeText={v => setForm(p => ({...p, appointment_time: v}))} placeholder="10:30 ص" />
              <Input label="السبب" value={form.reason} onChangeText={v => setForm(p => ({...p, reason: v}))} placeholder="سبب الزيارة" />
              <Input label="ملاحظات" value={form.notes} onChangeText={v => setForm(p => ({...p, notes: v}))} placeholder="أي ملاحظة" multiline />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function SumCard({ label, value, color }: any) {
  return (
    <View style={[s.sumCard, { borderTopColor: color }]}>
      <Text style={[s.sumVal, { color }]}>{value}</Text>
      <Text style={s.sumLbl}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  header: {
    backgroundColor: Colors.primaryDark, flexDirection: 'row-reverse',
    alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  addBtn: {
    width: 38, height: 38, borderRadius: 10, backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  summary: {
    flexDirection: 'row-reverse', backgroundColor: Colors.card,
    paddingVertical: 10, paddingHorizontal: 8,
    borderBottomWidth: 1, borderBottomColor: Colors.border, gap: 6,
  },
  sumCard: {
    flex: 1, alignItems: 'center', borderTopWidth: 3,
    backgroundColor: Colors.subtle, borderRadius: Radius.sm,
    paddingVertical: 8,
  },
  sumVal: { fontSize: 20, fontWeight: '900' },
  sumLbl: { fontSize: 10, color: Colors.textMuted, fontWeight: '600', marginTop: 1 },
  apptCard: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    borderRightWidth: 4, borderWidth: 1, borderColor: Colors.border,
    marginBottom: 10, padding: 14, ...Shadow.sm,
  },
  apptTop: { flexDirection: 'row-reverse', gap: 10 },
  apptName: { fontSize: 15, fontWeight: '800', color: Colors.text, textAlign: 'right' },
  apptDoctor: { fontSize: 12, color: Colors.textMuted, marginTop: 2, textAlign: 'right' },
  apptReason: { fontSize: 12, color: Colors.textMuted, marginTop: 3, textAlign: 'right' },
  apptDate: { fontSize: 13, fontWeight: '800', color: Colors.primaryDark },
  apptTime: { fontSize: 12, color: Colors.textMuted, marginTop: 2 },
  statusBadge: {
    borderWidth: 1, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 3, marginTop: 4,
  },
  modalHeader: {
    backgroundColor: Colors.primaryDark, flexDirection: 'row-reverse',
    alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  modalTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
