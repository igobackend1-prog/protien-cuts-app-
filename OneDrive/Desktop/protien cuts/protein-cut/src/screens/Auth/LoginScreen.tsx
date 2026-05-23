import React from 'react';
import {
  View, Text, TextInput, StyleSheet,
  KeyboardAvoidingView, Platform, TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import Toast from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius } from '../../theme';
import { Button } from '../../components/common/Button';
import { requestOTP } from '../../api/auth';
import { RootStackParamList } from '../../navigation/types';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Auth'>;

const schema = z.object({
  phone: z.string().length(10, 'Enter a valid 10-digit number').regex(/^[6-9]\d{9}$/, 'Enter a valid Indian mobile number'),
});
type FormData = z.infer<typeof schema>;

export default function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const { control, handleSubmit, formState: { errors } } = useForm<FormData>({ resolver: zodResolver(schema) });

  const { mutate: sendOTP, isPending } = useMutation({
    mutationFn: (phone: string) => requestOTP(phone),
    onSuccess: (data, phone) => {
      navigation.navigate('OTPVerification', { phone, sessionId: data.data.sessionId });
    },
    onError: () => {
      // For demo, navigate anyway
      Toast.show({ type: 'info', text1: 'Demo Mode', text2: 'Using test OTP: 123456' });
      setTimeout(() => {
        navigation.navigate('OTPVerification', { phone: '9999999999', sessionId: 'demo-session' });
      }, 1500);
    },
  });

  const onSubmit = ({ phone }: FormData) => sendOTP(phone);

  return (
    <KeyboardAvoidingView
      style={[styles.root, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.logoArea}>
        <Text style={styles.logo}>🥩</Text>
        <Text style={styles.appName}>Protein Cut</Text>
        <Text style={styles.tagline}>Farm-fresh meat, delivered in 90 min</Text>
      </View>

      <View style={styles.formArea}>
        <Text style={styles.formTitle} accessibilityRole="header">Enter your mobile number</Text>
        <Text style={styles.formSubtitle}>We'll send a one-time password to verify</Text>

        <View style={[styles.phoneRow, errors.phone && styles.phoneRowError]}>
          <View style={styles.countryCode}>
            <Text style={styles.countryFlag}>🇮🇳</Text>
            <Text style={styles.countryCodeText}>+91</Text>
          </View>
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value, onBlur } }) => (
              <TextInput
                style={styles.phoneInput}
                placeholder="10-digit mobile number"
                placeholderTextColor={Colors.gray300}
                keyboardType="number-pad"
                maxLength={10}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSubmit(onSubmit)}
                accessibilityLabel="Mobile number input"
              />
            )}
          />
        </View>
        {errors.phone && (
          <Text style={styles.errorText} accessibilityRole="alert">{errors.phone.message}</Text>
        )}

        <Button
          label="Send OTP"
          onPress={handleSubmit(onSubmit)}
          loading={isPending}
          fullWidth
          size="lg"
          style={{ marginTop: Spacing[6] }}
        />

        <Text style={styles.terms}>
          By continuing, you agree to our{' '}
          <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
          <Text style={styles.termsLink}>Privacy Policy</Text>
        </Text>
      </View>

      <View style={styles.uspRow}>
        {['🌿 Farm Fresh', '✅ 100% Halal', '🛵 90 Min'].map((usp) => (
          <Text key={usp} style={styles.usp}>{usp}</Text>
        ))}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.white, paddingHorizontal: Spacing[6], justifyContent: 'center' },
  logoArea: { alignItems: 'center', marginBottom: Spacing[10] },
  logo: { fontSize: 72, marginBottom: Spacing[3] },
  appName: { ...TextStyles.displayMedium, color: Colors.primary },
  tagline: { ...TextStyles.body, color: Colors.gray400, marginTop: Spacing[1] },
  formArea: {},
  formTitle: { ...TextStyles.h2, color: Colors.gray800, marginBottom: Spacing[1] },
  formSubtitle: { ...TextStyles.body, color: Colors.gray400, marginBottom: Spacing[5] },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.gray200,
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
  phoneRowError: { borderColor: Colors.error },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing[3],
    paddingVertical: Spacing[4],
    backgroundColor: Colors.gray50,
    borderRightWidth: 1,
    borderRightColor: Colors.gray200,
    gap: Spacing[1],
  },
  countryFlag: { fontSize: 18 },
  countryCodeText: { ...TextStyles.labelLarge, color: Colors.gray700 },
  phoneInput: { flex: 1, ...TextStyles.labelLarge, color: Colors.gray900, paddingHorizontal: Spacing[4], paddingVertical: Spacing[4] },
  errorText: { ...TextStyles.bodySmall, color: Colors.error, marginTop: Spacing[1.5] },
  terms: { ...TextStyles.caption, color: Colors.gray400, textAlign: 'center', marginTop: Spacing[4], lineHeight: 18 },
  termsLink: { color: Colors.primary },
  uspRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: Spacing[10], paddingTop: Spacing[4], borderTopWidth: 1, borderTopColor: Colors.gray100 },
  usp: { ...TextStyles.caption, color: Colors.gray500 },
});
