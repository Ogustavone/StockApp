import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Keyboard,
    Linking,
    Modal,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SUGGESTED_PRICE_MULTIPLIER } from "../constants/appConstants";
import { useProducts } from "../context/ProductContext";
import { useInsightsStats } from "./hooks/useInsightsStats";

const STORAGE_KEYS = { KEY: "@api_key", MODEL: "@model" };

const TypingIndicator = () => {
    const anim = useRef(new Animated.Value(0.4)).current;
    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(anim, { toValue: 1, duration: 500, useNativeDriver: true }),
                Animated.timing(anim, { toValue: 0.4, duration: 500, useNativeDriver: true })
            ])
        ).start();
    }, [anim]);

    return (
        <View style={styles.typingContainer}>
            {[0, 1, 2].map(i => (
                <Animated.View key={i} style={[styles.typingDot, { opacity: anim }]} />
            ))}
        </View>
    );
};

// 1. Adicione este hook antes do componente AssistantFab:
const useKeyboardHeight = () => {
    const [keyboardHeight, setKeyboardHeight] = useState(0);

    useEffect(() => {
        const show = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
            (e) => setKeyboardHeight(e.endCoordinates.height)
        );
        const hide = Keyboard.addListener(
            Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
            () => setKeyboardHeight(0)
        );
        return () => { show.remove(); hide.remove(); };
    }, []);

    return keyboardHeight;
};
export const AssistantFab = () => {
    const keyboardHeight = useKeyboardHeight();
    const insets = useSafeAreaInsets();
    const { products } = useProducts();
    const stats = useInsightsStats(products);

    const [open, setOpen] = useState(false);
    const [configOpen, setConfigOpen] = useState(false);
    const [messages, setMessages] = useState<{ role: string, content: string }[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [config, setConfig] = useState({
        apiKey: "",
        model: "openrouter/owl-alpha"
    });

    const scrollRef = useRef<ScrollView>(null);

    // Distância dinâmica do topo: SafeArea + Altura aproximada do Header
    const dynamicPopupTop = insets.top + 56;

    useEffect(() => {
        AsyncStorage.multiGet([STORAGE_KEYS.KEY, STORAGE_KEYS.MODEL]).then(res => {
            setConfig({
                apiKey: res[0][1] || "",
                model: res[1][1] || "openrouter/owl-alpha"
            });
        });
    }, []);

    const renderFormattedText = (text: string) => {
        const parts = text.split(/(\*\*.*?\*\*)/g);
        return parts.map((part, index) => {
            if (part.startsWith('**') && part.endsWith('**')) {
                return (
                    <Text key={index} style={{ fontWeight: 'bold' }}>
                        {part.slice(2, -2)}
                    </Text>
                );
            }
            return <Text key={index}>{part}</Text>;
        });
    };

    const getSystemPrompt = (userText: string) => {
        const text = userText.toLowerCase();
        const isFinanceiro = ['lucro', 'faturamento', 'roi', 'caixa', 'balanço', 'ganhei', 'quanto', 'estatística', 'desempenho', 'vendido', 'histórico', 'negócio', 'serviço'].some(k => text.includes(k));
        const isVenda = ['anúncio', 'vender', 'texto', 'olx', 'marketplace', 'postar', 'anunciar', 'anuncie', 'publicar'].some(k => text.includes(k));

        const ativos = products.filter(p => !p.isHidden && p.totalQuantity > 0);
        const vendidos = products.filter(p => p.totalQuantity === 0 || p.isHidden);

        let context = "";
        if (isFinanceiro) {
            const listaHistorico = vendidos.map(p => {
                const ultimaVenda = p.salesHistory?.[p.salesHistory.length - 1];
                const data = ultimaVenda ? new Date(ultimaVenda.date).toLocaleDateString('pt-BR') : 'Recente';
                const valor = ultimaVenda ? ultimaVenda.salePrice.toFixed(2) : (p.buyPrice || 0).toFixed(2);
                return `- [${data}] ${p.title} | R$ ${valor}`;
            }).join('\n');

            context += `\nDADOS FINANCEIROS REAIS:\n- Lucro Total: R$ ${stats.lucroTotal.toFixed(2)}\n- ROI: ${stats.roiGeral.toFixed(1)}%\n- Investimento em Estoque: R$ ${stats.investimentoEstoque.toFixed(2)}\n- Histórico Detalhado:\n${listaHistorico || "Sem registros."}`;
        }

        if (isVenda || !isFinanceiro) {
            const inventory = ativos.map(p => `- ${p.title}: R$ ${(p.buyPrice * SUGGESTED_PRICE_MULTIPLIER).toFixed(2)}`).join('\n');
            context += `\nESTOQUE DISPONÍVEL:\n${inventory || "Vazio."}`;
        }

        return `Você é um Assistente de Revenda focado em lucro. COMPORTAMENTO: - Analise os dados fornecidos. Não mostre seu raciocínio. - Respostas ultra-diretas (máximo 3 frases). - Use emojis para destacar pontos importantes. - Use **texto em negrito** para valores e nomes de produtos. - Sem saudações.\n${context}`;
    };

    const saveConfig = async () => {
        await AsyncStorage.multiSet([[STORAGE_KEYS.KEY, config.apiKey], [STORAGE_KEYS.MODEL, config.model]]);
        setConfigOpen(false);
    };

    const sendMessage = async (retryCount = 0) => {
        const text = input.trim();
        if (!text || (loading && retryCount === 0)) return;
        if (!config.apiKey) {
            setMessages(p => [...p, { role: "assistant", content: "⚠️ Configure sua API Key." }]);
            return;
        }

        let currentMessages = messages;
        if (retryCount === 0) {
            const userMsg = { role: "user", content: text };
            currentMessages = [...messages, userMsg];
            setMessages(currentMessages);
            setInput("");
            setLoading(true);
        }

        try {
            const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${config.apiKey}` },
                body: JSON.stringify({
                    model: config.model,
                    messages: [{ role: "system", content: getSystemPrompt(retryCount === 0 ? text : messages[messages.length - 1].content) }, ...currentMessages],
                    temperature: 0.7
                }),
            });
            if (!res.ok) throw new Error(`Erro HTTP: ${res.status}`);
            const data = await res.json();
            const aiContent = data.choices?.[0]?.message?.content;
            if (!aiContent) throw new Error("Resposta vazia da API");
            setMessages(p => [...p, { role: "assistant", content: aiContent }]);
            setLoading(false);
        } catch (e) {
            if (retryCount < 10) {
                setTimeout(() => sendMessage(retryCount + 1), 1500);
            } else {
                setMessages(p => [...p, { role: "assistant", content: "Erro na conexão. Verifique a API Key." }]);
                setLoading(false);
            }
        }
    };

    return (
        <>
            <TouchableOpacity style={styles.fab} onPress={() => setOpen(true)}>
                <MaterialIcons name="auto-awesome" size={28} color={COLORS.PRIMARY} />
            </TouchableOpacity>

            <Modal visible={open} animationType="slide" transparent={false} onRequestClose={() => setOpen(false)}>
                <SafeAreaView style={styles.modalContainer}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => setOpen(false)} style={styles.row}>
                            <MaterialIcons name="arrow-back" size={24} color={COLORS.TEXT} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Assistente de Vendas</Text>
                        <TouchableOpacity onPress={() => setConfigOpen(!configOpen)}>
                            <MaterialIcons name="settings" size={24} color={configOpen ? COLORS.USER_BUBBLE : COLORS.TEXT} />
                        </TouchableOpacity>
                    </View>

                    {configOpen && (
                        <View style={[styles.popup, { top: dynamicPopupTop }]}>
                            <Text style={styles.popupTitle}>Configurações</Text>
                            <TextInput
                                style={styles.configInput}
                                placeholder="API Key"
                                placeholderTextColor="#666"
                                secureTextEntry
                                value={config.apiKey}
                                onChangeText={t => setConfig({ ...config, apiKey: t })}
                            />
                            <TouchableOpacity onPress={() => Linking.openURL('https://openrouter.ai/keys')}>
                                <Text style={styles.forgotText}>Gerar Chave OpenRouter</Text>
                            </TouchableOpacity>
                            <TextInput
                                style={styles.configInput}
                                placeholder="Modelo"
                                placeholderTextColor="#666"
                                value={config.model}
                                onChangeText={t => setConfig({ ...config, model: t })}
                            />
                            <TouchableOpacity style={styles.saveBtn} onPress={saveConfig}>
                                <Text style={{ fontWeight: '700', color: COLORS.PRIMARY }}>Salvar</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <View style={{ flex: 1, paddingBottom: keyboardHeight }}>
                        <ScrollView
                            ref={scrollRef}
                            style={{ flex: 1 }}
                            contentContainerStyle={styles.chatContent}
                            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
                            keyboardShouldPersistTaps="handled"
                        >

                            {messages.length === 0 && (
                                <View style={styles.emptyState}>
                                    <MaterialIcons name="sell" size={50} color={COLORS.TERTIARY} />
                                    <Text style={{ color: COLORS.TEXT_MUTED, textAlign: 'center', marginTop: 10 }}>
                                        Peça um anúncio ou analise seu lucro.
                                    </Text>
                                </View>
                            )}
                            {messages.map((msg, i) => (
                                <View key={i} style={[styles.bubble, msg.role === "user" ? styles.bubbleUser : styles.bubbleAssistant]}>
                                    <Text style={styles.bubbleText}>
                                        {msg.role === "user" ? msg.content : renderFormattedText(msg.content)}
                                    </Text>
                                </View>
                            ))}
                            {loading && <TypingIndicator />}
                        </ScrollView>

                        <View style={styles.inputBar}>
                            <TextInput
                                style={styles.textInput}
                                placeholder="Diga o que precisa..."
                                placeholderTextColor={COLORS.TEXT_MUTED}
                                value={input}
                                onChangeText={setInput}
                                multiline
                            />
                            <TouchableOpacity
                                style={[styles.sendBtn, input.trim() && styles.sendBtnActive]}
                                onPress={() => sendMessage(0)}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator size="small" color="#fff" /> : <MaterialIcons name="send" size={20} color="#fff" />}
                            </TouchableOpacity>
                        </View>
                    </View>
                </SafeAreaView>
            </Modal>
        </>
    );
};

const styles = StyleSheet.create({
    fab: { position: "absolute", right: 20, bottom: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.FAB_BG, justifyContent: "center", alignItems: "center", elevation: 5, zIndex: 999 },
    modalContainer: { flex: 1, backgroundColor: COLORS.PRIMARY },
    header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.BORDER },
    row: { flexDirection: 'row', alignItems: 'center' },
    headerTitle: { color: COLORS.TEXT, fontSize: 16, fontWeight: "700" },
    popup: { backgroundColor: "#1a1a1a", padding: 20, marginHorizontal: 15, borderRadius: 15, borderWidth: 1, borderColor: COLORS.BORDER, position: 'absolute', left: 0, right: 0, zIndex: 1000, elevation: 10 },
    popupTitle: { color: COLORS.TEXT, marginBottom: 15, fontWeight: '700' },
    configInput: { backgroundColor: COLORS.SECONDARY, borderRadius: 8, color: COLORS.TEXT, padding: 10, marginBottom: 10 },
    saveBtn: { backgroundColor: COLORS.TERTIARY, padding: 12, borderRadius: 8, alignItems: "center" },
    chatContent: { padding: 16, flexGrow: 1, gap: 12, paddingBottom: 20 },
    emptyState: { flex: 1, alignItems: "center", justifyContent: "center", opacity: 0.5, marginTop: 100 },
    bubble: { maxWidth: "85%", padding: 12, borderRadius: 18 },
    bubbleUser: { alignSelf: "flex-end", backgroundColor: COLORS.USER_BUBBLE, borderBottomRightRadius: 2 },
    bubbleAssistant: { alignSelf: "flex-start", backgroundColor: COLORS.LLM_BUBBLE, borderBottomLeftRadius: 2, borderWidth: 1, borderColor: COLORS.BORDER },
    bubbleText: { color: COLORS.TEXT, fontSize: 15, lineHeight: 20 },
    typingContainer: { flexDirection: "row", gap: 4, padding: 12, alignSelf: 'flex-start' },
    typingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.TEXT_MUTED },
    inputBar: { flexDirection: "row", padding: 12, gap: 10, borderTopWidth: 1, borderTopColor: COLORS.BORDER, alignItems: 'center', backgroundColor: COLORS.PRIMARY },
    textInput: { flex: 1, backgroundColor: COLORS.SECONDARY, borderRadius: 20, paddingHorizontal: 15, paddingVertical: 8, color: COLORS.TEXT, maxHeight: 100 },
    sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.TERTIARY, justifyContent: "center", alignItems: "center" },
    sendBtnActive: { backgroundColor: COLORS.USER_BUBBLE },
    forgotText: { color: COLORS.USER_BUBBLE, fontSize: 12, textDecorationLine: 'underline', marginBottom: 10 },
});