import java.util.*;
public class GenericInstanceofInvalid {
  static boolean check(Object value) {
    return value instanceof List<String>;
  }
}
