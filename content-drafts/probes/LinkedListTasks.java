import java.util.*;

public class LinkedListTasks {
// snippet:start dsa-reverse
static final class Node {
  int val;
  Node next;
  Node(int val, Node next) { this.val = val; this.next = next; }
}

static Node reverse(Node head) {
  Node prev = null;
  Node curr = head;
  while (curr != null) {
    Node next = curr.next; // giữ phần còn lại trước khi đổi con trỏ
    curr.next = prev;
    prev = curr;
    curr = next;
  }
  return prev; // head mới; rỗng -> null; một node -> chính node đó
}
// 1 -> 2 -> 3 thành 3 -> 2 -> 1; thời gian O(n), bộ nhớ thêm O(1)
// snippet:end

// snippet:start dsa-fast-slow
static Node middle(Node head) {
  Node slow = head, fast = head;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
  }
  return slow; // 1..5 -> 3; 1..4 -> 3 (node giữa thứ hai); rỗng -> null
}

static boolean hasCycle(Node head) { // Floyd
  Node slow = head, fast = head;
  while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true; // so reference, không dùng equals
  }
  return false;
}
// snippet:end

// snippet:start dsa-merge
static Node merge(Node a, Node b) {
  Node dummy = new Node(0, null); // node giả để không xử lý riêng head
  Node tail = dummy;
  while (a != null && b != null) {
    if (a.val <= b.val) { tail.next = a; a = a.next; } // <= giữ ổn định
    else { tail.next = b; b = b.next; }
    tail = tail.next;
  }
  tail.next = (a != null) ? a : b; // nối phần còn lại; đúng cả khi một list rỗng
  return dummy.next;
}
// [1,3,5] + [2,4,6] -> [1,2,3,4,5,6]; [] + [1,3] -> [1,3]; [] + [] -> null
// snippet:end

  // Đệ quy để kiểm chứng nhận định về độ sâu call stack; không nằm trong snippet.
  static Node reverseRecursive(Node head) {
    if (head == null || head.next == null) return head;
    Node rest = reverseRecursive(head.next);
    head.next.next = head;
    head.next = null;
    return rest;
  }

  static Node of(int... values) {
    Node head = null;
    for (int i = values.length - 1; i >= 0; i--) head = new Node(values[i], head);
    return head;
  }

  static String str(Node head) {
    StringJoiner j = new StringJoiner(",", "[", "]");
    for (Node n = head; n != null; n = n.next) j.add(String.valueOf(n.val));
    return j.toString();
  }

  public static void main(String[] args) {
    System.out.println("reverse []=" + str(reverse(of())) + " [1]=" + str(reverse(of(1))) + " [1,2,3]=" + str(reverse(of(1, 2, 3))));
    System.out.println("middle []=" + middle(of()) + " [1]=" + middle(of(1)).val + " [1..4]=" + middle(of(1, 2, 3, 4)).val + " [1..5]=" + middle(of(1, 2, 3, 4, 5)).val);

    Node cyc = of(1, 2, 3);
    cyc.next.next.next = cyc.next; // 3 -> 2 tạo vòng
    Node self = of(1);
    self.next = self;
    System.out.println("hasCycle []=" + hasCycle(of()) + " [1]=" + hasCycle(of(1)) + " [1,2,3]=" + hasCycle(of(1, 2, 3))
        + " 1->2->3->2=" + hasCycle(cyc) + " self-loop=" + hasCycle(self));

    System.out.println("merge [1,3,5]+[2,4,6]=" + str(merge(of(1, 3, 5), of(2, 4, 6))) + " []+[1,3]=" + str(merge(of(), of(1, 3)))
        + " []+[]=" + merge(of(), of()) + " [1,1]+[1]=" + str(merge(of(1, 1), of(1))));
    Node a1 = of(1), b1 = of(1);
    Node merged = merge(a1, b1);
    System.out.println("merge stable (equal values keep list a first): " + (merged == a1 && merged.next == b1));

    int n = 1_000_000;
    int[] big = new int[n];
    for (int i = 0; i < n; i++) big[i] = i;
    Node longList = of(big);
    Node r = reverse(longList);
    System.out.println("iterative reverse of " + n + " nodes ok, new head=" + r.val);
    try {
      reverseRecursive(of(big));
      System.out.println("recursive reverse of " + n + " nodes: completed");
    } catch (StackOverflowError e) {
      System.out.println("recursive reverse of " + n + " nodes: StackOverflowError");
    }
  }
}
