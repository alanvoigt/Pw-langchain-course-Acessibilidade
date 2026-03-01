/**
 * Exemplo de uso do Agente QA de Acessibilidade Dinâmica
 * 
 * Este exemplo demonstra como usar o agente para testar acessibilidade
 * de forma dinâmica, simulando um usuário que navega apenas com teclado.
 */

import { chromium } from "playwright";
import { AccessibilityAgent } from "../src/accessibility/agent/accessibilityAgent";
import { AccessibilityReporter } from "../src/accessibility/reporting/accessibilityReporter";
import * as dotenv from "dotenv";

dotenv.config();

async function main() {
  console.log("🚀 Iniciando teste de acessibilidade dinâmica...\n");

  // Inicia o navegador
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  try {
    // Navega para a página de teste
    const testUrl = process.env.TEST_URL || "https://example.com";
    console.log(`📍 Navegando para: ${testUrl}`);
    await page.goto(testUrl);

    // Cria o agente de acessibilidade
    const agent = new AccessibilityAgent(page);
    const reporter = new AccessibilityReporter();

    // Limpa relatórios anteriores
    await reporter.clearReports();

    // Define o objetivo do teste
    const objective = `
      Objetivo: Testar navegação por teclado na página
      
      Tarefas:
      1. Extrair a árvore de acessibilidade
      2. Identificar elementos focáveis
      3. Navegar pela página usando apenas Tab e Enter
      4. Executar análise do Axe-core para detectar problemas
      5. Validar se os elementos têm rótulos acessíveis apropriados
      6. Gerar relatório explicando problemas encontrados usando Chain of Thought
    `;

    console.log("🎯 Objetivo do teste:");
    console.log(objective);
    console.log("\n" + "=".repeat(80) + "\n");

    // Executa o teste
    console.log("🤖 Agente iniciando análise...\n");
    const result = await agent.testAccessibility(objective);

    // Salva os relatórios
    const reportPath = await reporter.saveTestResult({
      testName: "Exemplo de Teste de Acessibilidade",
      objective,
      ...result,
      timestamp: new Date()
    });

    await reporter.saveJsonReport({
      testName: "Exemplo de Teste de Acessibilidade",
      objective,
      ...result,
      timestamp: new Date()
    });

    // Exibe resultados
    console.log("\n" + "=".repeat(80));
    console.log("📊 RESULTADOS DO TESTE");
    console.log("=".repeat(80));
    console.log(`✅ Sucesso: ${result.success ? "Sim" : "Não"}`);
    console.log(`📝 Passos executados: ${result.thoughtChain.length}`);
    console.log(`⚠️  Violações encontradas: ${result.violations.length}`);
    console.log(`📄 Relatório salvo em: ${reportPath}`);

    if (result.violations.length > 0) {
      console.log("\n🚨 VIOLAÇÕES DE ACESSIBILIDADE:");
      result.violations.forEach((v, i) => {
        console.log(`\n${i + 1}. [${v.impact.toUpperCase()}] ${v.id}`);
        console.log(`   Descrição: ${v.description}`);
        console.log(`   Por que é problema: ${v.reasoning}`);
      });
    }

    console.log("\n" + "=".repeat(80));
    console.log("🔗 CHAIN OF THOUGHT - Análise Detalhada");
    console.log("=".repeat(80));
    result.thoughtChain.forEach((thought, index) => {
      console.log(`\n📌 Passo ${thought.step}: ${thought.action}`);
      console.log(`   💭 Raciocínio: ${thought.reasoning}`);
      console.log(`   📋 Resultado: ${thought.result.substring(0, 150)}...`);
      if (thought.accessibilityIssues && thought.accessibilityIssues.length > 0) {
        console.log(`   ⚠️  Problemas: ${thought.accessibilityIssues.join(", ")}`);
      }
    });

    console.log("\n" + "=".repeat(80));
    console.log("📄 RELATÓRIO COMPLETO");
    console.log("=".repeat(80));
    console.log(result.finalReport);

  } catch (error) {
    console.error("❌ Erro durante o teste:", error);
    throw error;
  } finally {
    await browser.close();
  }
}

// Executa o exemplo
if (require.main === module) {
  main().catch(console.error);
}

export { main };
