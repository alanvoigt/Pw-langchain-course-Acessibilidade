# Agente QA de Acessibilidade Dinâmica

Agente simplificado que executa testes de acessibilidade usando Axe-core e envia os resultados para o LLM fazer uma análise detalhada.

## O que é

Um sistema simples que:
1. Executa análise de acessibilidade usando **Axe-core**
2. Envia os resultados para o **LLM** fazer uma análise detalhada
3. Retorna a análise explicando problemas encontrados

**Destaque Técnico:**
- Integração com o **Axe-core** para análise estática
- Uso de **Chain of Thought (CoT)** pelo LLM para explicar por que uma falha de acessibilidade foi detectada
- Análise contextual e detalhada dos problemas

**Valor para o Curso:**
Mostra como a IA pode realizar análises subjetivas que ferramentas estáticas não conseguem, explicando o impacto real dos problemas para usuários com necessidades específicas.

## Como rodar

```bash
npm i
npx playwright install --with-deps
```

Configure a chave da OpenAI:

```bash
cp .env.example .env
# Edite .env e adicione: OPENAI_API_KEY=sua-chave-aqui
```

```bash
npm test
```

## Uso do Agente de Acessibilidade

### Exemplo Básico

```typescript
import { test } from "@playwright/test";
import { AccessibilityAgent } from "../src/accessibility/agent/accessibilityAgent";
import { AccessibilityReporter } from "../src/accessibility/reporting/accessibilityReporter";

test("Teste de acessibilidade", async ({ page }) => {
  await page.goto("https://example.com");
  
  const agent = new AccessibilityAgent(page);
  const reporter = new AccessibilityReporter();
  
  // Executa análise
  const result = await agent.testAccessibility();
  
  // Salva relatório
  await reporter.saveTestResult({
    testName: "Teste básico",
    ...result,
    timestamp: new Date()
  });
  
  // Exibe análise do LLM
  console.log(result.analysis);
});
```

### Exemplo com Objetivo Específico

```typescript
test("Teste com objetivo", async ({ page }) => {
  await page.goto("https://example.com");
  
  const agent = new AccessibilityAgent(page);
  
  const objective = "Verificar se a página é acessível para usuários que navegam apenas com teclado";
  
  const result = await agent.testAccessibility(objective);
  
  // O LLM vai analisar as violações considerando o objetivo específico
  console.log(result.analysis);
});
```

## Como Funciona

1. **Análise do Axe-core**: O agente executa `runAxeAnalysis()` que usa Axe-core para detectar violações de acessibilidade
2. **Envio para LLM**: Se houver violações, os resultados são enviados para o LLM com um prompt detalhado
3. **Análise Contextual**: O LLM analisa cada violação e explica:
   - Por que é um problema
   - Qual o impacto para usuários com necessidades específicas
   - Como corrigir
   - Se o objetivo do teste foi alcançado (quando fornecido)

## Retorno do Agente

O método `testAccessibility()` retorna:

```typescript
{
  violations: Array<{
    id: string;
    impact: string;
    description: string;
    help: string;
    helpUrl: string;
    nodes: Array<{
      html: string;
      target: string[];
      failureSummary: string;
    }>;
  }>;
  analysis: string; // Análise detalhada do LLM
  passes: number;
  incomplete: number;
}
```

## Relatórios

### Accessibility Report (`accessibility-report.txt`)

Relatório completo com:
- Total de violações encontradas
- Análise detalhada do LLM
- Lista de violações com detalhes

### JSON Report (`accessibility-report.json`)

Relatório em JSON com:
- Nome do teste
- Objetivo (se fornecido)
- Contagem de violações
- Lista de violações
- Timestamp

## Exemplos

O arquivo `tests/accessibilityAgent.spec.ts` contém exemplos de:
- Teste básico sem objetivo
- Teste com objetivo específico
- Teste com página com problemas intencionais

Para rodar apenas os testes de acessibilidade:

```bash
npm run test:accessibility
```

## Dependências Principais

- `@playwright/test`: Automação de testes
- `@langchain/openai`: Integração com LLM
- `@axe-core/playwright`: Análise de acessibilidade
- `langchain`: Framework para agentes
- `zod`: Validação de schemas
