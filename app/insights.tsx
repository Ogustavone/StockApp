import { AssistantFab } from '@/components/AssistantFab';
import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useInsightsStats } from '../components/hooks/useInsightsStats';
import { COLORS, UI } from "../constants/appConstants";
import { useProducts } from '../context/ProductContext';


const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export default function InsightsScreen() {
  const { products } = useProducts();
  const [expandedSection, setExpandedSection] = useState<string | null>('financeiro');
  const stats = useInsightsStats(products);

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: COLORS.PRIMARY }]}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {products.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialIcons name="analytics" size={60} color={COLORS.BORDER_DARK} />
            <Text style={styles.emptyText}>Cadastre produtos e vendas para visualizar os insights do seu negócio.</Text>
          </View>
        ) : (
          <>
            {/* 1. RESUMO FINANCEIRO */}
            <AccordionSection
              title="Resumo Financeiro"
              icon="payments"
              isOpen={expandedSection === 'financeiro'}
              onPress={() => toggleSection('financeiro')}
            >
              <View style={styles.statsGrid}>
                <StatCard label="Faturamento Total" value={formatCurrency(stats.faturamentoTotal)} color={COLORS.TEXT} />
                <StatCard label="Lucro Real" value={formatCurrency(stats.lucroTotal)} color={COLORS.SUCCESS} />
                <StatCard label="Investimento em Estoque" value={formatCurrency(stats.investimentoEstoque)} color={COLORS.ORANGE} />
              </View>
            </AccordionSection>

            {/* 2. PERFORMANCE DE VENDAS */}
            <AccordionSection
              title="Performance de Vendas"
              icon="trending-up"
              isOpen={expandedSection === 'performance'}
              onPress={() => toggleSection('performance')}
            >
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { borderLeftWidth: 4, borderLeftColor: COLORS.SUCCESS }]}>
                  <Text style={styles.statLabel}>ROI Geral (Retorno)</Text>
                  <Text style={[styles.statValue, { color: COLORS.SUCCESS }]}>{stats.roiGeral.toFixed(1)}%</Text>
                </View>

                <Text style={[styles.statLabel, { marginTop: 10 }]}>Top Produtos (Lucro)</Text>
                {stats.topProdutos.length > 0 ? (
                  stats.topProdutos.map((item, i) => (
                    <View key={i} style={styles.productRankRow}>
                      <Text style={styles.rankText}>{i + 1}º</Text>
                      <Text style={styles.productNameText} numberOfLines={1}>{item.name}</Text>
                      <Text style={styles.productProfitText}>{formatCurrency(item.lucro)}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.placeholderText}>Nenhuma venda registrada.</Text>
                )}
              </View>
            </AccordionSection>

            {/* 3. HISTÓRICO TEMPORAL */}
            <AccordionSection
              title="Histórico Temporal"
              icon="event"
              isOpen={expandedSection === 'temporal'}
              onPress={() => toggleSection('temporal')}
            >
              <View style={styles.statsGrid}>
                {stats.historicoOrdenado.length > 0 ? (
                  stats.historicoOrdenado.map((item, i) => (
                    <View key={i} style={styles.historyRow}>
                      <View style={styles.historyLabelContainer}>
                        <MaterialIcons name="calendar-today" size={14} color="#7373bb" />
                        <Text style={styles.historyDateText}>{item.label}</Text>
                      </View>
                      <Text style={styles.historyValueText}>{formatCurrency(item.total)}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.placeholderText}>Sem histórico de meses anteriores.</Text>
                )}
              </View>
            </AccordionSection>

            {/* 4. GESTÃO DE INVENTÁRIO */}
            <AccordionSection
              title="Gestão de Inventário"
              icon="inventory"
              isOpen={expandedSection === 'estoque'}
              onPress={() => toggleSection('estoque')}
            >
              <View style={styles.statsGrid}>
                <StatCard label="Total de Unidades Disponíveis" value={stats.totalUnidadesEstoque} color={COLORS.TEXT} />

                <Text style={[styles.statLabel, { marginTop: 10 }]}>Alertas de Reposição</Text>
                {stats.alertasEstoque.length > 0 ? (
                  stats.alertasEstoque.map((item, i) => (
                    <View key={i} style={styles.productRankRow}>
                      <MaterialIcons name="warning" size={18} color={item.status === 'Esgotado' ? '#e74c3c' : COLORS.ORANGE} style={{ marginRight: 8 }} />
                      <Text style={styles.productNameText} numberOfLines={1}>{item.name}</Text>
                      <Text style={[styles.productProfitText, { color: item.status === 'Esgotado' ? '#e74c3c' : COLORS.ORANGE }]}>{item.status}</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.placeholderText}>Estoque saudável. Nenhum alerta crítico.</Text>
                )}
              </View>
            </AccordionSection>

            {/* 5. PROJEÇÕES */}
            <AccordionSection
              title="Projeções"
              icon="show-chart"
              isOpen={expandedSection === 'projecoes'}
              onPress={() => toggleSection('projecoes')}
            >
              <View style={styles.statsGrid}>
                <View style={[styles.statCard, { borderLeftWidth: 4, borderLeftColor: '#3498db' }]}>
                  <Text style={styles.statLabel}>Média de Faturamento Mensal</Text>
                  <Text style={[styles.statValue, { color: '#3498db' }]}>{formatCurrency(stats.mediaMensal)}</Text>
                </View>
                <Text style={styles.placeholderText}>A projeção baseia-se na sua média histórica de faturamento dos meses com vendas ativas.</Text>
              </View>
            </AccordionSection>
          </>
        )}

      </ScrollView>
      <AssistantFab />
    </View>
  );
}

