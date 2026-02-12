import { test, expect } from '@playwright/test';
import { join } from 'path';
import { saveResultToFile, handleApiResponse, locators } from '../pages/reusableFunctions';

const path = require('path');

const testDataPath = join(__dirname, '../../data/textToImageData.json');
const testData = JSON.parse(require('fs').readFileSync(testDataPath, 'utf-8'));

testData.forEach((data, index) => {
  test.use({ storageState: 'auth.json' });

  const { model, aspectRatio, resolution } = data;

  test(`FairGen Video Generation | Data Set ${index + 1} ${model}, ${aspectRatio}, ${resolution}`, async ({ page }) => {
    const resultsFile = path.join(__dirname, '../../reports/result.json');
    let statusCode, responseBody, responseTimeMs;

    try {
      await page.goto('https://saagas.ai/', { waitUntil: 'networkidle' });

    
      await page.waitForTimeout(5000);
      // Check if the 'Sign In' button is visible and click on it
      const signInButton = page.locator(locators.signInButton);
      if (await signInButton.isVisible()) {
        await signInButton.click();
        console.log("🔑 'Sign In' button clicked.");
      }

      await page.click(locators.menuButton);
      await page.click(locators.menuButton);
      await page.click('//div[@role="menuitem"][3]');

      await page.click(locators.modelDropdown);
      await page.click(`//p[text()='Text To Image']/..//p[text()="${model}"]`);

      await page.waitForTimeout(2000);

      if (aspectRatio) {
        await page.click(locators.aspectRationoDropdown);
        await page.click(`//li[@role="option"]//span[text()='${aspectRatio}']`);
      } else {
        console.warn('⚠️ aspectRatio is null, skipping dropdown selection.');
      }

      if (resolution) {
        await page.click(locators.resolutionDropdown);
        await page.click(`//li[@role="option"]//span[text()='${resolution}']`);
      } else {
        console.warn('⚠️ Resolution is null, skipping dropdown selection.');
      }
      
      await page.fill('//textarea[@id="generate-image"]', `A cinematic wide-angle view of a modern futuristic city at sunrise, soft golden light reflecting on glass buildings, people walking naturally on clean streets, realistic environment, smooth camera perspective, ultra-detailed, natural colors, high dynamic range, professional photography style, sharp focus, depth of field, minimal noise, balanced composition.`);

      await page.click(locators.arrowButton);

      const start = Date.now();
      const apiResponse = await handleApiResponse(page, start,"/images");

      statusCode = apiResponse.statusCode;
      responseBody = apiResponse.responseBody;
      responseTimeMs = apiResponse.responseTimeMs;

      console.log(`🎯 API URL      : ${apiResponse.url}`);
      console.log(`📡 Status Code  : ${statusCode}`);
      console.log(`📩 Response Body: ${responseBody}`);
      console.log(`⏱ Response Time: ${responseTimeMs} ms`);
    } catch (error) {
      console.error('❌ Test case failed:', error);
    } finally {
      const newResult = {
        modelname: model,
        resolution: resolution || 'N/A', // Assign 'N/A' if resolution is null
        aspectRatio: aspectRatio || 'N/A', // Assign 'N/A' if aspectRatio is null
        status: statusCode || 'Error',
        message: responseBody || 'No response',
        time: responseTimeMs || 'N/A',
      };

      saveResultToFile(resultsFile, newResult);
    }
  });
});