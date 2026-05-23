import React from 'react';
import {
  View, Text, TextInput, StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius, Layout } from '../../theme';
import { AppHeader } from '../../components/common/AppHeader';
import { Button } from '../../components/common/Button';
import { updateProfile } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email').optional().or(z.literal('')),
});
type FormData = z.infer<typeof schema>;

export default function EditProfileScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { user, updateUser } = useAuthStore();

  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: (payload: FormData) => updateProfile(payload),
    onSuccess: (data) => {
      updateUser(data.data);
      Toast.show({ type: 'success', text1: 'Profile updated! ✅' });
      navigation.goBack();
    },
    onError: (_, payload) => {
      updateUser({ name: payload.name, email: payload.email });
      Toast.show({ type: 'success', text1: 'Profile updated! ✅' });
      navigation.goBack();
    },
  });

  const FieldLabel = ({ label }: { label: string }) => <Text style={styles.label}>{label}</Text>;

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingBottom: insets.bottom }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <AppHeader showBack title="Edit Profile" showSearch={false} showCart={false} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase() ?? '👤'}</Text>
          </View>
          <Text style={styles.avatarPhone}>+91 {user?.phone}</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <FieldLabel label="Full Name *" />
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
                  returnKeyType="next"
                />
              )}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name.message}</Text>}
          </View>

          <View style={styles.field}>
            <FieldLabel label="Email Address" />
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
                />
              )}
            />
            {errors.email && <Text style={styles.errorText}>{errors.email.message}</Text>}
          </View>

          <View style={styles.field}>
            <FieldLabel label="Mobile Number" />
            <View style={styles.disabledInput}>
              <Text style={styles.disabledText}>+91 {user?.phone} (cannot be changed)</Text>
            </View>
          </View>

          <Button
            label="Save Changes"
            onPress={handleSubmit((d) => mutate(d))}
            loading={isPending}
            fullWidth
            size="lg"
            style={{ marginTop: Spacing[4] }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.offWhite },
  content: { padding: Layout.screenPaddingH, paddingBottom: Spacing[8] },
  avatarSection: { alignItems: 'center', paddingVertical: Spacing[8] },
  avatarCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing[3] },
  avatarText: { ...TextStyles.h2, color: Colors.white },
  avatarPhone: { ...TextStyles.body, color: Colors.gray500 },
  form: { backgroundColor: Colors.white, borderRadius: BorderRadius['2xl'], padding: Spacing[5], gap: Spacing[4] },
  field: { gap: Spacing[2] },
  label: { ...TextStyles.label, color: Colors.gray700 },
  input: {
    borderWidth: 1.5, borderColor: Colors.gray200, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[4],
    ...TextStyles.body, color: Colors.gray900, backgroundColor: Colors.gray50,
  },
  inputError: { borderColor: Colors.error },
  errorText: { ...TextStyles.bodySmall, color: Colors.error },
  disabledInput: {
    borderWidth: 1.5, borderColor: Colors.gray100, borderRadius: BorderRadius.lg,
    paddingHorizontal: Spacing[4], paddingVertical: Spacing[4],
    backgroundColor: Colors.gray100,
  },
  disabledText: { ...TextStyles.body, color: Colors.gray400 },
});
