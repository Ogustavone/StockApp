import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, UI } from '../../constants/appConstants';
import { Product } from '../../context/ProductContext';

const webOutline = Platform.OS === 'web' ? { outlineStyle: 'none' } : {};

interface ProductCardModalProps {
  visible: boolean;
  product: Product;
  suggestedPrice: number;
  onClose: () => void;
  onDelete: () => void;
  onEdit: (updates: Partial<Product>) => void;
  onOpenHistory: () => void;
  onOpenSaleModal: () => void;
  onToggleVisibility: () => void;
}

export const ProductCardModal = ({
  visible,
  product,
  suggestedPrice,
  onClose,
  onDelete,
  onEdit,
  onOpenHistory,
  onOpenSaleModal,
  onToggleVisibility,
}: ProductCardModalProps) => {
  const { title, buyPrice, totalQuantity, barCode } = product;

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(title);
  const [editBuyPrice, setEditBuyPrice] = useState(buyPrice.toString());
  const [editQty, setEditQty] = useState(totalQuantity.toString());

  useEffect(() => {
    if (visible) {
      setEditTitle(title);
      setEditBuyPrice(buyPrice.toString());
      setEditQty(totalQuantity.toString());
    }
  }, [visible, title, buyPrice, totalQuantity]);

  const handleSaveEdit = () => {
    onEdit({
      title: editTitle.trim(),
      buyPrice: parseFloat(editBuyPrice.replace(',', '.')) || 0,
      totalQuantity: parseInt(editQty) || 0,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmar exclusão',
      `Você tem certeza que deseja deletar "${title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Deletar',
          style: 'destructive',
          onPress: () => {
            onDelete();
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              {isEditing ? (
                <TextInput
                  style={styles.inputTitleEdit}
                  value={editTitle}
                  onChangeText={setEditTitle}
                />
              ) : (
                <>
                  <Text style={styles.modalTitle}>{title}</Text>
                  <Text style={styles.barCodeText}>{barCode || 'Sem código'}</Text>
                </>
              )}
            </View>
            <TouchableOpacity
              onPress={onToggleVisibility}
              style={{ marginRight: 12 }}
            >
              <MaterialIcons
                name={product.isHidden ? 'visibility-off' : 'visibility'}
                size={24}
                color={COLORS.TEXT_MUTED}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setIsEditing(false);
                onClose();
              }}
            >
              <MaterialIcons name="close" size={28} color={COLORS.TEXT} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            <View style={styles.infoRow}>
              <Text style={styles.label}>Custo de Compra:</Text>
              {isEditing ? (
                <View style={styles.editableFieldContainer}>
                  <Text style={styles.orangeHighlight}>R$ </Text>
                  <TextInput
                    style={styles.valueInput}
                    value={editBuyPrice}
                    onChangeText={setEditBuyPrice}
                    keyboardType="numeric"
                  />
                </View>
              ) : (
                <Text style={styles.value}>R$ {buyPrice.toFixed(2)}</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Quantidade Total:</Text>
              {isEditing ? (
                <View style={styles.editableFieldContainer}>
                  <TextInput
                    style={styles.valueInput}
                    value={editQty}
                    onChangeText={setEditQty}
                    keyboardType="numeric"
                  />
                  <Text style={styles.orangeHighlight}> un</Text>
                </View>
              ) : (
                <Text style={styles.value}>{totalQuantity} un</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Unidades Vendidas:</Text>
              <TouchableOpacity style={styles.historyBtn} onPress={onOpenHistory}>
                <Text style={styles.value}>{product.soldUnits} un</Text>
                <MaterialIcons name="visibility" size={20} color={COLORS.ORANGE} />
              </TouchableOpacity>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.label}>Preço Sugerido (+60%):</Text>
              <Text style={[styles.value, { color: COLORS.SUCCESS }]}>
                R$ {suggestedPrice.toFixed(2)}
              </Text>
            </View>
          </ScrollView>

          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.iconActionButton} onPress={handleDelete}>
              <MaterialIcons name="delete-outline" size={24} color={COLORS.ERROR} />
            </TouchableOpacity>

            {isEditing ? (
              <TouchableOpacity
                style={[styles.sellButton, { backgroundColor: COLORS.SUCCESS }]}
                onPress={handleSaveEdit}
              >
                <Text style={styles.sellButtonText}>Salvar</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.iconActionButton}
                  onPress={() => setIsEditing(true)}
                >
                  <MaterialIcons name="edit" size={24} color={COLORS.ORANGE} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.sellButton,
                    totalQuantity <= 0 && styles.sellButtonDisabled,
                  ]}
                  onPress={onOpenSaleModal}
                  disabled={totalQuantity <= 0}
                >
                  <Text style={styles.sellButtonText}>Registrar Venda</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.BACKGROUND_MODAL,
    borderTopLeftRadius: UI.MODAL_CORNER_RADIUS,
    borderTopRightRadius: UI.MODAL_CORNER_RADIUS,
    padding: 24,
    minHeight: '50%',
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
  barCodeText: {
    color: '#666',
    fontSize: 12,
    marginTop: 4,
  },

  modalBody: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER_DARK,
  },
  label: {
    color: COLORS.TEXT_MUTED,
    fontSize: 14,
  },
  value: {
    color: COLORS.TEXT,
    fontSize: 16,
    fontWeight: 'bold',
  },
  editableFieldContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  historyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 10,
  },
  iconActionButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: COLORS.BORDER_DARK,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sellButton: {
    flex: 1,
    backgroundColor: COLORS.TEXT,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sellButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 16,
  },
  sellButtonDisabled: {
    opacity: 0.3,
  },

  // Inputs
  inputTitleEdit: {
    color: COLORS.ORANGE,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.ORANGE,
    fontSize: 20,
    paddingBottom: 4,
    ...(webOutline as any),
  },
  valueInput: {
    color: COLORS.ORANGE,
    fontSize: 16,
    minWidth: 40,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.ORANGE,
    ...(webOutline as any),
  },
  orangeHighlight: {
    color: COLORS.ORANGE,
  },
});
