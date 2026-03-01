import * as fs from "node:fs/promises";
import * as path from "node:path";

export interface AccessibilityTestResult {
  testName: string;
  objective?: string;
  violations: Array<{
    id: string;
    impact: string;
    description: string;
    help: string;
    helpUrl: string;
  }>;
  analysis: string;
  passes: number;
  incomplete: number;
  timestamp: Date;
}

export class AccessibilityReporter {
  private outputDir: string;
  private reportFilename: string;

  constructor(outputDir: string = process.cwd(), reportFilename: string = "accessibility-report.txt") {
    this.outputDir = outputDir;
    this.reportFilename = reportFilename;
  }

  /**
   * Salva o resultado de um teste de acessibilidade
   */
  async saveTestResult(result: AccessibilityTestResult): Promise<string> {
    const reportPath = path.join(this.outputDir, this.reportFilename);
    
    const reportContent = [
      "\n" + "=".repeat(100),
      `TESTE: ${result.testName}`,
      `Data/Hora: ${result.timestamp.toISOString()}`,
      result.objective ? `Objetivo: ${result.objective}` : "",
      "=".repeat(100),
      "",
      `Total de violações: ${result.violations.length}`,
      `Testes passados: ${result.passes}`,
      `Testes incompletos: ${result.incomplete}`,
      "",
      "ANÁLISE DO LLM:",
      "-".repeat(100),
      result.analysis,
      "",
      result.violations.length > 0 ? "VIOLAÇÕES DETALHADAS:" : "",
      result.violations.length > 0 ? "-".repeat(100) : "",
      ...result.violations.map((v, i) => [
        "",
        `${i + 1}. [${v.impact.toUpperCase()}] ${v.id}`,
        `   Descrição: ${v.description}`,
        `   Ajuda: ${v.help}`,
        `   Documentação: ${v.helpUrl}`
      ]).flat(),
      "",
      ""
    ].join("\n");

    await fs.mkdir(path.dirname(reportPath), { recursive: true });
    await fs.appendFile(reportPath, reportContent, "utf8");

    return reportPath;
  }

  /**
   * Gera um relatório resumido em JSON
   */
  async saveJsonReport(result: AccessibilityTestResult): Promise<string> {
    const jsonPath = path.join(this.outputDir, "accessibility-report.json");
    
    const jsonContent = JSON.stringify({
      testName: result.testName,
      objective: result.objective,
      timestamp: result.timestamp.toISOString(),
      violationsCount: result.violations.length,
      violations: result.violations,
      passes: result.passes,
      incomplete: result.incomplete
    }, null, 2);

    await fs.writeFile(jsonPath, jsonContent, "utf8");
    return jsonPath;
  }

  /**
   * Limpa relatórios anteriores
   */
  async clearReports(): Promise<void> {
    const reportPath = path.join(this.outputDir, this.reportFilename);
    const jsonPath = path.join(this.outputDir, "accessibility-report.json");
    
    try {
      await fs.unlink(reportPath);
    } catch {
      // Arquivo não existe, tudo bem
    }
    
    try {
      await fs.unlink(jsonPath);
    } catch {
      // Arquivo não existe, tudo bem
    }
  }
}
