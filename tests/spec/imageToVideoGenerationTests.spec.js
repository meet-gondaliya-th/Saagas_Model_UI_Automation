import { test, expect } from "@playwright/test";
import { join } from "path";
import {
  saveResultToFile,
  handleApiResponse,
  locators,
} from "../pages/reusableFunctions";

const path = require("path");

const testDataPath = join(__dirname, "../../data/imageToVideoData.json");
const testData = JSON.parse(require("fs").readFileSync(testDataPath, "utf-8"));

testData.forEach((data, index) => {
  test.use({ storageState: "auth.json" });

  const { model, duration, resolution } = data;

  test(`FairGen Video Generation | Data Set ${index + 1} ${model}, ${duration}, ${resolution}`, async ({
    page,
  }) => {
    const resultsFile = path.join(__dirname, "../../reports/result.json");
    let statusCode, responseBody, responseTimeMs;

    try {
      await page.goto("https://saagas.ai/", { waitUntil: "networkidle" });

      await page.waitForTimeout(5000);
      // Check if the 'Sign In' button is visible and click on it
      const signInButton = page.locator(locators.signInButton);
      if (await signInButton.isVisible()) {
        await signInButton.click();
        console.log("🔑 'Sign In' button clicked.");
      }

      // Check which element is visible first: menuButton or CancelRoundedIcon
      const menuButtonLocator = page.locator(locators.menuButton);
      const cancelIconLocator = page.locator(
        "//*[@data-testid='CancelRoundedIcon']/..",
      );

      if (await cancelIconLocator.isVisible()) {
        await cancelIconLocator.click();
        console.log("🔑 'Cancel plan' button clicked.");
      }

      await page.click(locators.menuButton);
      await page.click(
        '//span[text()="AI Studio"]/ancestor::div[@role="menuitem"]',
      );
      await page.click(locators.videoTab);

      await page.click(locators.modelDropdown);
      await page.click(`//p[text()='Image To Video']/..//p[text()="${model}"]`);

      await page.waitForTimeout(2000);

      await page.click(locators.durationDropdown);
      await page.click(`//li[@role="option"]//span[text()='${duration}']`);

      await page.click(locators.resolutionDropdown);
      await page.click(`//li[@role="option"]//span[text()='${resolution}']`);

      const filePath = path.resolve(
        __dirname,
        "../../data/fixtures/images.jpg",
      );
      if (!require("fs").existsSync(filePath)) {
        throw new Error(`File not found at path: ${filePath}`);
      }
      await page.setInputFiles('input[type="file"]', filePath);

      await page.waitForTimeout(5000);
      await page.locator("//img[@alt='Uploaded image']").isVisible();
      console.log("📂 Image uploaded for 'Image To Video' model.");

      await page.fill(
        '//textarea[@id="generate-image"]',
        `Generate a cinematic video using this model duration ${duration} and resolution ${resolution}`,
      );

      await page.click(locators.arrowButton);

      const start = Date.now();
      const apiResponse = await handleApiResponse(page, start, "/videos");

      statusCode = apiResponse.statusCode;
      responseBody = apiResponse.responseBody;
      responseTimeMs = apiResponse.responseTimeMs;

      console.log(`🎯 API URL      : ${apiResponse.url}`);
      console.log(`📡 Status Code  : ${statusCode}`);
      console.log(`📩 Response Body: ${responseBody}`);
      console.log(`⏱ Response Time: ${responseTimeMs} ms`);

      await expect(page.locator(locators.videoSuccessMessage)).toBeVisible();
    } catch (error) {
      console.error("❌ Test case failed:", error);
    } finally {
      const newResult = {
        modelname: model,
        duration: duration,
        resolution: resolution,
        status: statusCode || "Error",
        message: responseBody || "No response",
        time: responseTimeMs || "N/A",
      };

      saveResultToFile(resultsFile, newResult);
    }
  });
});
