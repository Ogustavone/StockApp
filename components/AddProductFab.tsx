import { MaterialIcons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, IMAGE_CONFIG, UI } from '../constants/appConstants';
import { useProducts } from '../context/ProductContext';
import { FormInput } from './FormInput';

export const AddProductFab = () => {
  const { addProduct } = useProducts();
  const [modalVisible, setModalVisible] = useState(false);

  // Estados do Formulário
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [quantity, setQuantity] = useState('');
  const [buyPrice, setBuyPrice] = useState('R$ 0,00');
  const [barCode, setBarCode] = useState('');

  // Estados para o Toast de Erro
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  // Câmera e Scanner
  const [, requestPermission] = useCameraPermissions();
  const [scannerVisible, setScannerVisible] = useState(false);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 20, duration: 300, useNativeDriver: true }),
      ]).start(() => setShowToast(false));
    }, UI.TOAST_DURATION);
  };

  const handlePriceChange = (text: string) => {
    const digits = text.replace(/\D/g, "");
    if (!digits) {
      setBuyPrice('R$ 0,00');
      return;
    }
    const amount = Number(digits) / 100;
    const formatted = amount.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
    setBuyPrice(formatted);
  };

  const clearForm = () => {
    setImageUri(null);
    setTitle('');
    setQuantity('');
    setBuyPrice('R$ 0,00');
    setBarCode('');
    setModalVisible(false);
  };

  const handleOpenScanner = async () => {
    const { granted } = await requestPermission();
    if (granted) {
      setScannerVisible(true);
    } else {
      if (Platform.OS === 'web') window.alert("Sem acesso à câmera.");
      else Alert.alert("Permissão necessária", "Precisamos de acesso à câmera.");
    }
  };

  const pickImage = async () => {
    if (Platform.OS === 'web') {
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: IMAGE_CONFIG.ASPECT as [number, number],
        quality: IMAGE_CONFIG.QUALITY,
      });
      if (!result.canceled) setImageUri(result.assets[0].uri);
      return;
    }

    Alert.alert(
      "Selecionar Imagem",
      "Escolha uma opção:",
      [
        {
          text: "Câmera",
          onPress: async () => {
            const { granted } = await ImagePicker.requestCameraPermissionsAsync();
            if (!granted) return;
            const result = await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect: IMAGE_CONFIG.ASPECT as [number, number],
              quality: IMAGE_CONFIG.QUALITY,
            });
            if (!result.canceled) setImageUri(result.assets[0].uri);
          }
        },
        {
          text: "Galeria",
          onPress: async () => {
            const { granted } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!granted) return;
            const result = await ImagePicker.launchImageLibraryAsync({
              allowsEditing: true,
              aspect: IMAGE_CONFIG.ASPECT as [number, number],
              quality: IMAGE_CONFIG.QUALITY,
            });
            if (!result.canceled) setImageUri(result.assets[0].uri);
          }
        },
        { text: "Cancelar", style: "cancel" }
      ]
    );
  };

  const handleSave = () => {
    if (!title.trim()) {
      triggerToast("O título é obrigatório!");
      return;
    }
    const qty = parseInt(quantity);
    if (isNaN(qty) || qty <= 0) {
      triggerToast("Informe uma quantidade!");
      return;
    }
    const numericPrice = Number(buyPrice.replace(/\D/g, "")) / 100;
    if (numericPrice <= 0) {
      triggerToast("Informe o valor unitário!");
      return;
    }

    addProduct({
      title: title.trim(),
      totalQuantity: qty,
      buyPrice: numericPrice,
      barCode,
      imageUri
    });
    clearForm();
  };

  return (
    <>
      <TouchableOpacity style={styles.fab} activeOpacity={0.8} onPress={() => setModalVisible(true)}>
        <MaterialIcons name="add" size={32} color="#000" />
      </TouchableOpacity>

      <Modal animationType="slide" visible={modalVisible} onRequestClose={clearForm}>
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={clearForm}>
              <MaterialIcons name="close" size={28} color={COLORS.TEXT} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Novo Produto</Text>
            <TouchableOpacity onPress={handleSave}>
              <Text style={styles.saveText}>Salvar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
            <TouchableOpacity style={styles.imageSelector} onPress={pickImage} activeOpacity={0.7}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.selectedImage} />
              ) : (
                <View style={styles.placeholderContainer}>
                  <MaterialIcons name="add-a-photo" size={32} color={COLORS.TEXT_MUTED} />
                  <Text style={styles.placeholderText}>Adicionar imagem</Text>
                </View>
              )}
            </TouchableOpacity>

            <FormInput label="Título *" placeholder="Ex: Micro-ondas" value={title} onChangeText={setTitle} />

            <FormInput
              label="Quantidade *"
              placeholder="0"
              keyboardType="number-pad"
              value={quantity}
              onChangeText={(t) => setQuantity(t.replace(/\D/g, ""))}
            />

            <FormInput
              label="Valor unitário *"
              placeholder="R$ 0,00"
              keyboardType="number-pad"
              value={buyPrice}
              onChangeText={handlePriceChange}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <FormInput
                  label="Código de barras"
                  placeholder="123456789..."
                  value={barCode}
                  onChangeText={setBarCode}
                  keyboardType="numeric"
                />
              </View>
              <TouchableOpacity style={styles.scanButton} onPress={handleOpenScanner}>
                <MaterialIcons name="qr-code-scanner" size={24} color="#000" />
              </TouchableOpacity>
            </View>
          </ScrollView>

          {showToast && (
            <Animated.View style={[styles.toast, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
              <MaterialIcons name="error-outline" size={20} color="#fff" />
              <Text style={styles.toastText}>{toastMessage}</Text>
            </Animated.View>
          )}
        </SafeAreaView>
      </Modal>

      <Modal visible={scannerVisible} animationType="fade">
        <View style={styles.scannerOverlay}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            onBarcodeScanned={({ data }) => {
              setBarCode(data);
              setScannerVisible(false);
            }}
            barcodeScannerSettings={{
              barcodeTypes: ["ean13", "ean8", "qr", "code128"],
            }}
          />
          <TouchableOpacity style={styles.closeScanner} onPress={() => setScannerVisible(false)}>
            <MaterialIcons name="close" size={32} color="#fff" />
          </TouchableOpacity>
          <View style={styles.scannerFocus} />
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: COLORS.TEXT,
    width: UI.FAB_SIZE,
    height: UI.FAB_SIZE,
    borderRadius: UI.FAB_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    zIndex: 999,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.PRIMARY,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.TERTIARY,
  },
  headerTitle: {
    color: COLORS.TEXT,
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveText: {
    color: COLORS.SUCCESS,
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  imageSelector: {
    width: '100%',
    height: UI.IMAGE_HEIGHT,
    backgroundColor: COLORS.SECONDARY,
    borderRadius: UI.BORDER_RADIUS,
    borderWidth: 1,
    borderColor: COLORS.TERTIARY,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
  },
  selectedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderContainer: {
    alignItems: 'center',
  },
  placeholderText: {
    color: COLORS.TEXT_MUTED,
    fontSize: 13,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  scanButton: {
    backgroundColor: COLORS.TEXT,
    height: 44,
    width: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  scannerOverlay: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeScanner: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
  },
  scannerFocus: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  toast: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: COLORS.ERROR,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
    elevation: 10,
  },
  toastText: {
    color: COLORS.TEXT,
    fontSize: 14,
    fontWeight: 'bold',
  },
});