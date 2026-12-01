import java.util.*;

// Snippet giữa các marker phải trùng nguyên văn example.code trong java-dsa.js.
public class ValidParentheses {
// snippet:start dsa-valid-parentheses
// Giả sử chuỗi chỉ gồm ()[]{}
static boolean isValid(String s) {
  Deque<Character> stack = new ArrayDeque<>();
  for (char c : s.toCharArray()) {
    if (c == '(') stack.push(')');
    else if (c == '[') stack.push(']');
    else if (c == '{') stack.push('}');
    else if (stack.isEmpty() || stack.pop() != c) return false;
  }
  return stack.isEmpty();
}
// isValid("{[()]}") -> true; isValid("([)]") -> false
// isValid("((") -> false; isValid(")") -> false; isValid("") -> true
// snippet:end

  public static void main(String[] args) {
    String[] inputs = {"{[()]}", "([)]", "((", ")", "", "()[]{}", "(]"};
    for (String in : inputs) System.out.println("isValid(\"" + in + "\") -> " + isValid(in));
  }
}
