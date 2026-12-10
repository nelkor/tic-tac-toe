import { expect, test, type Page } from '@playwright/test';

async function openGame(page: Page, randomValue = 0.1) {
  await page.addInitScript((value) => {
    Math.random = () => value;
  }, randomValue);
  await page.goto('/');
}

async function playMoves(page: Page, indices: number[]) {
  for (const index of indices) {
    await page.getByTestId(`cell-${index}`).click();
  }
}

for (const [randomValue, player, turn] of [
  [0.1, 'X', 'Ходят крестики'],
  [0.9, 'O', 'Ходят нолики'],
] as const) {
  test(`a new game randomly starts with ${player}`, async ({ page }, testInfo) => {
    await openGame(page, randomValue);

    await expect(page.locator('[data-testid^="cell-"]')).toHaveCount(64);
    await expect(page.getByTestId('cell-0')).toBeDisabled();
    if (player === 'X') {
      await page.screenshot({ path: testInfo.outputPath('desktop-start.png'), fullPage: true });
    }
    await page.getByRole('button', { name: 'Начать игру', exact: true }).click();

    await expect(page.getByTestId('game-status')).toContainText(turn);
    await expect(page.getByTestId('cell-0')).toBeEnabled();
    await page.getByTestId('cell-0').click();
    await expect(page.getByTestId('cell-0')).toHaveAttribute('data-player', player);
    if (player === 'X') {
      await page.screenshot({ path: testInfo.outputPath('desktop-playing.png'), fullPage: true });
    }
  });
}

test('players alternate moves and occupied cells cannot change the turn', async ({ page }) => {
  await openGame(page);
  await page.getByRole('button', { name: 'Начать игру', exact: true }).click();

  await page.getByTestId('cell-0').click();
  await expect(page.getByTestId('cell-0')).toHaveAttribute('data-player', 'X');
  await expect(page.getByTestId('cell-0')).toBeDisabled();
  await expect(page.getByTestId('game-status')).toContainText('Ходят нолики');

  // A disabled cell also ignores a synthetic click from another input source.
  await page.getByTestId('cell-0').dispatchEvent('click');
  await expect(page.getByTestId('cell-0')).toHaveAttribute('data-player', 'X');
  await expect(page.getByTestId('game-status')).toContainText('Ходят нолики');

  await page.getByTestId('cell-8').click();
  await expect(page.getByTestId('cell-8')).toHaveAttribute('data-player', 'O');
  await expect(page.getByTestId('game-status')).toContainText('Ходят крестики');
});

test('four in a row announces the winner, locks the board and allows a fresh game', async ({ page }, testInfo) => {
  await openGame(page);
  await page.getByRole('button', { name: 'Начать игру', exact: true }).click();
  await playMoves(page, [0, 8, 1, 9, 2, 10, 3]);

  await expect(page.getByTestId('game-status')).toContainText('Крестики победили!');
  await expect(page.locator('[data-testid^="cell-"]:enabled')).toHaveCount(0);
  await expect(page.locator('[data-winning="true"]')).toHaveCount(4);
  await page.getByTestId('cell-63').dispatchEvent('click');
  await expect(page.getByTestId('cell-63')).not.toHaveAttribute('data-player', /[XO]/);
  await page.screenshot({ path: testInfo.outputPath('desktop-win.png'), fullPage: true });

  await page.evaluate(() => {
    Math.random = () => 0.9;
  });
  await page.getByRole('button', { name: 'Новая игра', exact: true }).click();

  await expect(page.locator('[data-testid^="cell-"]:enabled')).toHaveCount(64);
  await expect(page.locator('[data-testid^="cell-"][data-player="X"], [data-testid^="cell-"][data-player="O"]')).toHaveCount(0);
  await expect(page.locator('[data-winning="true"]')).toHaveCount(0);
  await expect(page.getByTestId('game-status')).toContainText('Ходят нолики');
});

test('noughts can also win when randomly chosen to start', async ({ page }) => {
  await openGame(page, 0.9);
  await page.getByRole('button', { name: 'Начать игру', exact: true }).click();
  await playMoves(page, [0, 8, 1, 9, 2, 10, 3]);

  await expect(page.getByTestId('game-status')).toContainText('Нолики победили!');
  await expect(page.locator('[data-winning="true"]')).toHaveCount(4);
  await expect(page.getByRole('button', { name: 'Новая игра', exact: true })).toBeVisible();
});

test('a full board without four in a row ends in a draw', async ({ page }) => {
  await openGame(page);
  await page.getByRole('button', { name: 'Начать игру', exact: true }).click();

  const moves: { X: number[]; O: number[] } = { X: [], O: [] };
  for (let index = 0; index < 64; index += 1) {
    const row = Math.floor(index / 8);
    const column = index % 8;
    const player = (row + Math.floor(column / 2)) % 2 === 0 ? 'X' : 'O';
    moves[player].push(index);
  }
  for (let index = 0; index < moves.X.length; index += 1) {
    await playMoves(page, [moves.X[index]!, moves.O[index]!]);
  }

  await expect(page.getByTestId('game-status')).toContainText('Ничья!');
  await expect(page.locator('[data-testid^="cell-"]:enabled')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Новая игра', exact: true })).toBeVisible();
});

test('the game can be started and played with a keyboard', async ({ page }) => {
  await openGame(page);
  await page.getByRole('button', { name: 'Начать игру', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cell-0')).toBeEnabled();

  await page.getByTestId('cell-0').focus();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('cell-0')).toHaveAttribute('data-player', 'X');
  await expect(page.getByTestId('cell-0')).toHaveAccessibleName('Строка 1, столбец 1: крестик');
});

test('the board fits a narrow mobile screen and accepts taps', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openGame(page, 0.9);
  await page.screenshot({ path: testInfo.outputPath('mobile-start.png'), fullPage: true });
  await page.getByRole('button', { name: 'Начать игру', exact: true }).click();
  await page.getByTestId('cell-63').click();

  await expect(page.getByTestId('cell-63')).toHaveAttribute('data-player', 'O');
  const dimensions = await page.evaluate(() => ({
    viewport: window.innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
  await page.screenshot({ path: testInfo.outputPath('mobile-playing.png'), fullPage: true });
});
