const fs = require('fs');
const path = require('path');

// Helper function to save results to JSON file
export const saveResultToFile = (resultsFile, newResult) => {
  let existingResults = [];

  if (fs.existsSync(resultsFile)) {
    const fileData = fs.readFileSync(resultsFile, 'utf-8');
    if (fileData) {
      const parsedData = JSON.parse(fileData);
      existingResults = Array.isArray(parsedData) ? parsedData : [parsedData];
    }
  }

  existingResults.push(newResult);

  try {
    fs.writeFileSync(
      resultsFile,
      JSON.stringify(existingResults, null, 2)
    );
    console.log(`✅ Data successfully saved to ${resultsFile}`);
  } catch (error) {
    console.error(`❌ Failed to save data to ${resultsFile}:`, error);
  }
};

// Helper function to handle API response
export const handleApiResponse = async (page, start,endpoint) => {
  const response = await page.waitForResponse(async (resp) => {
    if (resp.url().includes(endpoint) && resp.request().method() === 'POST') {
      const statusCode = resp.status();
      const responseBody = await resp.text();
      console.log(`📡 Status Code  : ${statusCode}`);
      console.log(`📩 Response Body: ${responseBody}`);
      return true;
    }
    return false;
  }, { timeout: 400000 });

  const endTime = Date.now();
  const responseTimeMs = ((endTime - start) / 1000).toFixed(2);

  return {
    statusCode: response.status(),
    responseBody: await response.text(),
    responseTimeMs,
    url: response.url(),
  };
};

// Locators
export const locators = {
  signInButton: "//button[text()='Sign In']",
  closePupPu: "//*[@data-testid='CancelRoundedIcon']/..",
  menuButton: "//p[text()='Menu']/preceding-sibling::button",
  videoTab: '//button[@role="tab" and normalize-space()="Video"]',
  modelDropdown: '//p[text()="Model"]/../..//div[2]/p',
  durationDropdown: '//p[normalize-space()="Duration"]/../following-sibling::div//div[@role="combobox"]',
  aspectRationoDropdown: '//p[normalize-space()="Aspect Ratio"]/../following-sibling::div//div[@role="combobox"]',
  resolutionDropdown: '//p[normalize-space()="Resolution"]/../following-sibling::div//div[@role="combobox"]',
  arrowButton: '//img[@alt="arrow"]/..',
  videoSuccessMessage: 'text=Video generated successfully',
};