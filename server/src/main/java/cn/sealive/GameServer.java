package cn.sealive;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import java.nio.file.Files;
import java.nio.file.Path;

@SpringBootApplication
public class GameServer {
    public static void main(String[] args) {
        var app = SpringApplication.run(GameServer.class, args);
        if (app.getEnvironment().getProperty("game.launcher", Boolean.class, false)) {
            var file = Path.of("data", "stop-" + ProcessHandle.current().pid());
            Thread watcher = new Thread(() -> {
                try {
                    Files.deleteIfExists(file);
                    while (app.isActive() && !Files.exists(file)) Thread.sleep(500);
                    if (Files.deleteIfExists(file)) app.close();
                } catch (InterruptedException ex) {
                    Thread.currentThread().interrupt();
                } catch (java.io.IOException ex) {
                    System.err.println(ex.getMessage());
                }
            }, "local-stop-monitor");
            watcher.setDaemon(true);
            watcher.start();
        }
    }
}
