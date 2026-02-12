# Saagas_AI

This project uses [Playwright](https://playwright.dev/) for automated testing of the Saagas web application.

## Project Structure

- `auth.json` — Authentication state for tests
- `package.json` — Project dependencies and scripts
- `playwright.config.ts` — Playwright configuration
- `data/` — Test data and fixtures
- `google-user-data/` — Chrome user data for browser context
- `playwright-report/` — Test reports
- `reports/` — Test result outputs
- `test-results/` — Individual test run results
- `tests/` — Test scripts and reusable functions

## Setup

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Add authentication setup:**
   - Run the authentication setup script to generate `auth.json`:

     ```bash
     node ./tests/auth.setup.js
     ```

   - After running this command, a browser window will open. Manually log in to the Saagas portal in that window. Once login is successful, the authentication state will be saved to `auth.json` for use in other tests.

3. **Run tests:**

   ```bash
   npx playwright test
   ```

4. **View reports:**
   - After running tests, open `playwright-report/index.html` for a detailed report.

## Key Files

- `tests/spec/textToVideoGenerationTests.spec.js` — Main test suite for text-to-video generation
- `tests/pages/reusableFunctions.js` — Shared functions and locators

## Customization

- Update test data in `data/textToVideoData.json` as needed.
- Adjust locators in `reusableFunctions.js` for UI changes.

## Notes

- Make sure authentication and browser data are up-to-date for reliable test runs.
- Test results are saved in `reports/result.json`.
