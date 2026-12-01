import java.lang.reflect.Modifier;
import java.util.*;
import java.util.concurrent.*;

// Probe cho các nhận định hành vi trong chương dsa-stack-queue (JDK 21).
public class StackQueueBasics {
  static String attempt(Runnable r) {
    try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getClass().getSimpleName(); }
  }

  public static void main(String[] args) throws Exception {
    // 1. ArrayDeque làm stack (LIFO) và queue (FIFO)
    Deque<Integer> stack = new ArrayDeque<>();
    stack.push(1); stack.push(2); stack.push(3);
    System.out.println("ArrayDeque as stack pop order: " + stack.pop() + "," + stack.pop() + "," + stack.pop());
    Deque<Integer> queue = new ArrayDeque<>();
    queue.offer(1); queue.offer(2); queue.offer(3);
    System.out.println("ArrayDeque as queue poll order: " + queue.poll() + "," + queue.poll() + "," + queue.poll());

    // 2. Null bị cấm trong ArrayDeque
    Deque<Integer> d = new ArrayDeque<>();
    System.out.println("ArrayDeque.push(null): " + attempt(() -> d.push(null)));
    System.out.println("ArrayDeque.offer(null): " + attempt(() -> d.offer(null)));

    // 3. Deque rỗng: nhóm ném exception vs nhóm trả giá trị đặc biệt
    System.out.println("empty pop(): " + attempt(d::pop) + ", removeFirst(): " + attempt(d::removeFirst) + ", element(): " + attempt(d::element));
    System.out.println("empty poll(): " + d.poll() + ", peek(): " + d.peek() + ", pollLast(): " + d.pollLast());

    // 4. Stack là lớp con của Vector, method đồng bộ
    System.out.println("Stack superclass: " + Stack.class.getSuperclass().getName());
    System.out.println("Stack.pop synchronized: " + Modifier.isSynchronized(Stack.class.getMethod("pop").getModifiers())
        + ", Stack.peek synchronized: " + Modifier.isSynchronized(Stack.class.getMethod("peek").getModifiers())
        + ", Vector.addElement synchronized: " + Modifier.isSynchronized(Vector.class.getMethod("addElement", Object.class).getModifiers()));

    // 5. Khác biệt thứ tự duyệt khi thay Stack bằng ArrayDeque
    Stack<Integer> legacy = new Stack<>();
    legacy.push(1); legacy.push(2); legacy.push(3);
    Deque<Integer> modern = new ArrayDeque<>();
    modern.push(1); modern.push(2); modern.push(3);
    System.out.println("iterate Stack: " + legacy + " | iterate ArrayDeque(push): " + modern);
    System.out.println("Stack exposes Vector API, legacy.get(0) = " + legacy.get(0) + " (bottom element)");

    // 6. PriorityQueue: head nhỏ nhất, iterator không theo thứ tự sort
    PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 1, 4, 2, 3));
    System.out.println("PriorityQueue iteration (toString): " + pq);
    StringBuilder polled = new StringBuilder();
    while (!pq.isEmpty()) polled.append(pq.poll()).append(' ');
    System.out.println("PriorityQueue poll order: " + polled.toString().trim());
    System.out.println("PriorityQueue.offer(null): " + attempt(() -> new PriorityQueue<Integer>().offer(null)));

    // 7. LinkedList cho null: poll() trả null nhưng chưa chắc queue rỗng
    Queue<Integer> linked = new LinkedList<>();
    linked.offer(null);
    System.out.println("LinkedList after offer(null): poll()=" + linked.poll() + " size-before-poll-was=1, now size=" + linked.size());

    // 8. BlockingQueue: LinkedBlockingQueue mặc định gần như không giới hạn; ArrayBlockingQueue có giới hạn
    System.out.println("new LinkedBlockingQueue<>().remainingCapacity() == Integer.MAX_VALUE: "
        + (new LinkedBlockingQueue<Integer>().remainingCapacity() == Integer.MAX_VALUE));
    BlockingQueue<Integer> bounded = new ArrayBlockingQueue<>(2);
    System.out.println("ArrayBlockingQueue(2) offer x3: " + bounded.offer(1) + "," + bounded.offer(2) + "," + bounded.offer(3)
        + "; offer with timeout: " + bounded.offer(4, 10, TimeUnit.MILLISECONDS));
    System.out.println("ArrayBlockingQueue add when full: " + attempt(() -> bounded.add(5)));
  }
}
