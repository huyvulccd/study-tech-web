import java.lang.reflect.Field;
import java.util.*;
import java.util.concurrent.*;
import java.util.stream.*;

// Kiểm các điểm thiếu điều kiện được nêu trong báo cáo (chạy trên JDK 21).
public class GapProbe {
  static int tableLength(HashMap<?, ?> m) throws Exception {
    Field f = HashMap.class.getDeclaredField("table");
    f.setAccessible(true);
    Object[] t = (Object[]) f.get(m);
    return t == null ? 0 : t.length;
  }

  public static void main(String[] args) throws Exception {
    // 1) HashMap(n) vẫn resize khi put đủ n phần tử; newHashMap(n) (Java 19+) thì không.
    HashMap<Integer, Integer> a = new HashMap<>(100);
    a.put(-1, -1);
    System.out.println("new HashMap<>(100): table after 1st put=" + tableLength(a));
    for (int i = 0; i < 100; i++) a.put(i, i);
    HashMap<Integer, Integer> b = HashMap.newHashMap(100);
    b.put(-1, -1);
    int bInitial = tableLength(b);
    for (int i = 0; i < 100; i++) b.put(i, i);
    System.out.println("new HashMap<>(100) after 100 puts: table=" + tableLength(a));
    System.out.println("HashMap.newHashMap(100): table after 1st put=" + bInitial + ", after 100 puts=" + tableLength(b));

    // 2) count() có thể bỏ qua peek (Java 9+ cho phép).
    List<String> l = Arrays.asList("A", "B", "C", "D");
    int[] peeks = {0};
    long c = l.stream().peek(x -> peeks[0]++).count();
    System.out.println("count=" + c + ", peek calls=" + peeks[0]);

    // 3) Null: List.of / List.copyOf / Stream.toList / Collectors.toList / Collectors.toMap
    try { List.of("a", null); } catch (NullPointerException e) { System.out.println("List.of(null) -> NPE"); }
    try { List.of("a").contains(null); System.out.println("List.of.contains(null) -> ok"); } catch (NullPointerException e) { System.out.println("List.of(..).contains(null) -> NPE"); }
    List<String> withNull = Stream.of("a", null).toList();
    System.out.println("Stream.toList with null -> " + withNull);
    try { List.copyOf(withNull); } catch (NullPointerException e) { System.out.println("List.copyOf(list with null) -> NPE"); }
    try {
      Map<String, String> m = Stream.of("k").collect(Collectors.toMap(k -> k, k -> null));
      System.out.println("toMap null value -> " + m);
    } catch (NullPointerException e) { System.out.println("Collectors.toMap value null -> NPE"); }

    // 4) execute vs submit: exception đi đâu.
    ExecutorService pool = Executors.newSingleThreadExecutor();
    Thread.setDefaultUncaughtExceptionHandler((t, e) -> System.out.println("execute -> uncaught handler: " + e.getMessage()));
    pool.execute(() -> { throw new IllegalStateException("boom-execute"); });
    Future<?> f = pool.submit(() -> { throw new IllegalStateException("boom-submit"); });
    Thread.sleep(300);
    System.out.println("submit -> nothing printed until get(); isDone=" + f.isDone());
    try { f.get(); } catch (ExecutionException e) { System.out.println("submit -> get(): ExecutionException cause=" + e.getCause().getMessage()); }
    pool.shutdown();
    pool.awaitTermination(1, TimeUnit.SECONDS);

    // 5) CompletableFuture.cancel(true) không interrupt task đang chạy.
    CountDownLatch started = new CountDownLatch(1);
    boolean[] interrupted = {false};
    CountDownLatch finished = new CountDownLatch(1);
    CompletableFuture<Void> cf = CompletableFuture.runAsync(() -> {
      started.countDown();
      long end = System.nanoTime() + 500_000_000L;
      while (System.nanoTime() < end) { if (Thread.currentThread().isInterrupted()) { interrupted[0] = true; break; } }
      finished.countDown();
    });
    started.await();
    cf.cancel(true);
    finished.await();
    System.out.println("CompletableFuture.cancel(true): isCancelled=" + cf.isCancelled() + ", task saw interrupt=" + interrupted[0]);

    // 6) Thread.stop trên JDK 21
    Thread t = new Thread(() -> {});
    try { t.stop(); } catch (UnsupportedOperationException e) { System.out.println("Thread.stop -> UnsupportedOperationException"); }
  }
}
