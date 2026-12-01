import java.util.*;

public class BfsLevels {
// snippet:start dsa-bfs-levels
// graph: đỉnh -> danh sách đỉnh kề; trả các tầng tính từ start
static List<List<Integer>> bfsLevels(Map<Integer, List<Integer>> graph, int start, int maxDepth) {
  List<List<Integer>> levels = new ArrayList<>();
  Set<Integer> visited = new HashSet<>();
  Deque<Integer> queue = new ArrayDeque<>();
  visited.add(start);
  queue.offer(start);
  for (int depth = 0; depth <= maxDepth && !queue.isEmpty(); depth++) {
    int size = queue.size();          // số đỉnh của tầng hiện tại
    List<Integer> level = new ArrayList<>(size);
    for (int i = 0; i < size; i++) {
      int node = queue.poll();
      level.add(node);
      for (int next : graph.getOrDefault(node, Collections.emptyList())) {
        if (visited.add(next)) queue.offer(next); // đánh dấu ngay khi đưa vào queue
      }
    }
    levels.add(level);
  }
  return levels;
}
// 1-2, 1-3, 2-4, 3-4, 4-5 (vô hướng) -> [[1], [2, 3], [4], [5]]
// snippet:end

  // Biến thể sai: chỉ đánh dấu khi lấy ra -> cùng một đỉnh có thể vào queue nhiều lần.
  static int maxQueueMarkOnDequeue(Map<Integer, List<Integer>> graph, int start) {
    Set<Integer> visited = new HashSet<>();
    Deque<Integer> queue = new ArrayDeque<>();
    queue.offer(start);
    int max = 1;
    while (!queue.isEmpty()) {
      int node = queue.poll();
      if (!visited.add(node)) continue;
      for (int next : graph.getOrDefault(node, Collections.emptyList())) {
        if (!visited.contains(next)) queue.offer(next);
      }
      max = Math.max(max, queue.size());
    }
    return max;
  }

  static int maxQueueMarkOnEnqueue(Map<Integer, List<Integer>> graph, int start) {
    Set<Integer> visited = new HashSet<>();
    Deque<Integer> queue = new ArrayDeque<>();
    visited.add(start);
    queue.offer(start);
    int max = 1;
    while (!queue.isEmpty()) {
      int node = queue.poll();
      for (int next : graph.getOrDefault(node, Collections.emptyList())) {
        if (visited.add(next)) queue.offer(next);
      }
      max = Math.max(max, queue.size());
    }
    return max;
  }

  static void edge(Map<Integer, List<Integer>> g, int a, int b) {
    g.computeIfAbsent(a, k -> new ArrayList<>()).add(b);
    g.computeIfAbsent(b, k -> new ArrayList<>()).add(a);
  }

  public static void main(String[] args) {
    Map<Integer, List<Integer>> g = new HashMap<>();
    edge(g, 1, 2); edge(g, 1, 3); edge(g, 2, 4); edge(g, 3, 4); edge(g, 4, 5);
    System.out.println("bfsLevels(start=1, maxDepth=10): " + bfsLevels(g, 1, 10));
    System.out.println("bfsLevels(start=1, maxDepth=1):  " + bfsLevels(g, 1, 1));
    System.out.println("isolated start 9: " + bfsLevels(g, 9, 10));

    int n = 1000; // đồ thị đầy đủ K_1000
    Map<Integer, List<Integer>> complete = new HashMap<>();
    for (int i = 0; i < n; i++) {
      List<Integer> adj = new ArrayList<>(n - 1);
      for (int j = 0; j < n; j++) if (j != i) adj.add(j);
      complete.put(i, adj);
    }
    System.out.println("K_" + n + " max queue size, mark on enqueue: " + maxQueueMarkOnEnqueue(complete, 0));
    System.out.println("K_" + n + " max queue size, mark on dequeue: " + maxQueueMarkOnDequeue(complete, 0));
  }
}
