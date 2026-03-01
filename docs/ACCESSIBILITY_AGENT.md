# Agente QA de Acessibilidade Dinâmica

## Visão Geral

O Agente QA de Acessibilidade Dinâmica é um sistema inteligente que testa acessibilidade web navegando como usuários com necessidades específicas. Ele combina:

- **Playwright**: Para navegação e extração da Accessibility Tree
- **LangChain**: Como agente inteligente que decide ações
- **Axe-core**: Para análise estática de acessibilidade
- **Chain of Thought (CoT)**: Para explicar problemas encontrados

## Arquitetura

```
┌─────────────────────────────────────────────────────────┐
│              AccessibilityAgent                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │  LangChain Agent (com CoT)                       │  │
│  │  - Recebe objetivo                               │  │
│  │  - Decide ações usando ferramentas               │  │
│  │  - Explica raciocínio (Chain of Thought)        │  │
│  └──────────────────────────────────────────────────┘  │
│                        │                                │
│                        ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Ferramentas Disponíveis                         │  │
│  │  • get_accessibility_tree                        │  │
│  │  • get_focusable_elements                        │  │
│  │  • navigate_with_tab                             │  │
│  │  • press_key                                     │  │
│  │  • get_focused_element                           │  │
│  │  • run_axe_analysis                              │  │
│  │  • validate_aria_label                           │  │
│  │  • check_keyboard_navigation                     │  │
│  └──────────────────────────────────────────────────┘  │
│                        │                                │
│                        ▼                                │
│  ┌──────────────────────────────────────────────────┐  │
│  │  Playwright Page                                 │  │
│  │  • Accessibility Tree                            │  │
│  │  • Keyboard Navigation                           │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## Como Funciona

### 1. Inicialização

O agente recebe uma `Page` do Playwright e cria ferramentas que interagem com ela:

```typescript
const agent = new AccessibilityAgent(page);
```

### 2. Execução de Teste

Você fornece um objetivo e o agente tenta alcançá-lo:

```typescript
const result = await agent.testAccessibility(
  "Tente comprar um produto usando apenas o teclado"
);
```

### 3. Processo Interno

1. **Análise Inicial**: O agente extrai a árvore de acessibilidade e identifica elementos focáveis
2. **Navegação**: Usa Tab/Enter/setas para navegar pela página
3. **Validação**: Executa análise do Axe-core e valida aria-labels
4. **Chain of Thought**: Documenta cada passo e explica problemas encontrados
5. **Relatório**: Gera relatório completo com explicações

### 4. Chain of Thought (CoT)

O agente usa Chain of Thought para explicar:

- **O que** está fazendo
- **Por que** está fazendo
- **O que** encontrou
- **Por que** é um problema de acessibilidade
- **Como** poderia ser corrigido

Exemplo de CoT:

```
Passo 1: get_accessibility_tree
Raciocínio: Preciso entender a estrutura de acessibilidade da página antes de navegar
Resultado: Encontrei 15 elementos focáveis, incluindo 3 botões sem aria-label

Passo 2: navigate_with_tab (next)
Raciocínio: Vou navegar para o primeiro elemento focável usando Tab
Resultado: Focou em um link "Saiba mais" - elemento acessível

