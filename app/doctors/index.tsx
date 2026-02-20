import React, { useCallback, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert,
  Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Shadow } from '../../src/theme';
import { getSettings, updateSettings, getDoctors, createDoctor, deleteDoctor } from '../../src/database/db';
import { Input, Btn, SectionTitle } from '../../src/components/UI';

export default function Doctors() {
  const [settings, setSettings] = useState<any>({
    clinic_name: '', header_text: '', footer_text: '',
    clinic_phone: '', clinic_address: '', clinic_email: '',
  });
  const [doctors, setDoctors] = useState<any[]>([]);
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [docForm, setDocForm] = useState({ name: '', specialization: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  useFocusEffect(useCallback(() => { load(); }, []));

  async function load() {
    const s = await getSettings();
    const d = await getDoctors();
    if (s) setSettings({
      clinic_name: s.clinic_name || '',
      header_text: s.header_text || '',
      footer_text: s.footer_text || '',
      clinic_phone: s.clinic_phone || '',
      clinic_address: s.clinic_address || '',
      clinic_email: s.clinic_email || '',
    });
    setDoctors(d);
  }

  async function saveSettings() {
    setSaving(true);
    await updateSettings(settings);
    setSaving(false);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  }

  async function addDoctor() {
    if (!docForm.name.trim()) { Alert.alert('خطأ', 'اسم الطبيب مطلوب'); return; }
    await createDoctor(docForm);
    setShowAddDoc(false);
    setDocForm({ name: '', specialization: '', phone: '' });
    await load();
  }

  function confirmDeleteDoc(id: number, name: string) {
    Alert.alert('حذف الطبيب', `حذف د. ${name}؟`, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: async () => { await deleteDoctor(id); load(); }},
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
      <View style={s.header}>
        <Text style={s.headerTitle}>⚙️ الإعدادات</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 14, paddingBottom: 80 }} showsVerticalScrollIndicator={false}>

        {/* Clinic Settings */}
        <SectionTitle title="🏥 إعدادات العيادة" />
        <View style={s.card}>
          <Input label="اسم العيادة" value={settings.clinic_name} onChangeText={v => setSettings((p:any) => ({...p, clinic_name: v}))} placeholder="عيادة د. ..." />
          <Input label="العنوان الفرعي" value={settings.header_text} onChangeText={v => setSettings((p:any) => ({...p, header_text: v}))} placeholder="تخصص العيادة" />
          <Input label="رقم الهاتف" value={settings.clinic_phone} onChangeText={v => setSettings((p:any) => ({...p, clinic_phone: v}))} placeholder="09xxxxxxxx" keyboardType="phone-pad" />
          <Input label="العنوان" value={settings.clinic_address} onChangeText={v => setSettings((p:any) => ({...p, clinic_address: v}))} placeholder="المدينة / الحي" />
          <Input label="البريد الإلكتروني" value={settings.clinic_email} onChangeText={v => setSettings((p:any) => ({...p, clinic_email: v}))} placeholder="clinic@email.com" keyboardType="email-address" />
          <Input label="نص التذييل" value={settings.footer_text} onChangeText={v => setSettings((p:any) => ({...p, footer_text: v}))} placeholder="نتمنى لكم دوام الصحة..." multiline />

          <Btn
            label={settingsSaved ? '✅ تم الحفظ!' : '💾 حفظ الإعدادات'}
            onPress={saveSettings}
            loading={saving}
            block
            style={{ marginTop: 4 }}
          />
        </View>

        {/* Doctors */}
        <View style={s.sectionRow}>
          <SectionTitle title="👨‍⚕️ الأطباء" />
          <TouchableOpacity style={s.addDocBtn} onPress={() => setShowAddDoc(true)}>
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: '300' }}>+</Text>
          </TouchableOpacity>
        </View>

        {doctors.length === 0 ? (
          <View style={[s.card, { alignItems: 'center', paddingVertical: 24 }]}>
            <Text style={{ fontSize: 36, marginBottom: 8 }}>👨‍⚕️</Text>
            <Text style={{ color: Colors.textMuted, fontWeight: '600' }}>لا يوجد أطباء مضافون</Text>
          </View>
        ) : (
          <View style={s.card}>
            {doctors.map((doc, i) => (
              <View key={doc.id} style={[s.docRow, i < doctors.length - 1 && s.docBorder]}>
                <View style={s.docAvatar}>
                  <Text style={{ fontSize: 18 }}>👨‍⚕️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.docName}>د. {doc.name}</Text>
                  {doc.specialization ? <Text style={s.docSpec}>{doc.specialization}</Text> : null}
                  {doc.phone ? <Text style={s.docPhone}>📱 {doc.phone}</Text> : null}
                </View>
                <TouchableOpacity onPress={() => confirmDeleteDoc(doc.id, doc.name)} style={s.delBtn}>
                  <Text style={{ color: Colors.danger, fontSize: 16 }}>🗑</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* App Info */}
        <View style={[s.card, { alignItems: 'center', paddingVertical: 20, marginTop: 8 }]}>
          <Text style={{ fontSize: 32, color: Colors.red, marginBottom: 6 }}>☪</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: Colors.primaryDark, marginBottom: 2 }}>
            نظام إدارة الملفات الطبية
          </Text>
          <Text style={{ fontSize: 12, color: Colors.textMuted }}>الإصدار 1.0.0</Text>
        </View>

      </ScrollView>

      {/* Add Doctor Modal */}
      <Modal visible={showAddDoc} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={{ flex: 1, backgroundColor: Colors.bg }} edges={['top']}>
          <View style={s.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddDoc(false)}>
              <Text style={{ color: '#fff', fontSize: 16 }}>✕</Text>
            </TouchableOpacity>
            <Text style={s.modalTitle}>إضافة طبيب</Text>
            <TouchableOpacity onPress={addDoctor}>
              <Text style={{ color: Colors.accent, fontWeight: '800', fontSize: 15 }}>حفظ</Text>
            </TouchableOpacity>
          </View>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
            <ScrollView contentContainerStyle={{ padding: 16 }}>
              <Input label="اسم الطبيب" value={docForm.name} onChangeText={v => setDocForm(p => ({...p, name: v}))} placeholder="د. محمد أحمد" required />
              <Input label="التخصص" value={docForm.specialization} onChangeText={v => setDocForm(p => ({...p, specialization: v}))} placeholder="طب عام، أسنان..." />
              <Input label="رقم الهاتف" value={docForm.phone} onChangeText={v => setDocForm(p => ({...p, phone: v}))} placeholder="09xxxxxxxx" keyboardType="phone-pad" />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  header: { backgroundColor: Colors.primaryDark, paddingHorizontal: 16, paddingVertical: 16 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: '800', textAlign: 'right' },
  card: {
    backgroundColor: Colors.card, borderRadius: Radius.lg,
    padding: 14, marginBottom: 14,
    borderWidth: 1, borderColor: Colors.border, ...Shadow.sm,
  },
  sectionRow: {
    flexDirection: 'row-reverse', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 10, marginTop: 4,
  },
  addDocBtn: {
    width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  docRow: {
    flexDirection: 'row-reverse', alignItems: 'center', gap: 12, paddingVertical: 10,
  },
  docBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  docAvatar: {
    width: 42, height: 42, borderRadius: 10, backgroundColor: Colors.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  docName: { fontSize: 15, fontWeight: '800', color: Colors.text, textAlign: 'right' },
  docSpec: { fontSize: 12, color: Colors.accent, fontWeight: '600', marginTop: 1, textAlign: 'right' },
  docPhone: { fontSize: 12, color: Colors.textMuted, marginTop: 1, textAlign: 'right' },
  delBtn: { padding: 6 },
  modalHeader: {
    backgroundColor: Colors.primaryDark, flexDirection: 'row-reverse',
    alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  modalTitle: { color: '#fff', fontSize: 17, fontWeight: '800' },
});
