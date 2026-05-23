import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { BaseToastProps } from 'react-native-toast-message';
import { Colors, TextStyles, Spacing, BorderRadius } from '../theme';

const ToastBase = ({
  text1,
  text2,
  bgColor,
  borderColor,
}: {
  text1?: string;
  text2?: string;
  bgColor: string;
  borderColor: string;
}) => (
  <View style={[styles.toast, { backgroundColor: bgColor, borderLeftColor: borderColor }]}>
    {text1 ? <Text style={styles.title}>{text1}</Text> : null}
    {text2 ? <Text style={styles.subtitle}>{text2}</Text> : null}
  </View>
);

export const toastConfig = {
  success: ({ text1, text2 }: BaseToastProps) => (
    <ToastBase text1={text1} text2={text2} bgColor={Colors.successLight} borderColor={Colors.success} />
  ),
  error: ({ text1, text2 }: BaseToastProps) => (
    <ToastBase text1={text1} text2={text2} bgColor={Colors.errorLight} borderColor={Colors.error} />
  ),
  info: ({ text1, text2 }: BaseToastProps) => (
    <ToastBase text1={text1} text2={text2} bgColor={Colors.infoLight} borderColor={Colors.info} />
  ),
};

const styles = StyleSheet.create({
  toast: {
    width: '90%',
    borderLeftWidth: 4,
    borderRadius: BorderRadius.lg,
    padding: Spacing[4],
    marginHorizontal: Spacing[5],
  },
  title: {
    ...TextStyles.label,
    color: Colors.gray800,
  },
  subtitle: {
    ...TextStyles.bodySmall,
    color: Colors.gray600,
    marginTop: 2,
  },
});
