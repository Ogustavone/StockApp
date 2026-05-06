import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, UI } from '../constants/appConstants';
import { Product } from '../context/ProductContext';

interface ProductCardProps {
    product: Product;
    onPress: () => void;
}

export const ProductCard = ({ product, onPress }: ProductCardProps) => {
    const { title, imageUri, totalQuantity } = product;

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={[styles.imageContainer, product.totalQuantity === 0 && styles.imageContainerOutOfStock]}>
                <Image
                    source={{ uri: imageUri || 'https://via.placeholder.com/300' }}
                    style={styles.image}
                />
            </View>
            <View style={styles.infoContainer}>
                <Text style={styles.title} numberOfLines={1}>
                    {title}
                </Text>
                <Text style={[styles.quantity, product.totalQuantity === 0 && styles.quantityOutOfStock]}>Estoque: {totalQuantity} un</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '100%',
        height: UI.CARD_HEIGHT,
        backgroundColor: COLORS.SECONDARY,
        borderRadius: UI.BORDER_RADIUS,
        overflow: 'hidden',
        marginBottom: 16,
    },
    imageContainer: {
        flex: 2,
    },
    imageContainerOutOfStock: {
        opacity: 0.5,
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    infoContainer: {
        flex: 1,
        paddingHorizontal: 12,
        justifyContent: 'center',
    },
    title: {
        color: COLORS.TEXT,
        fontSize: 16,
        fontWeight: 'bold',
    },
    quantity: {
        color: COLORS.TEXT_MUTED,
        fontSize: 14,
        marginTop: 2,
    },
    quantityOutOfStock: {
        color: COLORS.ERROR,
        fontWeight: 'bold',
    },
});