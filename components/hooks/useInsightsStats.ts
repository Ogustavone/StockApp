import { useMemo } from 'react';
import { Product } from '../../context/ProductContext';

export interface InsightsStats {
    faturamentoTotal: number;
    lucroTotal: number;
    investimentoEstoque: number;
    roiGeral: number;
    topProdutos: { name: string; lucro: number; vendas: number }[];
    historicoOrdenado: { label: string; total: number }[];
    totalUnidadesEstoque: number;
    alertasEstoque: { name: string; status: string }[];
    mediaMensal: number;
}

export const useInsightsStats = (products: Product[]): InsightsStats => {
    return useMemo(() => {
        const productPerformance: { name: string; lucro: number; vendas: number }[] = [];
        const vendasPorMes: Record<string, number> = {};
        let investimentoTotalFeito = 0;
        let totalUnidadesEstoque = 0;
        const alertasEstoque: { name: string; status: string }[] = [];

        const totals = products.reduce(
            (acc, p) => {
                const precoCompra = p.buyPrice || 0;
                const qtdEstoque = p.totalQuantity || 0;

                acc.investimentoEstoque += precoCompra * qtdEstoque;
                totalUnidadesEstoque += qtdEstoque;

                if (!p.isHidden) {
                    if (qtdEstoque === 0 && p.salesHistory && p.salesHistory.length > 0) {
                        alertasEstoque.push({ name: p.title, status: 'Esgotado' });
                    } else if (qtdEstoque === 1) {
                        alertasEstoque.push({ name: p.title, status: 'Última unidade' });
                    }
                }

                let faturamentoProduto = 0;

                p.salesHistory?.forEach(sale => {
                    const precoVenda = sale.salePrice || 0;
                    acc.faturamentoTotal += precoVenda;
                    acc.lucroTotal += precoVenda - precoCompra;
                    faturamentoProduto += precoVenda;
                    investimentoTotalFeito += precoCompra;

                    const data = new Date(sale.date);
                    const mesAno = `${String(data.getMonth() + 1).padStart(2, '0')}/${data.getFullYear()}`;
                    vendasPorMes[mesAno] = (vendasPorMes[mesAno] || 0) + precoVenda;
                });

                productPerformance.push({
                    name: p.title,
                    lucro: faturamentoProduto - precoCompra * (p.salesHistory?.length || 0),
                    vendas: p.salesHistory?.length || 0,
                });

                return acc;
            },
            { faturamentoTotal: 0, lucroTotal: 0, investimentoEstoque: 0 },
        );

        const roiGeral = investimentoTotalFeito > 0 ? (totals.lucroTotal / investimentoTotalFeito) * 100 : 0;

        const topProdutos = productPerformance
            .filter(p => p.vendas > 0)
            .sort((a, b) => b.lucro - a.lucro)
            .slice(0, 10);

        const historicoOrdenado = Object.entries(vendasPorMes)
            .map(([label, total]) => ({ label, total }))
            .sort((a, b) => {
                const [mesA, anoA] = a.label.split('/').map(Number);
                const [mesB, anoB] = b.label.split('/').map(Number);
                return new Date(anoB, mesB - 1).getTime() - new Date(anoA, mesA - 1).getTime();
            });

        const qtdMeses = Object.keys(vendasPorMes).length;
        const mediaMensal = qtdMeses > 0 ? totals.faturamentoTotal / qtdMeses : 0;

        return {
            ...totals,
            roiGeral,
            topProdutos,
            historicoOrdenado,
            totalUnidadesEstoque,
            alertasEstoque: alertasEstoque.slice(0, 10),
            mediaMensal,
        };
    }, [products]);
};
