import React from 'react';
import { Platform, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { COLORS, UI } from '../constants/appConstants';

interface Props extends TextInputProps {
  label: string;
}

export const FormInput = ({ label, ...rest }: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholderTextColor={COLORS.TEXT_MUTED}
        {...rest}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    width: '100%',
  },
  label: {
    color: COLORS.TEXT,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    backgroundColor: COLORS.SECONDARY,
    color: COLORS.TEXT,
    borderRadius: UI.BORDER_RADIUS,
    borderWidth: 1,
    borderColor: COLORS.TERTIARY,
    paddingHorizontal: 12,
    fontSize: 16,
    ...Platform.select({
      ios: { paddingVertical: 12 },
      android: { paddingVertical: 10 },
      web: { height: 44, outlineStyle: 'none' } as any,
    }),
  },
});