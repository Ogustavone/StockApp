import { AddProductFab } from '@/components/AddProductFab';
import { ProductCard } from "@/components/ProductCard";
import { ConfirmSaleModal } from '@/components/modals/ConfirmSaleModal';
import { ProductCardModal } from '@/components/modals/ProductCardModal';
import { SalesHistoryModal } from '@/components/modals/SalesHistoryModal';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from 'expo-router';
import { useLayoutEffect, useMemo, useState } from 'react';
import { FlatList, Platform, StyleSheet, TextInput, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { COLORS, RESPONSIVE_GRID, SUGGESTED_PRICE_MULTIPLIER, UI } from "../constants/appConstants";
import { Product, useProducts } from '../context/ProductContext';

export default function Index() {
  const { width } = useWindowDimensions();
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [showHidden, setShowHidden] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [productModalVisible, setProductModalVisible] = useState(false);
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [confirmSaleModalVisible, setConfirmSaleModalVisible] = useState(false);
  const [salePriceInput, setSalePriceInput] = useState('');
  const { products, updateProduct, deleteProduct, registerSale, toggleProductVisibility } = useProducts();

  const selectedProduct = useMemo(
    () => products.find(product => product.id === selectedProductId) || null,
    [products, selectedProductId]
  );

  const openProductModal = (product: Product) => {
    setSelectedProductId(product.id);
    setSalePriceInput((product.buyPrice * SUGGESTED_PRICE_MULTIPLIER).toFixed(2));
    setProductModalVisible(true);
  };

  const closeProductModal = () => {
    setProductModalVisible(false);
    setSelectedProductId(null);
    setHistoryModalVisible(false);
    setConfirmSaleModalVisible(false);
  };

  const openHistoryModal = () => {
    setHistoryModalVisible(true);
  };

  const closeHistoryModal = () => {
    setHistoryModalVisible(false);
  };

  const openConfirmSaleModal = () => {
    setConfirmSaleModalVisible(true);
  };

  const closeConfirmSaleModal = () => {
    setConfirmSaleModalVisible(false);
  };

  const handleConfirmSale = () => {
    if (!selectedProduct) return;

    const price = parseFloat(salePriceInput.replace(',', '.'));
    if (isNaN(price) || price <= 0) return;

    registerSale(selectedProduct.id, price);
    setConfirmSaleModalVisible(false);
  };

  const handleDeleteProduct = () => {
    if (!selectedProduct) return;

    deleteProduct(selectedProduct.id);
    closeProductModal();
  };

  const handleEditProduct = (updates: Partial<Product>) => {
    if (!selectedProduct) return;

    updateProduct(selectedProduct.id, updates);
  };

  const suggestedPrice = selectedProduct ? selectedProduct.buyPrice * SUGGESTED_PRICE_MULTIPLIER : 0;

  // Cálculo dinâmico de colunas para Responsividade (Fedora/Web vs Mobile)
  const numColumns =
    width < RESPONSIVE_GRID.TABLET_BREAKPOINT
      ? RESPONSIVE_GRID.MOBILE_COLUMNS
      : width < RESPONSIVE_GRID.DESKTOP_BREAKPOINT
        ? RESPONSIVE_GRID.TABLET_COLUMNS
        : RESPONSIVE_GRID.DESKTOP_COLUMNS;

  // Filtro de busca em tempo real
  const filteredProducts = products.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
    if (showHidden) {
      return matchesSearch && item.isHidden;
    } else {
      return matchesSearch && !item.isHidden;
    }
  });

  // Configuração do Header com a barra de busca
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerRightContainer}>
          <TouchableOpacity
            onPress={() => setShowHidden(!showHidden)}
            style={styles.visibilityButton}
          >
            <MaterialIcons
              name={showHidden ? 'visibility-off' : 'visibility'}
              size={20}
              color={showHidden ? COLORS.ORANGE : COLORS.TEXT_MUTED}
            />
          </TouchableOpacity>
          <View style={styles.searchContainer}>
            <View style={styles.searchFieldWrapper}>
              <MaterialIcons name="search" size={18} color={COLORS.TEXT_MUTED} />
              <TextInput
                style={styles.searchInput}
                placeholder="Buscar..."
                placeholderTextColor={COLORS.TEXT_MUTED}
                value={search}
                onChangeText={setSearch}
                clearButtonMode="while-editing"
              />
            </View>
          </View>
        </View>
      ),
    });
  }, [navigation, search, showHidden]);

  return (
    <View style={styles.main}>
      <FlatList
        data={filteredProducts}
        extraData={products}
        key={numColumns}
        numColumns={numColumns}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={[styles.cardContainer, { width: `${100 / numColumns}%` }]}>
            <ProductCard product={item} onPress={() => openProductModal(item)} />
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="inventory" size={50} color={COLORS.TERTIARY} />
          </View>
        )}
      />

      {selectedProduct && (
        <ProductCardModal
          visible={productModalVisible}
          product={selectedProduct}
          suggestedPrice={suggestedPrice}
          onClose={closeProductModal}
          onDelete={handleDeleteProduct}
          onEdit={handleEditProduct}
          onOpenHistory={openHistoryModal}
          onOpenSaleModal={openConfirmSaleModal}
          onToggleVisibility={() => toggleProductVisibility(selectedProduct.id)}
        />
      )}

      {selectedProduct && (
        <SalesHistoryModal
          visible={historyModalVisible}
          salesHistory={selectedProduct.salesHistory || []}
          onClose={closeHistoryModal}
        />
      )}

      {selectedProduct && (
        <ConfirmSaleModal
          visible={confirmSaleModalVisible}
          salePriceInput={salePriceInput}
          onPriceChange={setSalePriceInput}
          onConfirm={handleConfirmSale}
          onCancel={closeConfirmSaleModal}
        />
      )}

      <AddProductFab />
    </View>
  );
}

const styles = StyleSheet.create({
  main: {
    flex: 1,
    backgroundColor: COLORS.PRIMARY,
  },
  listContent: {
    padding: 8,
    paddingBottom: 100,
  },
  cardContainer: {
    padding: 8,
  },
  headerRightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 15,
    gap: 8,
  },
  visibilityButton: {
    padding: 8,
  },
  searchContainer: {
    marginRight: 0,
  },
  searchFieldWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SECONDARY,
    borderRadius: UI.BORDER_RADIUS,
    borderWidth: 1,
    borderColor: COLORS.TERTIARY,
    width: 200,
    paddingHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.TEXT,
    paddingVertical: 6,
    marginLeft: 6,
    fontSize: 14,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : {}),
  } as any,
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    opacity: 0.5,
  },
});