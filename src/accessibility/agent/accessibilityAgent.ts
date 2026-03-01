import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import type { Page } from "@playwright/test";
import { runAxeAnalysis } from "../tools/accessibilityTools";

/**
 * Agente de Acessibilidade simplificado
 * Executa análise do Axe-core e envia para o LLM fazer uma análise detalhada
 */
export class AccessibilityAgent {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Executa um teste de acessibilidade e retorna análise do LLM
   */
  async testAccessibility(objective?: string): Promise<{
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
    analysis: string;
    passes: number;
    incomplete: number;
  }> {
    // Executa análise do Axe-core
    const axeResults = await runAxeAnalysis(this.page);

    // Se não houver violações, retorna resultado simples
    if (axeResults.violations.length === 0) {
      return {
        violations: [],
        analysis: "✅ Nenhuma violação de acessibilidade encontrada! A página está em conformidade com os padrões de acessibilidade.",
        passes: axeResults.passes,
        incomplete: axeResults.incomplete
      };
    }

    // Envia resultados para o LLM fazer análise detalhada
    const analysis = await this.analyzeWithLLM(axeResults.violations, objective);

    return {
      violations: axeResults.violations,
      analysis,
      passes: axeResults.passes,
      incomplete: axeResults.incomplete
    };
  }

  /**
   * Envia violações para o LLM e retorna análise detalhada
   */
  private async analyzeWithLLM(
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
    }>,
    objective?: string
  ): Promise<string> {
    const modelName = process.env.GOOGLE_MODEL || "gemini-2.5-flash";
    const llm = new ChatGoogleGenerativeAI({
      model: modelName,
      temperature: 0,
    });

    // Prepara resumo das violações para o LLM
    const violationsSummary = violations.map((v, index) => {
      const nodesInfo = v.nodes.map((n, i) => 
        `  ${i + 1}. Elemento: ${n.target.join(", ")}\n     Resumo: ${n.failureSummary}`
      ).join("\n");

      return `
${index + 1}. [${v.impact.toUpperCase()}] ${v.id}
   Descrição: ${v.description}
   Ajuda: ${v.help}
   Documentação: ${v.helpUrl}
   Elementos afetados (${v.nodes.length}):
${nodesInfo}`;
    }).join("\n");

    const prompt = objective
      ? `Você é um especialista em acessibilidade web. Analise as violações encontradas e explique:

OBJETIVO DO TESTE: ${objective}

VIOLAÇÕES ENCONTRADAS:
${violationsSummary}

Por favor, forneça uma análise detalhada explicando:
1. Por que cada violação é um problema
2. Qual o impacto para usuários com necessidades específicas
3. Como corrigir cada problema
4. Se o objetivo do teste foi alcançado ou não

Use Chain of Thought para explicar seu raciocínio.`
      : `Você é um especialista em acessibilidade web. Analise as violações encontradas e explique:

VIOLAÇÕES ENCONTRADAS:
${violationsSummary}

Por favor, forneça uma análise detalhada explicando:
1. Por que cada violação é um problema
2. Qual o impacto para usuários com necessidades específicas
3. Como corrigir cada problema

Use Chain of Thought para explicar seu raciocínio.`;

    const response = await llm.invoke(prompt);
    return typeof response.content === "string" 
      ? response.content 
      : String(response.content);
  }
}
