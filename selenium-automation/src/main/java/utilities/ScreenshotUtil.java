package utilities;

import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.text.SimpleDateFormat;
import java.util.Date;

public final class ScreenshotUtil {

    private static final String SCREENSHOT_DIR = "screenshots";

    private ScreenshotUtil() {
    }

    /**
     * Captures a PNG screenshot and returns the relative path from reports/ directory
     * so Extent Reports links work both locally and in CI artifacts.
     */
    public static String captureScreenshot(WebDriver driver, String testName) {
        if (driver == null) {
            return null;
        }
        try {
            Path dirPath = Paths.get(SCREENSHOT_DIR);
            Files.createDirectories(dirPath);

            String safeName = testName.replaceAll("[^a-zA-Z0-9_-]", "_");
            String timestamp = new SimpleDateFormat("yyyyMMdd_HHmmss_SSS").format(new Date());
            String fileName = safeName + "_" + timestamp + ".png";
            Path targetPath = dirPath.resolve(fileName);

            Path sourcePath = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE).toPath();
            Files.copy(sourcePath, targetPath, StandardCopyOption.REPLACE_EXISTING);

            LoggerUtil.info("Captured failure screenshot: " + targetPath.toAbsolutePath());
            return "../" + SCREENSHOT_DIR + "/" + fileName;
        } catch (IOException e) {
            LoggerUtil.error("Failed to save failure screenshot for " + testName, e);
            return null;
        }
    }
}