⚠️ Problemas encontrados:
- Botão "Adicionar ao carrinho" não tem aria-label descritivo
- Input de quantidade não tem label associado
```

## Ferramentas Disponíveis

### get_accessibility_tree

Extrai a árvore de acessibilidade completa do Playwright.

**Uso**: Entender a estrutura semântica da página

### get_focusable_elements

Lista todos os elementos focáveis (botões, links, inputs, etc.).

**Uso**: Identificar elementos que podem ser acessados via teclado

### navigate_with_tab

Navega usando Tab (próximo) ou Shift+Tab (anterior).

**Uso**: Simular navegação por teclado

**Parâmetros**:
- `direction`: "next" | "previous"

### press_key

Pressiona uma tecla específica.

**Uso**: Ativar elementos, fechar modais, navegar em menus

**Parâmetros**:
- `key`: "Enter" | "Escape" | "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight" | "Space"

### get_focused_element

Obtém informações sobre o elemento atualmente focado.

**Uso**: Verificar se a navegação está funcionando corretamente

### run_axe_analysis

Executa análise completa com Axe-core.

**Uso**: Detectar violações de acessibilidade estáticas

### validate_aria_label

Valida se um aria-label faz sentido no contexto.

**Uso**: Verificar se rótulos são descritivos e úteis

**Parâmetros**:
- `selector`: Seletor CSS do elemento
- `ariaLabel`: O aria-label a validar

### check_keyboard_navigation

Verifica se é possível navegar apenas com teclado.

**Uso**: Identificar problemas de navegação por teclado

## Exemplos de Uso

### Exemplo 1: Navegação Básica

```typescript
test("Navegar por teclado", async ({ page }) => {
  await page.goto("https://example.com");
  const agent = new AccessibilityAgent(page);
  
  const result = await agent.testAccessibility(
    "Navegue pela página usando apenas Tab e Enter"
  );
  
  console.log(result.finalReport);
});
```

### Exemplo 2: Comprar Produto

```typescript
test("Comprar produto por teclado", async ({ page }) => {
  await page.goto("https://loja.com");
  const agent = new AccessibilityAgent(page);
  
  const objective = `
    Tente comprar um produto:
    1. Navegue até produtos com Tab
    2. Selecione um produto com Enter
    3. Adicione ao carrinho
    4. Complete checkout
  `;
  
  const result = await agent.testAccessibility(objective);
  
  // Verifica se conseguiu completar
  expect(result.success).toBe(true);
});
```

### Exemplo 3: Validação de Formulário

```typescript
test("Formulário acessível", async ({ page }) => {
  await page.goto("https://formulario.com");
  const agent = new AccessibilityAgent(page);
  
  const result = await agent.testAccessibility(
    "Preencha o formulário usando apenas teclado e valide se todos os campos têm labels apropriados"
  );
  
  // Verifica violações
  const missingLabels = result.violations.filter(
    v => v.id === "label" || v.id === "aria-label"
  );
  
  expect(missingLabels.length).toBe(0);
});
```

## Relatórios

### Relatório de Texto

Salvo em `accessibility-report.txt`:

```
================================================================================
RELATÓRIO DE TESTE DE ACESSIBILIDADE
================================================================================

Objetivo: Tente comprar um produto usando apenas o teclado

CHAIN OF THOUGHT - Análise Detalhada:
--------------------------------------------------------------------------------

Passo 1: get_accessibility_tree
Raciocínio: Analisando a estrutura de acessibilidade da página
Resultado: {"role": "document", "name": "Loja Online", ...}

⚠️ Problemas encontrados:
  - Botão sem aria-label descritivo

...

VIOLAÇÕES DE ACESSIBILIDADE:
--------------------------------------------------------------------------------

1. [SERIOUS] button-name
   Descrição: Botões devem ter nomes acessíveis
   Por que é um problema: Sério: torna o uso muito difícil ou frustrante...
```

### Relatório JSON

Salvo em `accessibility-report.json`:

```json
{
  "testName": "Comprar produto por teclado",
  "objective": "Tente comprar um produto...",
  "success": false,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "violationsCount": 3,
  "violations": [...],
  "thoughtChainSteps": 12
}
```

## Integração com Axe-core

O agente integra com Axe-core para análise estática:

```typescript
// Internamente, o agente executa:
await injectAxe(page);
const results = await page.evaluate(() => {
  return window.axe.run(document);
});
```

Isso detecta problemas como:
- Elementos sem labels
- Contraste de cores insuficiente
- Estrutura semântica incorreta
- Atributos ARIA ausentes ou incorretos

## Chain of Thought em Detalhes

O CoT é implementado através de:

1. **Documentação de cada ação**: Cada ferramenta chamada registra:
   - O que foi feito
   - Por que foi feito
   - O resultado obtido

2. **Análise de problemas**: Quando problemas são encontrados:
   - Identifica o problema
   - Explica por que é crítico
   - Sugere correção

3. **Relatório final**: Combina todas as informações em um relatório estruturado

## Limitações

- Requer API key da OpenAI configurada
- Pode ser lento dependendo da complexidade da página
- Limitado a navegação por teclado (não simula leitores de tela completos)
- Análise estática do Axe-core pode não capturar todos os problemas contextuais

## Melhorias Futuras

- Integração com leitores de tela simulados
- Suporte para testes de contraste de cores
- Análise de movimento e animações
- Testes de responsividade para acessibilidade móvel
- Integração com WCAG 2.1 guidelines específicas