const AccordionSection = ({ title, icon, children, isOpen, onPress }: any) => (
  <View style={styles.sectionWrapper}>
    <TouchableOpacity style={styles.sectionHeader} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.headerRow}>
        <MaterialIcons name={icon} size={22} color="#7373bb" />
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      <MaterialIcons name={isOpen ? "expand-less" : "expand-more"} size={24} color="#666" />
    </TouchableOpacity>
    {isOpen && <View style={styles.sectionContent}>{children}</View>}
  </View>
);

const StatCard = ({ label, value, color }: any) => (
  <View style={styles.statCard}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  mainContainer: { flex: 1, paddingHorizontal: 8, paddingVertical: 12 },
  scrollContent: { paddingBottom: 100 },
  sectionWrapper: { backgroundColor: COLORS.BACKGROUND_CARD, borderRadius: UI.BORDER_RADIUS, marginBottom: 12, overflow: 'hidden' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 18 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  sectionTitle: { color: COLORS.TEXT, fontSize: 16, fontWeight: '600' },
  sectionContent: { padding: 18, borderTopWidth: 1, borderTopColor: COLORS.BORDER_DARK, backgroundColor: COLORS.BACKGROUND_DARK },
  statsGrid: { gap: 12 },
  statCard: { backgroundColor: COLORS.BORDER_DARK, padding: 16, borderRadius: 10 },
  statLabel: { color: COLORS.TEXT_MUTED, fontSize: 12, marginBottom: 4, textTransform: 'uppercase' },
  statValue: { fontSize: 22, fontWeight: 'bold' },
  productRankRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.BORDER_DARK, padding: 12, borderRadius: 8 },
  rankText: { color: COLORS.ORANGE, fontWeight: 'bold', width: 30 },
  productNameText: { color: COLORS.TEXT, flex: 1, fontSize: 14 },
  productProfitText: { color: COLORS.SUCCESS, fontWeight: '600', fontSize: 14 },
  historyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.BORDER_DARK },
  historyLabelContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  historyDateText: { color: COLORS.TEXT, fontSize: 15 },
  historyValueText: { color: COLORS.TEXT, fontSize: 15, fontWeight: 'bold' },
  placeholderText: { color: '#666', fontStyle: 'italic', fontSize: 14, marginTop: 8 },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 100,
    padding: 20,
  },
  emptyText: {
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
    marginTop: 12,
    fontSize: 16,
  },
});