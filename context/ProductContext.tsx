import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface SaleRecord {
  date: number;
  salePrice: number;
}

export interface Product {
  id: string;
  title: string;
  buyPrice: number;
  totalQuantity: number;
  soldUnits: number;
  imageUri: string | null;
  barCode: string;
  salesHistory: SaleRecord[];
  isHidden?: boolean;
}

interface ProductContextData {
  products: Product[];
  error: string | null;
  addProduct: (product: Omit<Product, 'id' | 'soldUnits' | 'salesHistory'>) => void;
  deleteProduct: (id: string) => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  registerSale: (id: string, price: number) => Promise<void>;
  toggleProductVisibility: (id: string) => Promise<void>;
}

const ProductContext = createContext<ProductContextData>({} as ProductContextData);

export const ProductProvider = ({ children }: { children: React.ReactNode }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const stored = await AsyncStorage.getItem('@stock_products');
        if (stored) setProducts(JSON.parse(stored));
        setError(null);
      } catch (e) {
        const errorMsg = 'Erro ao carregar produtos';
        // console.error(e);
        setError(errorMsg);
      }
    }
    loadData();
  }, []);

  const saveToStorage = async (newProducts: Product[]) => {
    try {
      await AsyncStorage.setItem('@stock_products', JSON.stringify(newProducts));
      setError(null);
    } catch (e) {
      const errorMsg = 'Erro ao salvar dados';
      // console.error(e);
      setError(errorMsg);
    }
  };

  const addProduct = (newProd: Omit<Product, 'id' | 'soldUnits' | 'salesHistory'>) => {
    const product: Product = {
      ...newProd,
      id: Date.now().toString(),
      soldUnits: 0,
      salesHistory: [],
    };
    const updated = [...products, product];
    setProducts(updated);
    saveToStorage(updated);
  };

  const deleteProduct = async (id: string) => {
    const updated = products.filter(p => p.id !== id);
    setProducts([...updated]);
    await saveToStorage(updated);
  };

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const updated = products.map(p => p.id === id ? { ...p, ...updates } : p);
    setProducts(updated);
    await saveToStorage(updated);
  };

  const registerSale = async (id: string, price: number) => {
    setProducts(prevProducts => {
      const updated = prevProducts.map(p => {
        if (p.id === id && p.totalQuantity > 0) {
          const newSale = { date: Date.now(), salePrice: price };
          const currentHistory = Array.isArray(p.salesHistory) ? p.salesHistory : [];

          return {
            ...p,
            totalQuantity: p.totalQuantity - 1,
            soldUnits: p.soldUnits + 1,
            salesHistory: [...currentHistory, newSale]
          };
        }
        return p;
      });
      saveToStorage(updated);
      return updated;
    });
  };

  const toggleProductVisibility = async (id: string) => {
    const updated = products.map(p =>
      p.id === id ? { ...p, isHidden: !p.isHidden } : p
    );
    setProducts(updated);
    await saveToStorage(updated);
  };

  return (
    <ProductContext.Provider value={{ products, error, addProduct, deleteProduct, updateProduct, registerSale, toggleProductVisibility }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useProducts = () => useContext(ProductContext);