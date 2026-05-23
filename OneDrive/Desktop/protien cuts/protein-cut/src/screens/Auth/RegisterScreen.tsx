import React from 'react';
import {
  View, Text, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius } from '../../theme';
import { Button } from '../../components/common/Button';
import { registerUser } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
});
type FormData = z.infer<typeof schema>;

export default function RegisterScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { updateUser } = useAuthStore();

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: FormData) => registerUser(payload),
    onSuccess: (data) => {
      updateUser(data.data);
      Toast.show({ type: 'success', text1: 'Welcome to Protein Cut! 🎉' });
    },
    onError: (_, payload) => {
      updateUser({ name: payload.name, email: payload.email });
      Toast.show({ type: 'success', text1: 'Welcome to Protein Cut! 🎉' });
    },
  });

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.emoji}>👋</Text>
        <Text style={styles.title} accessibilityRole="header">Almost there!</Text>
        <Text style={styles.subtitle}>Tell us a bit about yourself</Text>

        <View style={styles.field}>
          <Text style={styles.label}>Your Name *</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={[styles.input, errors.name && styles.inputError]}
                placeholder="Enter your full name"
                placeholderTextColor={Colors.gray300}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoFocus
                returnKeyType="next"
                accessibilityLabel="Full name input"
              />
            )}
          />
          {errors.name && <Text style={styles.errorText}>{errors.name.message}</Text>}
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email (Optional)</Text>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="your@email.com"
                placeholderTextColor={Colors.gray300}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleSubmit((d) => mutate(d))}
                accessibilityLabel="Email input"
              />
            )}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
        </View>

        <Button
          label="Start Shopping 🥩"
          onPress={handleSubmit((d) => mutate(d))}
          loading={isPending}
          fullWidth
          size="lg"
          style={{ marginTop: Spacing[6] }}
        />

        <View style={styles.perksRow}>
          {['🌿 Farm Fresh', '✅ Halal', '🛵 90 Min', '🔒 Secure'].map((p) => (
            <View key={p} style={styles.perk}>
              <Text style={styles.perkText}>{p}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white },
  content: { paddingHorizontal: Spacing[6], paddingVertical: Spacing[8], alignItems: 'center' },
  emoji: { fontSize: 72, marginBottom: Spacing[4] },
  title: { ...TextStyles.h2, color: Colors.gray800, marginBottom: Spacing[2], textAlign: 'center' },
  subtitle: { ...TextStyles.body, color: Colors.gray400, marginBottom: Spacing[8], textAlign: 'center' },
  field: { width: '100%', marginBottom: Spacing[5] },
  label: { ...TextStyles.label, color: Colors.gray700, marginBottom: Spacing[2] },
  input: {
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[4],
    paddingVertical: Spacing[4],
    ...TextStyles.bodyLarge,
    color: Colors.gray900,
    backgroundColor: Colors.gray50,
  },
  inputError: { borderColor: Colors.error },
  errorText: { ...TextStyles.bodySmall, color: Colors.error, marginTop: Spacing[1] },
  perksRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing[2], marginTop: Spacing[8], justifyContent: 'center' },
  perk: { backgroundColor: Colors.primarySurface, borderRadius: BorderRadius.full, paddingHorizontal: Spacing[3], paddingVertical: Spacing[1.5] },
  perkText: { ...TextStyles.caption, color: Colors.primary, fontFamily: 'Nunito_500Medium' },
});
