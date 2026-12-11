package utilities;

import java.io.IOException;
import java.io.InputStream;
import java.util.Properties;

public final class ConfigReader {

    private static final Properties PROPERTIES = new Properties();

    static {
        try (InputStream input = ConfigReader.class.getClassLoader().getResourceAsStream("config.properties")) {
            if (input == null) {
                throw new IllegalStateException("config.properties not found on classpath.");
            }
            PROPERTIES.load(input);
        } catch (IOException e) {
            throw new RuntimeException("Failed to load config.properties", e);
        }
    }

    private ConfigReader() {
    }

    public static String get(String key) {
        String sysOverride = System.getProperty(key);
        if (sysOverride != null && !sysOverride.isBlank()) {
            return sysOverride.trim();
        }
        return PROPERTIES.getProperty(key, "").trim();
    }

    public static String getAppUrl() {
        return get("app.url");
    }

    public static String getApiUrl() {
        return get("api.url");
    }

    public static String getBrowser() {
        return get("browser");
    }

    public static boolean isHeadless() {
        return Boolean.parseBoolean(get("headless"));
    }

    public static int getExplicitWaitSeconds() {
        return Integer.parseInt(get("explicit.wait.seconds"));
    }

    public static String getDemoEmail() {
        return get("demo.email");
    }

    public static String getDemoPassword() {
        return get("demo.password");
    }
}
