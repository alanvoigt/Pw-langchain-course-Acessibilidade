import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Extrai a Accessibility Tree do Playwright
 */
export async function getAccessibilityTree(page: Page): Promise<string> {
  const snapshot = await page.accessibility.snapshot();
  return JSON.stringify(snapshot, null, 2);
}

/**
 * Obtém informações sobre elementos focáveis na página
 */
export async function getFocusableElements(page: Page): Promise<Array<{
  role: string;
  name: string;
  selector: string;
  index: number;
}>> {
  const snapshot = await page.accessibility.snapshot();
  const focusableElements: Array<{
    role: string;
    name: string;
    selector: string;
    index: number;
  }> = [];

  let index = 0;
  const traverse = (node: any, path: string[] = []) => {
    if (!node) return;

    const isFocusable = 
      node.role === "button" ||
      node.role === "link" ||
      node.role === "textbox" ||
      node.role === "checkbox" ||
      node.role === "radio" ||
      node.role === "combobox" ||
      node.role === "menuitem" ||
      node.role === "tab" ||
      node.role === "option" ||
      (node.focused === true);

    if (isFocusable && node.name) {
      focusableElements.push({
        role: node.role || "unknown",
        name: node.name,
        selector: path.join(" > "),
        index: index++
      });
    }

    if (node.children) {
      node.children.forEach((child: any, i: number) => {
        traverse(child, [...path, `${node.role || "element"}[${i}]`]);
      });
    }
  };

  traverse(snapshot);
  return focusableElements;
}

/**
 * Executa análise do Axe-core e retorna violações
 */
export async function runAxeAnalysis(page: Page): Promise<{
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
  passes: number;
  incomplete: number;
}> {
  const axeBuilder = new AxeBuilder({ page });
  const axeResults = await axeBuilder.analyze();

  return {
    violations: (axeResults.violations || []).map((v) => ({
      id: v.id,
      impact: v.impact || "unknown",
      description: v.description,
      help: v.help,
      helpUrl: v.helpUrl,
      nodes: (v.nodes || []).map((n) => ({
        html: n.html || "",
        target: n.target || [],
        failureSummary: n.failureSummary || ""
      }))
    })),
    passes: axeResults.passes?.length || 0,
    incomplete: axeResults.incomplete?.length || 0
  };
}

/**
 * Valida se um aria-label faz sentido no contexto da página
 */
export async function validateAriaLabel(
  page: Page,
  selector: string,
  ariaLabel: string
): Promise<{
  isValid: boolean;
  context: string;
  suggestion?: string;
}> {
  const element = await page.locator(selector).first();
  const visibleText = await element.textContent().catch(() => "");
  const role = await element.getAttribute("role").catch(() => "");
  const html = await element.innerHTML().catch(() => "");
  
  return {
    isValid: ariaLabel.length > 0 && ariaLabel.trim() !== "",
    context: `Elemento: ${role || "sem role"}, Texto visível: "${visibleText}", HTML: ${html.substring(0, 100)}`,
    suggestion: ariaLabel.length === 0 ? "Adicione um aria-label descritivo" : undefined
  };
}
