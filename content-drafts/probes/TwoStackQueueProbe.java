import java.util.*;

// snippet:start dsa-two-stack-queue
class TwoStackQueue<E> {
  private final Deque<E> in = new ArrayDeque<>();  // stack nhận phần tử mới
  private final Deque<E> out = new ArrayDeque<>(); // stack trả phần tử cũ nhất

  void offer(E e) { in.push(e); } // O(1); ArrayDeque không nhận null

  E poll() {
    if (out.isEmpty()) {            // chỉ đổ khi out đã rỗng
      while (!in.isEmpty()) out.push(in.pop());
    }
    return out.poll();              // null khi cả hai đều rỗng
  }
}
// offer 1, offer 2, poll -> 1, offer 3, poll -> 2, poll -> 3, poll -> null
// snippet:end

// Bản có đếm số lần chuyển phần tử để kiểm chứng amortized O(1); không nằm trong snippet.
class CountingTwoStackQueue<E> {
  final Deque<E> in = new ArrayDeque<>();
  final Deque<E> out = new ArrayDeque<>();
  long moves = 0;
  void offer(E e) { in.push(e); }
  E poll() {
    if (out.isEmpty()) {
      while (!in.isEmpty()) { out.push(in.pop()); moves++; }
    }
    return out.poll();
  }
}

public class TwoStackQueueProbe {
  public static void main(String[] args) {
    TwoStackQueue<Integer> q = new TwoStackQueue<>();
    q.offer(1); q.offer(2);
    System.out.print("sequence: poll=" + q.poll());
    q.offer(3);
    System.out.println(", poll=" + q.poll() + ", poll=" + q.poll() + ", poll=" + q.poll());

    Random random = new Random(42);
    TwoStackQueue<Integer> mine = new TwoStackQueue<>();
    CountingTwoStackQueue<Integer> counted = new CountingTwoStackQueue<>();
    Deque<Integer> reference = new ArrayDeque<>();
    int ops = 200_000, offers = 0;
    boolean same = true;
    for (int i = 0; i < ops; i++) {
      if (random.nextInt(3) < 2) { mine.offer(i); counted.offer(i); reference.offer(i); offers++; }
      else {
        Integer a = mine.poll(), b = reference.poll();
        counted.poll();
        if (!Objects.equals(a, b)) { same = false; break; }
      }
    }
    System.out.println("random " + ops + " ops match ArrayDeque FIFO reference: " + same);
    System.out.println("offers=" + offers + ", total in->out moves=" + counted.moves + " (each element moved at most once: " + (counted.moves <= offers) + ")");
  }
}
