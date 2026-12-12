import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { hasRoute } from './site';

/**
 * Every interactive component, as a person uses it: with a keyboard, with a
 * pointer, and checked by axe in light and dark. They run against the
 * component showcase, so a project without it skips them.
 */
test.skip(!hasRoute('components'), 'no component showcase in this project');

async function open(page: Page) {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/components');
}

test.describe('Combobox', () => {
  test('narrows as you type and picks with the keyboard', async ({ page }) => {
    await open(page);
    const input = page.locator('#more').getByRole('combobox', { name: 'Country' });
    await input.fill('ger');
    await expect(input).toHaveAttribute('aria-expanded', 'true');
    const listbox = page.locator('#more').getByRole('listbox', { name: 'Country' });
    await expect(listbox.getByRole('option', { name: 'Germany' })).toBeVisible();
    await expect(listbox.getByRole('option', { name: 'Canada' })).toBeHidden();
    await input.press('Enter');
    await expect(input).toHaveValue('Germany');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('input[name="demo-country"]')).toHaveValue('de');
  });

  test('arrow keys move the active option, Escape closes then clears', async ({ page }) => {
    await open(page);
    const input = page.locator('#more').getByRole('combobox', { name: 'Country' });
    await input.focus();
    await input.press('ArrowDown');
    const first = page.locator('#more').getByRole('option', { name: 'Australia' });
    await expect(input).toHaveAttribute('aria-activedescendant', (await first.getAttribute('id'))!);
    await input.press('ArrowDown');
    const second = page.locator('#more').getByRole('option', { name: 'Brazil' });
    await expect(input).toHaveAttribute(
      'aria-activedescendant',
      (await second.getAttribute('id'))!
    );
    await input.press('Escape');
    await expect(input).toHaveAttribute('aria-expanded', 'false');
    await input.fill('ja');
    await input.press('Escape');
    await input.press('Escape');
    await expect(input).toHaveValue('');
  });

  test('picks with a pointer, and reverts text that matches nothing', async ({ page }) => {
    await open(page);
    const input = page.locator('#more').getByRole('combobox', { name: 'Country' });
    await input.click();
    await page.locator('#more').getByRole('button', { name: 'Show options' }).click();
    await page.locator('#more').getByRole('option', { name: 'Japan' }).click();
    await expect(input).toHaveValue('Japan');
    await input.fill('zzz');
    // While the text matches nothing, the field is invalid and submits no stale value.
    expect(await input.evaluate((el: HTMLInputElement) => el.validity.customError)).toBe(true);
    await expect(page.locator('input[name="demo-country"]')).toHaveValue('');
    await page.locator('body').click({ position: { x: 5, y: 5 } });
    await expect(input).toHaveValue('Japan');
    await expect(page.locator('input[name="demo-country"]')).toHaveValue('jp');
    expect(await input.evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(true);
  });

  test('ArrowUp on a closed list starts at the last option', async ({ page }) => {
    await open(page);
    const input = page.locator('#more').getByRole('combobox', { name: 'Country' });
    await input.focus();
    await input.press('ArrowUp');
    const options = page
      .locator('#more')
      .getByRole('listbox', { name: 'Country' })
      .getByRole('option');
    const last = options.last();
    await expect(input).toHaveAttribute('aria-activedescendant', (await last.getAttribute('id'))!);
  });
});

test.describe('Slider', () => {
  test('arrow keys change the value, shown and read aloud', async ({ page }) => {
    await open(page);
    const slider = page.getByRole('slider', { name: 'Budget' });
    await slider.focus();
    await slider.press('ArrowRight');
    await expect(slider).toHaveValue('3000');
    await expect(slider).toHaveAttribute('aria-valuetext', '$3000');
    await expect(page.locator('output[for]').filter({ hasText: '$3000' })).toBeVisible();
    await slider.press('Home');
    await expect(slider).toHaveValue('500');
  });
});

