import java.io.BufferedReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

// Chạy nguyên văn các code example trong content/java.js (bọc trong method để compile).
public class ExamplesProbe {
  // values-equality example
  static void change(List<String> names) {
    names.add("B");
    names = new ArrayList<>();
    names.add("C");
  }

  public static void main(String[] args) throws Exception {
    List<String> names = new ArrayList<>(List.of("A")); // List.of: Java 9+
    change(names);
    System.out.println("values-equality: " + names); // [A, B]

    // executors example
    ThreadPoolExecutor pool = new ThreadPoolExecutor(
        4, 8, 30, TimeUnit.SECONDS,
        new ArrayBlockingQueue<>(100),
        new ThreadPoolExecutor.AbortPolicy());
    try {
      Future<Integer> result = pool.submit(() -> 21 * 2);
      System.out.println("executors: " + result.get(1, TimeUnit.SECONDS));
    } finally {
      pool.shutdown();
    }

    // exceptions-resources example
    Path path = Files.createTempFile("probe", ".csv");
    Files.writeString(path, "a,b\nc,d\n");
    int lines = 0;
    try (BufferedReader reader = Files.newBufferedReader(path, StandardCharsets.UTF_8)) {
      String line;
      while ((line = reader.readLine()) != null) {
        lines++;
      }
    }
    Files.delete(path);
    System.out.println("exceptions-resources lines: " + lines);

    // streams example
    long total = Arrays.asList(10L, 20L, -5L).stream()
        .filter(amount -> amount > 0)
        .mapToLong(Long::longValue)
        .sum();
    System.out.println("streams: " + total); // 30

    // optional example
    Optional<String> value = Optional.of("cached");
    AtomicInteger loads = new AtomicInteger();
    String first = value.orElse("db-" + loads.incrementAndGet());
    String second = value.orElseGet(() -> "db-" + loads.incrementAndGet());
    System.out.println("optional: " + first + "/" + second + "/" + loads.get()); // cached/cached/1
  }
}
