import { test, expect } from '@playwright/test';

test.describe('SV-2 Tuner Mobile Layout Validation', () => {

    test.beforeEach(async ({ page }) => {
        // Set viewport exactly to the targeted iPhone X size constraint
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto('/');
    });

    test('Main panel should stack into a single column', async ({ page }) => {
        // Wait for the main app container to load
        const mainPanel = page.locator('.main-panel');
        await expect(mainPanel).toBeVisible();

        // Verify grid template is 1fr or we can just verify the bounding boxes of the children stack
        const controlsBox = await page.locator('.controls-section').boundingBox();
        const visBox = await page.locator('.visualization-section').boundingBox();

        // In stacked layout, visualization section starts below controls section
        expect(visBox.y).toBeGreaterThan(controlsBox.y + controlsBox.height - 10);
    });

    test('Educational Drawer should toggle content visibility', async ({ page }) => {
        // Check initial state (visible content)
        const content = page.locator('.educational-content');
        await expect(content).toBeVisible();

        // Toggle collapse
        await page.locator('.drawer-header').click();

        // Check collapsed state (hidden content)
        await expect(content).toBeHidden();

        // Verify the circle is fully visible after collapse
        await expect(page.locator('.circle-wrapper')).toBeVisible();
    });
});
