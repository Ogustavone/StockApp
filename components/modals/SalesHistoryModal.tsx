import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constants/appConstants';
import { SaleRecord } from '../../context/ProductContext';

interface SalesHistoryModalProps {
  visible: boolean;
  salesHistory: SaleRecord[];
  onClose: () => void;
}

export const SalesHistoryModal = ({
  visible,
  salesHistory,
  onClose,
}: SalesHistoryModalProps) => {
  return (
    <Modal visible={visible} animationType="fade" transparent>
      <View style={styles.fullModalOverlay}>
        <View style={styles.historyContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Histórico de Vendas</Text>
            <TouchableOpacity onPress={onClose}>
              <MaterialIcons name="close" size={28} color={COLORS.TEXT} />
            </TouchableOpacity>
          </View>
          <ScrollView>
            {salesHistory?.length > 0 ? (
              salesHistory.map((sale, index) => (
                <View key={index} style={styles.historyItem}>
                  <Text style={styles.historyDate}>
                    {new Date(sale.date).toLocaleDateString('pt-BR')}
                  </Text>
                  <Text style={styles.historyPrice}>
                    R$ {sale.salePrice.toFixed(2)}
                  </Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>Nenhuma venda registrada ainda.</Text>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fullModalOverlay: {
    flex: 1,
    backgroundColor: COLORS.BACKGROUND_MODAL,
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
    paddingHorizontal: 24,
  },
  historyContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    color: COLORS.TEXT,
    fontSize: 22,
    fontWeight: 'bold',
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_DARK,
  },
  historyDate: {
    color: COLORS.TEXT_MUTED,
    fontSize: 16,
  },
  historyPrice: {
    color: COLORS.SUCCESS,
    fontWeight: 'bold',
    fontSize: 16,
  },
  emptyText: {
    color: '#666',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
});
