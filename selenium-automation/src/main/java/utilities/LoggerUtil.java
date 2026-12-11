package utilities;

import org.apache.logging.log4j.LogManager;
import org.apache.logging.log4j.Logger;

public final class LoggerUtil {

    private static final Logger LOGGER = LogManager.getLogger("WMSAutomation");

    private LoggerUtil() {
    }

    public static void info(String message) {
        LOGGER.info(message);
    }

    public static void step(String stepMessage) {
        LOGGER.info("[STEP] {}", stepMessage);
    }

    public static void assertion(String assertionMessage) {
        LOGGER.info("[ASSERTION] {}", assertionMessage);
    }

    public static void warn(String message) {
        LOGGER.warn(message);
    }

    public static void error(String message) {
        LOGGER.error(message);
    }

    public static void error(String message, Throwable throwable) {
        LOGGER.error(message, throwable);
    }
}
