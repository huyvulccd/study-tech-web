import java.util.*;
public class GenericInstanceofValid {
  public static void main(String[] args) {
    Collection<String> items = new ArrayList<>(List.of("A"));
    System.out.println(items instanceof List<String>);
  }
}
