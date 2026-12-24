import { trackById } from '../tracks.js';
import CodeMission from './CodeMission.jsx';

const mission = {
  id: 'java-playground', kind: 'free', title: 'Java playground',
  task: 'Write any Java you like and run it. Nothing is checked, and your code is saved in this browser.\n\nTry this:\n- print the total of the list\n- keep only amounts above 40\n- break it on purpose and read the error',
  starter: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> amounts = List.of(38, 42, 120, 25);
        for (int a : amounts) {
            System.out.println("Payment: " + a + " lei");
        }
    }
}`,
};
export default function Playground() {
  return <article className="mission-page"><div className="crumbs"><a href="#/java">☕ Java</a></div><h2>{mission.title}</h2><CodeMission mission={mission} track={trackById('java')} /></article>;
}
