import type { Page } from "@playwright/test";

// Tests that assert an exact file must not depend on Chrome's recent network history.
export function connection(page: Page, effectiveType = "3g", downlink = .85, saveData = false) {
  return page.addInitScript(value => {
    Object.defineProperty(navigator, "connection", { value, configurable: true });
  }, { effectiveType, downlink, saveData });
}
