# StockApp - Gestão de Estoque com IA e Scanner

Este projeto é um sistema de gerenciamento de estoque desenvolvido em **React Native (Expo)** focado em revendedores de eletrônicos. O app automatiza o cadastro via código de barras e utiliza inteligência artificial para auxiliar na precificação e análise de lucro.

## 🚀 Principais Funcionalidades

*   **Scanner de Código de Barras**: Cadastro rápido de produtos utilizando a câmera do dispositivo para leitura de EAN-13.
*   **Assistente IA**: Consultor integrado via OpenRouter para sugestões de anúncios e análise de mercado.
*   **Gestão Financeira**: Cálculo automático de ROI (Retorno sobre Investimento) e controle de lucro por venda.
*   **Histórico de Vendas**: Registro detalhado de movimentações para acompanhamento de performance.

## 🛠️ Tecnologias Utilizadas

*   **Framework**: React Native com Expo (File-based Routing).
*   **Estado Global**: React Context API para gerenciamento de inventário e vendas.
*   **IA**: Integração com modelos LLM via API do OpenRouter.
*   **Hardware**: Expo Camera para leitura de códigos de barras.

## 📦 Como Rodar o Projeto

1.  **Dependências**:
    ```bash
    npm install
    ```

1.  **Execução**:
    ```bash
    npx expo start
    ```

---

### Notas de Desenvolvimento
*   Para testes, recomenda-se o uso do **Expo Go** em um dispositivo físico para validar o scanner de câmera.