/*
import { test, expect } from "@playwright/test";
import { AccessibilityAgent } from "../src/accessibility/agent/accessibilityAgent";
import { AccessibilityReporter } from "../src/accessibility/reporting/accessibilityReporter";

test.describe("Agente QA de Acessibilidade", () => {
  test("Teste básico de acessibilidade", async ({ page }) => {
    await page.goto("https://example.com");
    
    const agent = new AccessibilityAgent(page);
    const reporter = new AccessibilityReporter();
    
    await reporter.clearReports();
    
    const result = await agent.testAccessibility();
    
    // Salva o relatório
    await reporter.saveTestResult({
      testName: "Teste básico - example.com",
      ...result,
      timestamp: new Date()
    });
    
    await reporter.saveJsonReport({
      testName: "Teste básico - example.com",
      ...result,
      timestamp: new Date()
    });
    
    // Exibe análise do LLM
    console.log("\n=== ANÁLISE DO LLM ===");
    console.log(result.analysis);
    
    // Verifica se o teste executou corretamente
    expect(result.violations).toBeDefined();
    expect(result.analysis).toBeDefined();
    expect(typeof result.analysis).toBe("string");
  });

  test("Teste com objetivo específico", async ({ page }) => {
    await page.goto("https://example.com");
    
    const agent = new AccessibilityAgent(page);
    const reporter = new AccessibilityReporter();
    
    const objective = "Verificar se a página é acessível para usuários que navegam apenas com teclado";
    
    const result = await agent.testAccessibility(objective);
    
    await reporter.saveTestResult({
      testName: "Teste com objetivo específico",
      objective,
      ...result,
      timestamp: new Date()
    });
    
    console.log("\n=== ANÁLISE DO LLM ===");
    console.log(result.analysis);
    
    expect(result.violations).toBeDefined();
    expect(result.analysis).toBeDefined();
    expect(result.analysis.length).toBeGreaterThan(0);
  });

  test("Teste: Detectar problemas de acessibilidade com Axe-core", async ({ page }) => {
    // Página com problemas intencionais de acessibilidade
    await page.setContent(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Página com Problemas de Acessibilidade</title>
      </head>
      <body>
        <img src="logo.png"> <!-- Sem alt text -->
        <button onclick="doSomething()">Clique</button> <!-- Sem aria-label descritivo -->
        <div onclick="submit()" role="button">Enviar</div> <!-- Botão semântico incorreto -->
        <input type="text" id="input1"> <!-- Sem label associado -->
        <a href="#" style="color: #ccc;">Link com baixo contraste</a>
      </body>
      </html>
    `);
    
    const agent = new AccessibilityAgent(page);
    const reporter = new AccessibilityReporter();
    
    const objective = "Identifique todos os problemas de acessibilidade nesta página";
    
    const result = await agent.testAccessibility(objective);
    
    await reporter.saveTestResult({
      testName: "Detecção de problemas com Axe-core",
      objective,
      ...result,
      timestamp: new Date()
    });
    
    // O agente deve encontrar várias violações
    console.log(`\nTotal de violações encontradas: ${result.violations.length}`);
    console.log("\n=== ANÁLISE DO LLM ===");
    console.log(result.analysis);
    
    expect(result.violations.length).toBeGreaterThan(0);
    expect(result.analysis.length).toBeGreaterThan(0);
  });
});
*/