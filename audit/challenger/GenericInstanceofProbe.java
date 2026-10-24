import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

public class GenericInstanceofProbe {
  public static void main(String[] args) {
    Collection<String> values = new ArrayList<String>();
    System.out.println(values instanceof List<String>);
  }
}
