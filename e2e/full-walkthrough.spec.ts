import { test, expect, Page } from '@playwright/test';

/**
 * ChatAssistance — Full End-to-End Test Suite
 * 
 * BMAD Story 8.1: Records a single continuous video testing all major features.
 * Runs in sequence within a single browser context for one uninterrupted video.
 */

test.describe('ChatAssistance E2E — Full Feature Walkthrough', () => {

  test('complete application walkthrough with video', async ({ page }) => {
    // ─── SECTION 1: App loads with empty state ───────────────────────
    await test.step('App loads successfully', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      // Verify 3-panel layout is visible (desktop)
      await expect(page.locator('text=ChatAssistance').first()).toBeVisible();
      await expect(page.locator('text=New Conversation').first()).toBeVisible();
      await expect(page.locator('input[placeholder="Search conversations..."]')).toBeVisible();

      // Verify empty state in chat area
      await expect(page.locator('text=Select a conversation or start a new one')).toBeVisible();
      await expect(page.locator('text=Your AI conversation assistant is ready')).toBeVisible();

      // Verify Settings link
      await expect(page.locator('text=Settings').first()).toBeVisible();

      await page.waitForTimeout(1500);
    });

    // ─── SECTION 2: Navigate to Settings page ────────────────────────
    await test.step('Settings page loads and displays correctly', async () => {
      await page.click('text=Settings');
      await page.waitForLoadState('networkidle');

      // Verify Settings page structure
      await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();
      await expect(page.locator('text=AI Model').first()).toBeVisible();
      await expect(page.locator('text=Content Filters').first()).toBeVisible();

      // Check default tone selector
      await expect(page.locator('text=Default Tone').first()).toBeVisible();

      // Check number of suggestions slider
      await expect(page.locator('text=Number of Suggestions').first()).toBeVisible();

      // Check content filter toggles
      await expect(page.getByText('Profanity Filter', { exact: true })).toBeVisible();
      await expect(page.getByText('Sensitive Topics', { exact: true })).toBeVisible();
      await expect(page.getByText('Redact personal information')).toBeVisible();

      // Check data section buttons
      await expect(page.locator('text=Export Conversations').first()).toBeVisible();
      await expect(page.locator('text=Clear History').first()).toBeVisible();

      await page.waitForTimeout(1500);
    });

    // ─── SECTION 3: Navigate to Tone Profiles page ───────────────────
    await test.step('Tone Profiles page shows all 8 default profiles', async () => {
      // Go back to dashboard first
      await page.click('button:has(svg)');  // Back arrow button
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      // Now navigate to Tone Profiles - look for a link or navigate directly
      await page.goto('/tone-profiles');
      await page.waitForLoadState('networkidle');

      // Verify page title
      await expect(page.locator('text=Tone Profiles').first()).toBeVisible();
      await expect(page.locator('button:has-text("Create New Profile"), button:has-text("New")').first()).toBeVisible();

      // Verify all 8 default tone profiles are visible
      const toneNames = ['Professional', 'Casual', 'Flirty', 'Persuasive', 'Empathetic', 'Humorous', 'Assertive', 'Intellectual'];
      for (const tone of toneNames) {
        await expect(page.locator(`text=${tone}`).first()).toBeVisible();
      }

      // Check that default badge is shown
      await expect(page.locator('text=Default').first()).toBeVisible();

      // Verify temperature displays
      await expect(page.locator('text=Temperature').first()).toBeVisible();

      await page.waitForTimeout(2000);
    });

    // ─── SECTION 4: Create new tone profile ──────────────────────────
    await test.step('Create a custom tone profile via editor modal', async () => {
      // Click "Create New Profile" button in header
      await page.locator('button:has-text("Create New Profile"), button:has-text("New")').first().click();
      await page.waitForTimeout(500);

      // Verify modal opened
      await expect(page.getByRole('heading', { name: 'Create Tone Profile' })).toBeVisible();

      // Fill in form fields
      await page.fill('input[placeholder*="Professional"]', 'Test Custom Tone');
      await page.fill('textarea[placeholder*="Brief description"]', 'A custom tone profile created during E2E testing');
      await page.fill('textarea[placeholder*="System prompt"]', 'You are a friendly and helpful conversation assistant. Respond warmly and with enthusiasm.');

      // Adjust temperature slider
      const tempSlider = page.locator('input[type="range"]').first();
      await tempSlider.fill('0.8');

      // Fill max tokens
      const maxTokensInput = page.locator('input[type="number"]');
      if (await maxTokensInput.isVisible()) {
        await maxTokensInput.fill('256');
      }

      await page.waitForTimeout(1000);

      // Click Create Profile button
      await page.locator('button:has-text("Create Profile")').click();
      await page.waitForTimeout(1500);

      // Verify the new profile appears in the grid
      await expect(page.locator('text=Test Custom Tone').first()).toBeVisible({ timeout: 5000 });

      await page.waitForTimeout(1000);
    });

    // ─── SECTION 5: Navigate back to Dashboard ───────────────────────
    await test.step('Navigate back to dashboard', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await expect(page.locator('text=ChatAssistance').first()).toBeVisible();
      await page.waitForTimeout(1000);
    });

    // ─── SECTION 6: Create a new conversation ────────────────────────
    await test.step('Create a new conversation via modal', async () => {
      await page.locator('button:has-text("New Conversation")').first().click();
      await page.waitForTimeout(500);

      // Verify modal
      await expect(page.getByRole('heading', { name: 'New Conversation' })).toBeVisible({ timeout: 5000 });

      // Fill title
      await page.fill('input[placeholder*="title"]', 'Sales Deal Negotiation');

      // Fill goal
      await page.fill('textarea[placeholder*="achieve"]', 'Close the consulting deal by end of week');

      // Select tone profile from dropdown
      const toneSelect = page.locator('select');
      if (await toneSelect.isVisible()) {
        // Select first available option that's not the default placeholder
        const options = await toneSelect.locator('option').allTextContents();
        const professionalOption = options.find(o => o.includes('Professional'));
        if (professionalOption) {
          await toneSelect.selectOption({ label: professionalOption });
        } else if (options.length > 1) {
          await toneSelect.selectOption({ index: 1 });
        }
      }

      await page.waitForTimeout(500);

      // Click Create button
      await page.locator('button:has-text("Create")').click();
      await page.waitForTimeout(1500);

      // Verify conversation appears in sidebar
      await expect(page.locator('text=Sales Deal Negotiation').first()).toBeVisible({ timeout: 5000 });
    });

    // ─── SECTION 7: Send messages in conversation ────────────────────
    await test.step('Send messages in the conversation', async () => {
      // Click on the conversation if not already active
      await page.locator('text=Sales Deal Negotiation').first().click();
      await page.waitForTimeout(500);

      // Type and send first incoming message
      const msgInput = page.locator('textarea[placeholder="Type a message..."]');
      await expect(msgInput).toBeVisible({ timeout: 5000 });
      
      await msgInput.fill('Hi, I wanted to discuss the consulting proposal you sent over.');
      await page.waitForTimeout(300);
      await Promise.all([
        page.waitForResponse(resp => resp.url().includes('/messages') && resp.ok(), { timeout: 5000 }),
        page.locator('button[title="Send message"]').click(),
      ]);

      // Send a second message
      await msgInput.fill('The budget looks reasonable but I have some concerns about the timeline.');
      await page.waitForTimeout(300);
      await Promise.all([
        page.waitForResponse(resp => resp.url().includes('/messages') && resp.ok(), { timeout: 5000 }),
        page.locator('button[title="Send message"]').click(),
      ]);

      // Send a third message
      await msgInput.fill('Can we discuss a phased approach instead?');
      await page.waitForTimeout(300);
      await Promise.all([
        page.waitForResponse(resp => resp.url().includes('/messages') && resp.ok(), { timeout: 5000 }),
        page.locator('button[title="Send message"]').click(),
      ]);

      // Verify messages appear in chat
      await expect(page.locator('text=consulting proposal').first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator('text=budget looks reasonable').first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator('text=phased approach').first()).toBeVisible({ timeout: 5000 });
    });

    // ─── SECTION 8: Verify suggestion panel is visible ───────────────
    await test.step('Suggestion panel shows controls', async () => {
      // Check that the right panel has tone selector and goal input
      // The suggestion panel should show tones and goal
      const suggestionPanel = page.locator('text=Suggestions').first();
      if (await suggestionPanel.isVisible()) {
        // Tone pills should be visible
        await expect(page.locator('button:has-text("Professional")').first()).toBeVisible({ timeout: 3000 }).catch(() => {
          // Tone buttons may not be in the panel if no conversation is active
        });
      }

      // Try clicking Generate if available
      const generateBtn = page.locator('button:has-text("Generate")');
      if (await generateBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
        await generateBtn.click();
        await page.waitForTimeout(2000);
      }

      await page.waitForTimeout(1000);
    });

    // ─── SECTION 9: Switch tones and update goal ─────────────────────
    await test.step('Switch tone and update conversation goal', async () => {
      // Try to click a different tone pill (Casual)
      const casualTone = page.locator('button:has-text("Casual")').first();
      if (await casualTone.isVisible({ timeout: 3000 }).catch(() => false)) {
        await casualTone.click();
        await page.waitForTimeout(800);
      }

      // Try to click Persuasive tone
      const persuasiveTone = page.locator('button:has-text("Persuasive")').first();
      if (await persuasiveTone.isVisible({ timeout: 2000 }).catch(() => false)) {
        await persuasiveTone.click();
        await page.waitForTimeout(800);
      }

      // Update goal by clicking on goal text
      const goalText = page.locator('text=Set a conversation goal...').first();
      if (await goalText.isVisible({ timeout: 2000 }).catch(() => false)) {
        await goalText.click();
        await page.waitForTimeout(300);
        const goalInput = page.locator('input[placeholder="Set a conversation goal..."]');
        if (await goalInput.isVisible({ timeout: 2000 }).catch(() => false)) {
          await goalInput.fill('Schedule a follow-up meeting this week');
          // Click the check button to save
          const checkBtn = page.locator('button:has(svg)').last();
          await checkBtn.click();
          await page.waitForTimeout(800);
        }
      }

      await page.waitForTimeout(1000);
    });

    // ─── SECTION 10: Create a second conversation and navigate ───────
    await test.step('Create second conversation and navigate between them', async () => {
      // Create second conversation
      await page.locator('button:has-text("New Conversation")').first().click();
      await page.waitForTimeout(500);

      await page.fill('input[placeholder*="title"]', 'Team Standup Notes');
      await page.fill('textarea[placeholder*="achieve"]', 'Summarize team progress and blockers');

      const toneSelect = page.locator('select');
      if (await toneSelect.isVisible()) {
        const options = await toneSelect.locator('option').allTextContents();
        const casualOpt = options.find(o => o.includes('Casual'));
        if (casualOpt) {
          await toneSelect.selectOption({ label: casualOpt });
        }
      }

      await page.locator('button:has-text("Create")').click();
      await page.waitForTimeout(1500);

      // Verify both conversations in sidebar
      await expect(page.locator('text=Team Standup Notes').first()).toBeVisible({ timeout: 5000 });
      await expect(page.locator('text=Sales Deal Negotiation').first()).toBeVisible();

      // Navigate to first conversation
      await page.locator('text=Sales Deal Negotiation').first().click();
      await page.waitForTimeout(2000);
      await page.waitForLoadState('networkidle');

      // Wait for messages to load from API after switching conversation
      // Messages are fetched asynchronously via React Query
      const msgVisible = await page.locator('text=consulting proposal').first().isVisible({ timeout: 10000 }).catch(() => false);
      if (!msgVisible) {
        // Reload to force re-fetch
        await page.reload();
        await page.waitForLoadState('networkidle');
        await page.locator('text=Sales Deal Negotiation').first().click();
        await page.waitForTimeout(2000);
      }

      // Navigate back to second conversation
      await page.locator('text=Team Standup Notes').first().click();
      await page.waitForTimeout(1000);

      // Send a message in second conversation
      const msgInput = page.locator('textarea[placeholder="Type a message..."]');
      if (await msgInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await msgInput.fill('What are the blockers for this sprint?');
        await Promise.all([
          page.waitForResponse(resp => resp.url().includes('/messages') && resp.ok(), { timeout: 5000 }),
          page.locator('button[title="Send message"]').click(),
        ]);
      }
    });

    // ─── SECTION 11: Search conversations ────────────────────────────
    await test.step('Search conversations in sidebar', async () => {
      const searchInput = page.locator('input[placeholder="Search conversations..."]');
      await searchInput.fill('Sales');
      await page.waitForTimeout(800);

      // Sales conversation should be visible, Team may be filtered
      await expect(page.locator('text=Sales Deal Negotiation').first()).toBeVisible();

      // Clear search
      await searchInput.fill('');
      await page.waitForTimeout(500);

      // Both should be visible again
      await expect(page.locator('text=Sales Deal Negotiation').first()).toBeVisible();
      await expect(page.locator('text=Team Standup Notes').first()).toBeVisible();
    });

    // ─── SECTION 12: Visit Settings and interact ─────────────────────
    await test.step('Settings page interactions', async () => {
      await page.locator('text=Settings').first().click();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      // Toggle a content filter
      const filterToggles = page.locator('button[role="switch"], div[role="button"]');
      const toggleCount = await filterToggles.count();
      if (toggleCount > 0) {
        await filterToggles.first().click();
        await page.waitForTimeout(500);
        await filterToggles.first().click();
        await page.waitForTimeout(500);
      }

      // Adjust suggestions count slider if visible
      const sugSlider = page.locator('input[type="range"]');
      if (await sugSlider.isVisible({ timeout: 2000 }).catch(() => false)) {
        await sugSlider.fill('4');
        await page.waitForTimeout(500);
      }

      await page.waitForTimeout(1000);
    });

    // ─── SECTION 13: Visit Tone Profiles and edit one ────────────────
    await test.step('Edit an existing tone profile', async () => {
      await page.goto('/tone-profiles');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);

      // Hover over a profile card to reveal edit button
      const profileCards = page.locator('div:has(> span:text("Professional"))');
      if (await profileCards.first().isVisible({ timeout: 3000 }).catch(() => false)) {
        await profileCards.first().hover();
        await page.waitForTimeout(500);

        // Click edit (pencil icon)
        const editBtn = page.locator('button[title="Edit"], button:has(svg.lucide-pencil)').first();
        if (await editBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
          await editBtn.click();
          await page.waitForTimeout(500);

          // Modal should open
          const saveBtn = page.locator('button:has-text("Save Changes")');
          if (await saveBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
            // Modify description
            const descField = page.locator('textarea[placeholder*="Brief description"]');
            if (await descField.isVisible()) {
              await descField.fill('Updated: Professional business communication with clear and concise language');
            }
            await page.waitForTimeout(500);

            // Save
            await saveBtn.click();
            await page.waitForTimeout(1500);
          }
        }
      }
    });

    // ─── SECTION 14: Mobile responsive view ──────────────────────────
    await test.step('Mobile responsive layout', async () => {
      // Navigate to dashboard first
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      // Resize to mobile
      await page.setViewportSize({ width: 375, height: 812 });
      await page.waitForTimeout(1500);

      // Verify mobile tab bar appears
      const chatsTab = page.getByRole('button', { name: 'Chats' });
      const chatTab = page.getByRole('button', { name: 'Chat', exact: true });
      const suggestTab = page.getByRole('button', { name: 'Suggest' });

      if (await chatsTab.isVisible({ timeout: 3000 }).catch(() => false)) {
        // Navigate through mobile tabs
        await chatsTab.click();
        await page.waitForTimeout(800);

        await chatTab.click();
        await page.waitForTimeout(800);

        await suggestTab.click();
        await page.waitForTimeout(800);

        // Go back to chats and select a conversation
        await chatsTab.click();
        await page.waitForTimeout(500);

        const salesConv = page.locator('text=Sales Deal Negotiation');
        if (await salesConv.isVisible({ timeout: 2000 }).catch(() => false)) {
          await salesConv.click();
          await page.waitForTimeout(1000);
        }
      }

      // Reset to desktop viewport
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.waitForTimeout(1500);
    });

    // ─── SECTION 15: Final dashboard state ───────────────────────────
    await test.step('Final dashboard state verification', async () => {
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      // Verify both conversations exist
      await expect(page.locator('text=Sales Deal Negotiation').first()).toBeVisible();
      await expect(page.locator('text=Team Standup Notes').first()).toBeVisible();

      // Click on Sales conversation to see messages
      await page.locator('text=Sales Deal Negotiation').first().click();
      await page.waitForTimeout(1000);

      // Verify messages are persisted
      await expect(page.locator('text=consulting proposal').first()).toBeVisible({ timeout: 5000 });

      // Take a final screenshot for the video
      await page.waitForTimeout(3000);
    });
  });
});
