import type { Page } from "@playwright/test";

/**
 * Navega pela página usando apenas o teclado
 */
export class KeyboardNavigator {
  constructor(private page: Page) {}

  /**
   * Pressiona uma tecla específica
   */
  async pressKey(key: string): Promise<void> {
    await this.page.keyboard.press(key);
    // Aguarda um pouco para a página processar
    await this.page.waitForTimeout(100);
  }

  /**
   * Navega para o próximo elemento focável usando Tab
   */
  async tabToNext(): Promise<{
    focused: boolean;
    elementInfo?: {
      role: string;
      name: string;
      tagName: string;
    };
  }> {
    await this.pressKey("Tab");
    
    const focusedElement = await this.page.evaluate(() => {
      const active = document.activeElement;
      if (!active) return null;
      
      return {
        role: active.getAttribute("role") || active.tagName.toLowerCase(),
        name: (active as HTMLElement).innerText?.substring(0, 50) || 
              active.getAttribute("aria-label") || 
              active.getAttribute("title") || 
              "",
        tagName: active.tagName.toLowerCase()
      };
    });

    return {
      focused: focusedElement !== null,
      elementInfo: focusedElement || undefined
    };
  }

  /**
   * Navega para o elemento anterior usando Shift+Tab
   */
  async tabToPrevious(): Promise<{
    focused: boolean;
    elementInfo?: {
      role: string;
      name: string;
      tagName: string;
    };
  }> {
    await this.pressKey("Shift+Tab");
    
    const focusedElement = await this.page.evaluate(() => {
      const active = document.activeElement;
      if (!active) return null;
      
      return {
        role: active.getAttribute("role") || active.tagName.toLowerCase(),
        name: (active as HTMLElement).innerText?.substring(0, 50) || 
              active.getAttribute("aria-label") || 
              active.getAttribute("title") || 
              "",
        tagName: active.tagName.toLowerCase()
      };
    });

    return {
      focused: focusedElement !== null,
      elementInfo: focusedElement || undefined
    };
  }

  /**
   * Pressiona Enter no elemento atual
   */
  async pressEnter(): Promise<void> {
    await this.pressKey("Enter");
  }

  /**
   * Pressiona Escape
   */
  async pressEscape(): Promise<void> {
    await this.pressKey("Escape");
  }

  /**
   * Pressiona setas direcionais
   */
  async pressArrow(direction: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight"): Promise<void> {
    await this.pressKey(direction);
  }

  /**
   * Obtém informações sobre o elemento atualmente focado
   */
  async getFocusedElementInfo(): Promise<{
    role: string;
    name: string;
    tagName: string;
    ariaLabel?: string;
    ariaDescribedBy?: string;
    isVisible: boolean;
  } | null> {
    return await this.page.evaluate(() => {
      const active = document.activeElement;
      if (!active) return null;

      const rect = active.getBoundingClientRect();
      const isVisible = rect.width > 0 && rect.height > 0;

      return {
        role: active.getAttribute("role") || active.tagName.toLowerCase(),
        name: (active as HTMLElement).innerText?.substring(0, 100) || 
              active.getAttribute("aria-label") || 
              active.getAttribute("title") || 
              "",
        tagName: active.tagName.toLowerCase(),
        ariaLabel: active.getAttribute("aria-label") || undefined,
        ariaDescribedBy: active.getAttribute("aria-describedby") || undefined,
        isVisible
      };
    });
  }

  /**
   * Verifica se é possível navegar pela página apenas com o teclado
   */
  async canNavigateWithKeyboard(): Promise<{
    canNavigate: boolean;
    focusableCount: number;
    issues: string[];
  }> {
    const focusableElements = await this.page.evaluate(() => {
      const focusable = document.querySelectorAll(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]'
      );
      return Array.from(focusable).map((el, i) => ({
        index: i,
        tagName: el.tagName.toLowerCase(),
        role: el.getAttribute("role") || "",
        ariaLabel: el.getAttribute("aria-label") || "",
        text: (el as HTMLElement).innerText?.substring(0, 50) || "",
        tabIndex: el.getAttribute("tabindex") || ""
      }));
    });

    const issues: string[] = [];
    
    // Verifica elementos sem rótulos acessíveis
    focusableElements.forEach((el, i) => {
      if (!el.ariaLabel && !el.text && el.tagName !== "input") {
        issues.push(`Elemento ${i} (${el.tagName}) não tem rótulo acessível`);
      }
    });

    return {
      canNavigate: focusableElements.length > 0,
      focusableCount: focusableElements.length,
      issues
    };
  }
}
