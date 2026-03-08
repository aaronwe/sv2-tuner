import { test, expect } from '@playwright/test';

test.describe('SV-2 Tuner Layout Bounds Validation', () => {

    test.beforeEach(async ({ page }) => {
        // Set viewport exactly to the targeted 1080p height constraint
        await page.setViewportSize({ width: 1280, height: 1000 });
        await page.goto('/');
    });

    test('Application should fit completely within a 1000px height window without scrolling', async ({ page }) => {
        // Wait for the main app container to load
        const appContainer = page.locator('.app-container');
        await expect(appContainer).toBeVisible();

        // 1. Check physical height property of the container
        const box = await appContainer.boundingBox();
        expect(box).not.toBeNull();

        // We expect the app to have enough padding/margins to sit comfortably under 1000px
        // Ideally under ~960px to account for standard browser chrome and user margins
        expect(box.height).toBeLessThanOrEqual(980);

        // 2. Check that the document body itself does not require vertical scrolling
        const scrollStatus = await page.evaluate(() => {
            return {
                scrollHeight: document.body.scrollHeight,
                clientHeight: document.documentElement.clientHeight,
                hasOverflow: document.body.scrollHeight > document.documentElement.clientHeight
            };
        });

        expect(scrollStatus.hasOverflow).toBe(false);
    });

    test('Application layout should remain within bounds when changing to a tuning with long educational text', async ({ page }) => {
        // Wait for load
        await expect(page.locator('.app-container')).toBeVisible();

        // Change tuning to something with a longer description (e.g. 1/4_comma or werckmeister)
        await page.locator('select#tuning').selectOption('werckmeister_iii');

        // Re-verify the box height
        const box = await page.locator('.app-container').boundingBox();
        expect(box.height).toBeLessThanOrEqual(980);

        // The document body MUST NOT overflow/scroll
        const hasOverflow = await page.evaluate(() => document.body.scrollHeight > document.documentElement.clientHeight);
        expect(hasOverflow).toBe(false);

        // However, the internal drawer container MAY scroll
        const drawerScrolls = await page.evaluate(() => {
            const drawer = document.querySelector('.drawer-container');
            if (!drawer) return false;
            return drawer.scrollHeight > drawer.clientHeight;
        });

        // Depending on screen width `drawerScrolls` might be true or false.
        // The critical assertion is the `hasOverflow` false above.
    });
});
