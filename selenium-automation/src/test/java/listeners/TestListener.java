package listeners;

import base.BaseTest;
import com.aventstack.extentreports.ExtentReports;
import com.aventstack.extentreports.ExtentTest;
import com.aventstack.extentreports.MediaEntityBuilder;
import com.aventstack.extentreports.Status;
import com.aventstack.extentreports.markuputils.MarkupHelper;
import com.aventstack.extentreports.reporter.ExtentSparkReporter;
import com.aventstack.extentreports.reporter.configuration.Theme;
import org.openqa.selenium.WebDriver;
import org.testng.ITestContext;
import org.testng.ITestListener;
import org.testng.ITestResult;
import utilities.ConfigReader;
import utilities.LoggerUtil;
import utilities.ScreenshotUtil;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.text.SimpleDateFormat;
import java.util.Date;

public class TestListener implements ITestListener {

    private static ExtentReports extent;
    private static final ThreadLocal<ExtentTest> TEST_NODE = new ThreadLocal<>();

    private static synchronized ExtentReports getExtentInstance() {
        if (extent == null) {
            try {
                Files.createDirectories(Paths.get("reports"));
            } catch (IOException e) {
                throw new RuntimeException("Unable to create reports directory", e);
            }

            String timestamp = new SimpleDateFormat("yyyyMMdd_HHmmss").format(new Date());
            String reportPath = "reports/WMS_ExtentReport_" + timestamp + ".html";

            ExtentSparkReporter spark = new ExtentSparkReporter(reportPath);
            spark.config().setTheme(Theme.STANDARD);
            spark.config().setDocumentTitle("ApexWMS - Automated Test Execution Report");
            spark.config().setReportName("Warehouse Management System (Selenium + TestNG)");
            spark.config().setTimeStampFormat("yyyy-MM-dd HH:mm:ss");

            extent = new ExtentReports();
            extent.attachReporter(spark);
            extent.setSystemInfo("Application", "ApexWMS (Warehouse Management System)");
            extent.setSystemInfo("Base URL", ConfigReader.getAppUrl());
            extent.setSystemInfo("Browser", ConfigReader.getBrowser() + (ConfigReader.isHeadless() ? " (Headless)" : ""));
            extent.setSystemInfo("OS", System.getProperty("os.name"));
            extent.setSystemInfo("Java Version", System.getProperty("java.version"));
            extent.setSystemInfo("Framework", "Selenium WebDriver + TestNG + POM");

            LoggerUtil.info("Initialized Extent Report at: " + reportPath);
        }
        return extent;
    }

    public static void logTestMetadata(
            String testCaseId,
            String description,
            String preconditions,
            String expectedResult
    ) {
        LoggerUtil.info(String.format("Test Case: %s | %s", testCaseId, description));
        LoggerUtil.info("Preconditions: " + preconditions);
        LoggerUtil.info("Expected Result: " + expectedResult);

        ExtentTest test = TEST_NODE.get();
        if (test != null) {
            String[][] tableData = {
                    {"Test Case ID", testCaseId},
                    {"Description", description},
                    {"Preconditions", preconditions},
                    {"Expected Result", expectedResult}
            };
            test.info(MarkupHelper.createTable(tableData));
        }
    }

    public static void logStep(String stepDescription) {
        LoggerUtil.step(stepDescription);
        ExtentTest test = TEST_NODE.get();
        if (test != null) {
            test.log(Status.INFO, "Step: " + stepDescription);
        }
    }

    public static void logAssertion(String assertionDescription) {
        LoggerUtil.assertion(assertionDescription);
        ExtentTest test = TEST_NODE.get();
        if (test != null) {
            test.log(Status.PASS, "Assertion Verified: " + assertionDescription);
        }
    }

    public static void logActualResult(String actualResult) {
        LoggerUtil.info("Actual Result: " + actualResult);
        ExtentTest test = TEST_NODE.get();
        if (test != null) {
            test.log(Status.INFO, "Actual Result: " + actualResult);
        }
    }

    @Override
    public void onStart(ITestContext context) {
        LoggerUtil.info("==========================================================");
        LoggerUtil.info("Test Execution Started: " + context.getName());
        LoggerUtil.info("==========================================================");
        getExtentInstance();
    }

    @Override
    public void onTestStart(ITestResult result) {
        String testName = result.getMethod().getMethodName();
        String description = result.getMethod().getDescription();
        String displayName = (description != null && !description.isBlank())
                ? description
                : testName;

        ExtentTest extentTest = getExtentInstance().createTest(displayName);
        TEST_NODE.set(extentTest);
        LoggerUtil.info("--- Starting Test: " + displayName + " ---");
    }

    @Override
    public void onTestSuccess(ITestResult result) {
        ExtentTest test = TEST_NODE.get();
        long durationMs = result.getEndMillis() - result.getStartMillis();
        LoggerUtil.info("TEST PASSED: " + result.getMethod().getMethodName() + " (" + durationMs + " ms)");
        if (test != null) {
            test.log(Status.PASS, "Test execution passed in " + durationMs + " ms.");
        }
        TEST_NODE.remove();
    }

    @Override
    public void onTestFailure(ITestResult result) {
        ExtentTest test = TEST_NODE.get();
        String testName = result.getMethod().getMethodName();
        Throwable throwable = result.getThrowable();

        LoggerUtil.error("TEST FAILED: " + testName, throwable);

        WebDriver driver = null;
        if (result.getInstance() instanceof BaseTest baseTest) {
            driver = baseTest.getDriver();
        }

        String screenshotPath = ScreenshotUtil.captureScreenshot(driver, testName);
        if (test != null) {
            test.log(Status.FAIL, "Actual Result: Test failed — " + (throwable != null ? throwable.getMessage() : "Assertion failed"));
            if (throwable != null) {
                test.fail(throwable);
            }
            if (screenshotPath != null) {
                test.fail(
                        "Failure Screenshot",
                        MediaEntityBuilder.createScreenCaptureFromPath(screenshotPath).build()
                );
            }
        }
        TEST_NODE.remove();
    }

    @Override
    public void onTestSkipped(ITestResult result) {
        ExtentTest test = TEST_NODE.get();
        LoggerUtil.warn("TEST SKIPPED: " + result.getMethod().getMethodName());
        if (test != null) {
            test.log(Status.SKIP, "Test skipped: " + (result.getThrowable() != null ? result.getThrowable().getMessage() : ""));
        }
        TEST_NODE.remove();
    }

    @Override
    public void onFinish(ITestContext context) {
        if (extent != null) {
            extent.flush();
        }
        LoggerUtil.info("==========================================================");
        LoggerUtil.info("Test Execution Finished: " + context.getName()
                + " | Passed: " + context.getPassedTests().size()
                + " | Failed: " + context.getFailedTests().size()
                + " | Skipped: " + context.getSkippedTests().size());
        LoggerUtil.info("==========================================================");
    }
}