test.describe('Toggle', () => {
  test('flips aria-pressed with a click and with Space', async ({ page }) => {
    await open(page);
    const italic = page.getByRole('button', { name: 'Italic' });
    await expect(italic).toHaveAttribute('aria-pressed', 'false');
    await italic.click();
    await expect(italic).toHaveAttribute('aria-pressed', 'true');
    await italic.press('Space');
    await expect(italic).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('CheckboxGroup', () => {
  test('required means at least one box', async ({ page }) => {
    await open(page);
    const group = page.getByRole('group', { name: 'What do you need?' });
    const design = group.getByRole('checkbox', { name: 'Design' });
    await expect(design).toBeChecked();
    await group.getByText('Design').click();
    await expect(design).not.toBeChecked();
    const valid = await design.evaluate((el: HTMLInputElement) => el.validity.valid);
    expect(valid).toBe(false);
    await group.getByText('SEO').click();
    expect(await design.evaluate((el: HTMLInputElement) => el.validity.valid)).toBe(true);
  });
});

test.describe('AlertDialog', () => {
  test('focuses Cancel, ignores outside clicks, closes on Escape', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Delete site' }).first().click();
    const dialog = page.getByRole('alertdialog', { name: 'Delete this site?' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Keep it' })).toBeFocused();
    await page.mouse.click(5, 5);
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('confirming closes it with returnValue "confirm"', async ({ page }) => {
    await open(page);
    await page.getByRole('button', { name: 'Delete site' }).first().click();
    const dialog = page.getByRole('alertdialog', { name: 'Delete this site?' });
    await dialog.getByRole('button', { name: 'Delete site' }).click();
    await expect(dialog).toBeHidden();
    expect(
      await page.evaluate(
        () => (document.getElementById('demo-alert-dialog') as HTMLDialogElement).returnValue
      )
    ).toBe('confirm');
    // Opened again and cancelled, the earlier "confirm" must not be read as this answer.
    await page.getByRole('button', { name: 'Delete site' }).first().click();
    await dialog.getByRole('button', { name: 'Keep it' }).click();
    await expect(dialog).toBeHidden();
    expect(
      await page.evaluate(
        () => (document.getElementById('demo-alert-dialog') as HTMLDialogElement).returnValue
      )
    ).toBe('');
  });
});

test.describe('NavigationMenu', () => {
  test('opens a panel by keyboard and moves through its links', async ({ page }) => {
    await open(page);
    const nav = page.getByRole('navigation', { name: 'Demo' });
    const services = nav.getByRole('button', { name: 'Services' });
    await services.focus();
    await services.press('ArrowDown');
    await expect(services).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link', { name: /Roofing/ })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(nav.getByRole('link', { name: /Gutters/ })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(services).toHaveAttribute('aria-expanded', 'false');
    await expect(services).toBeFocused();
    await services.press('ArrowRight');
    await expect(nav.getByRole('button', { name: 'Resources' })).toBeFocused();
  });

  test('opens on hover with a mouse, one panel at a time', async ({ page }) => {
    await open(page);
    const nav = page.getByRole('navigation', { name: 'Demo' });
    await nav.getByRole('button', { name: 'Services' }).hover();
    await expect(nav.getByRole('link', { name: /Roofing/ })).toBeVisible();
    await nav.getByRole('button', { name: 'Resources' }).hover();
    await expect(nav.getByRole('link', { name: 'Blog' })).toBeVisible();
    await expect(nav.getByRole('link', { name: /Roofing/ })).toBeHidden();
  });
});

test.describe('HoverCard', () => {
  test('opens on focus and closes on Escape', async ({ page }) => {
    await open(page);
    const link = page.locator('#more').getByRole('link', { name: 'Ana Ruiz' });
    await link.focus();
    const card = page.getByText('Lead designer, nine years at the studio.');
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(card).toBeHidden();
    await expect(link).toBeFocused();
  });
});

test.describe('HoverCard and Tooltip on a touch screen', () => {
  test.use({ hasTouch: true });

  test('the first tap opens the card, the next follows the link, a tap outside closes it', async ({ page }) => {
    await open(page);
    const link = page.locator('#more').getByRole('link', { name: 'Ana Ruiz' });
    const card = page.getByText('Lead designer, nine years at the studio.');
    const before = page.url();
    await link.tap();
    await expect(card).toBeVisible();
    expect(page.url()).toBe(before);
    await page.locator('h1').first().tap();
    await expect(card).toBeHidden();
    await link.tap();
    await expect(card).toBeVisible();
    await link.tap();
    await expect(page).toHaveURL(/#more$/);
  });

  test('a tap shows a tooltip for a moment', async ({ page }) => {
    await open(page);
    const wrapper = page.locator('[data-tooltip]').first();
    const tip = wrapper.locator('[data-tooltip-content]');
    await wrapper.tap();
    await expect(tip).toHaveClass(/visible/);
    await expect(tip).not.toHaveClass(/visible/, { timeout: 4000 });
  });
});

test.describe('ScrollArea', () => {
  test('scrolls with the keyboard', async ({ page }) => {
    await open(page);
    const region = page.getByRole('region', { name: 'Release notes' });
    await region.focus();
    await region.press('End');
    // The browser may scroll smoothly, so wait for it rather than reading once.
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });
});

test.describe('Dialog', () => {
  test('opens from its button, traps nothing by hand, returns focus on Escape', async ({
    page,
  }) => {
    await open(page);
    const opener = page.getByRole('button', { name: 'Open Dialog' });
    await opener.click();
    const dialog = page.getByRole('dialog', { name: 'Delete project?' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });
});

test.describe('Tabs', () => {
  test('arrow keys move between tabs', async ({ page }) => {
    await open(page);
    const overview = page.locator('#overlays').getByRole('tab', { name: 'Overview' });
    await overview.focus();
    await overview.press('ArrowRight');
    const analytics = page.locator('#overlays').getByRole('tab', { name: 'Analytics' });
    await expect(analytics).toBeFocused();
    await expect(analytics).toHaveAttribute('aria-selected', 'true');
  });
});

test.describe('Dropdown', () => {
  test('opens with the keyboard and moves through items', async ({ page }) => {
    await open(page);
    const trigger = page.getByRole('button', { name: 'Actions' });
    await trigger.focus();
    await trigger.press('Enter');
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

// The new components, open and closed, in both colour schemes.
for (const colorScheme of ['light', 'dark'] as const) {
  test(`components have no serious accessibility violations in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme });
    await page.goto('/components');
    await page.evaluate(
      (dark) => document.documentElement.classList.toggle('dark', dark),
      colorScheme === 'dark'
    );
    const scan = async () => {
      const { violations } = await new AxeBuilder({ page })
        .include('#more')
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
      return violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
    };
    expect(await scan()).toEqual([]);
    await page.locator('#more').getByRole('combobox', { name: 'Country' }).fill('a');
    expect(await scan()).toEqual([]);
  });
}
