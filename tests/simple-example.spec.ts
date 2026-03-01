/**
 * Exemplo simples do Agente de Acessibilidade
 * 
 * Este teste demonstra o uso básico do agente para testar acessibilidade
 */

import { test, expect } from "@playwright/test";
import { AccessibilityAgent } from "../src/accessibility/agent/accessibilityAgent";
import { AccessibilityReporter } from "../src/accessibility/reporting/accessibilityReporter";

test("Exemplo simples: Teste de acessibilidade", async ({ page }) => {
  await page.goto("https://example.com");
  
  const agent = new AccessibilityAgent(page);
  const reporter = new AccessibilityReporter();
  
  // Limpa relatórios anteriores
  await reporter.clearReports();
  
  // Executa o teste (sem objetivo específico)
  const result = await agent.testAccessibility();
  
  // Salva o relatório
  await reporter.saveTestResult({
    testName: "Exemplo Simples",
    ...result,
    timestamp: new Date()
  });
  
  // Exibe análise do LLM
  console.log("\n=== ANÁLISE DO LLM ===");
  console.log(result.analysis);
  
  // Verifica se o agente executou
  expect(result.violations).toBeDefined();
  expect(result.analysis).toBeDefined();
  expect(result.analysis.length).toBeGreaterThan(0);
});
