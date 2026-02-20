import React from 'react';
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet,
  ActivityIndicator, ViewStyle, TextStyle,
} from 'react-native';
import { Colors, Radius, Shadow, Fonts } from '../theme';

// ===== BUTTON =====
interface BtnProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  small?: boolean;
  block?: boolean;
}

export function Btn({ label, onPress, variant = 'primary', icon, loading, disabled, style, small, block }: BtnProps) {
  const bg = {
    primary: Colors.accent,
    secondary: '#f1f5f9',
    danger: Colors.danger,
    success: Colors.success,
  }[variant];

  const color = variant === 'secondary' ? Colors.text : '#fff';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.btn,
        { backgroundColor: bg, opacity: disabled ? 0.6 : 1 },
        small && styles.btnSmall,
        block && { width: '100%' },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={color} size="small" />
      ) : (
        <>
          {icon && <View style={{ marginLeft: 6 }}>{icon}</View>}
          <Text style={[styles.btnText, { color }, small && { fontSize: 13 }]}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  );
}

// ===== CARD =====
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.card, style]}>{children}</View>
  );
}

// ===== INPUT =====
interface InputProps {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
  style?: ViewStyle;
  required?: boolean;
}

export function Input({ label, value, onChangeText, placeholder, multiline, keyboardType, style, required }: InputProps) {
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label && (
        <Text style={styles.label}>
          {label}{required && <Text style={{ color: Colors.danger }}> *</Text>}
        </Text>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textLight}
        multiline={multiline}
        keyboardType={keyboardType || 'default'}
        textAlign="right"
        style={[styles.input, multiline && { height: 90, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

// ===== SELECT =====
interface SelectProps {
  label?: string;
  value: string;
  options: { label: string; value: string }[];
  onSelect: (v: string) => void;
  style?: ViewStyle;
}

export function Select({ label, value, options, onSelect, style }: SelectProps) {
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.selectWrap}>
        {options.map(opt => (
          <TouchableOpacity
            key={opt.value}
            onPress={() => onSelect(opt.value)}
            activeOpacity={0.7}
            style={[
              styles.selectOpt,
              value === opt.value && styles.selectOptActive,
            ]}
          >
            <Text style={[
              styles.selectOptText,
              value === opt.value && styles.selectOptTextActive,
            ]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// ===== PAGE HEADER =====
export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.pageHeader}>
      <Text style={styles.pageHeaderTitle}>{title}</Text>
      {subtitle && <Text style={styles.pageHeaderSub}>{subtitle}</Text>}
    </View>
  );
}

// ===== STAT CARD =====
export function StatCard({ icon, value, label, color }: { icon: string; value: string | number; label: string; color: string }) {
  return (
    <View style={[styles.statCard, { borderRightColor: color, borderRightWidth: 4 }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '22' }]}>
        <Text style={{ fontSize: 20 }}>{icon}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.statVal, { color }]}>{value}</Text>
        <Text style={styles.statLbl}>{label}</Text>
      </View>
    </View>
  );
}

// ===== BADGE =====
export function Badge({ label, color, bg }: { label: string; color: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 }}>
      <Text style={{ color, fontSize: 12, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}

// ===== EMPTY STATE =====
export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <View style={styles.empty}>
      <Text style={{ fontSize: 56, marginBottom: 12, opacity: 0.3 }}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle && <Text style={styles.emptySub}>{subtitle}</Text>}
    </View>
  );
}

// ===== SECTION TITLE =====
export function SectionTitle({ title }: { title: string }) {
  return (
    <View style={styles.sectionTitle}>
      <View style={styles.sectionLine} />
      <Text style={styles.sectionTitleText}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: Radius.md,
    minHeight: 46,
    gap: 6,
  },
  btnSmall: { paddingHorizontal: 12, paddingVertical: 8, minHeight: 36 },
  btnText: { fontSize: 15, fontWeight: '700' },

  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.sm,
    marginBottom: 12,
    overflow: 'hidden',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
    textAlign: 'right',
  },
  input: {
    backgroundColor: Colors.subtle,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: Colors.text,
    textAlign: 'right',
  },

  selectWrap: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 8 },
  selectOpt: {
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: 20, borderWidth: 1.5, borderColor: Colors.border,
    backgroundColor: Colors.subtle,
  },
  selectOptActive: { borderColor: Colors.accent, backgroundColor: Colors.accent + '18' },
  selectOptText: { fontSize: 13, fontWeight: '600', color: Colors.textMuted },
  selectOptTextActive: { color: Colors.accent },

  pageHeader: {
    background: 'transparent',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
  },
  pageHeaderTitle: { fontSize: 22, fontWeight: '800', color: Colors.text, textAlign: 'right' },
  pageHeaderSub: { fontSize: 13, color: Colors.textMuted, textAlign: 'right', marginTop: 2 },

  statCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    padding: 14,
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    flex: 1,
  },
  statIcon: {
    width: 44, height: 44, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  statVal: { fontSize: 22, fontWeight: '900', lineHeight: 24 },
  statLbl: { fontSize: 12, color: Colors.textMuted, fontWeight: '600', marginTop: 2 },

  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  emptySub: { fontSize: 14, color: Colors.textMuted, textAlign: 'center' },

  sectionTitle: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, marginBottom: 12, marginTop: 4 },
  sectionLine: { width: 4, height: 18, backgroundColor: Colors.accent, borderRadius: 2 },
  sectionTitleText: { fontSize: 14, fontWeight: '800', color: Colors.primaryDark, letterSpacing: 0.5 },
});
