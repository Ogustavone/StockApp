import React from 'react';
import { Modal, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/appConstants';

const webOutline = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

interface ConfirmSaleModalProps {
  visible: boolean;
  salePriceInput: string;
  onPriceChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmSaleModal = ({
  visible,
  salePriceInput,
  onPriceChange,
  onConfirm,
  onCancel,
}: ConfirmSaleModalProps) => {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.confirmOverlay}>
        <View style={styles.confirmBox}>
          <Text style={styles.confirmTitle}>Confirmar Venda</Text>
          <Text style={styles.label}>Valor recebido:</Text>

          <View style={styles.saleInputContainer}>
            <Text style={styles.saleInputPrefix}>R$ </Text>
            <TextInput
              style={styles.saleInput}
              value={salePriceInput}
              onChangeText={onPriceChange}
              keyboardType="numeric"
              autoFocus
            />
          </View>

          <View style={styles.confirmActions}>
            <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmBtn} onPress={onConfirm}>
              <Text style={styles.confirmBtnText}>Confirmar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    padding: 24,
  },
  confirmBox: {
    backgroundColor: COLORS.BACKGROUND_CARD,
    borderRadius: 16,
    padding: 24,
  },
  confirmTitle: {
    color: COLORS.TEXT,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  label: {
    color: COLORS.TEXT_MUTED,
    fontSize: 14,
  },
  saleInputContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  saleInputPrefix: {
    color: COLORS.ORANGE,
    fontSize: 32,
    fontWeight: 'bold',
  },
  saleInput: {
    color: COLORS.ORANGE,
    fontSize: 32,
    fontWeight: 'bold',
    minWidth: 80,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.ORANGE,
    textAlign: 'center',
    ...(webOutline as any),
  },
  confirmActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  cancelBtn: {
    padding: 12,
  },
  cancelText: {
    color: COLORS.TEXT_MUTED,
    fontSize: 16,
  },
  confirmBtn: {
    backgroundColor: COLORS.ORANGE,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  confirmBtnText: {
    color: COLORS.TEXT,
    fontWeight: 'bold',
    fontSize: 16,
  },
});
