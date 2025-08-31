import Landing from "./pages/Landing";
import RecaptchaManager from "./lib/RecaptchaManager";
import { FirebaseInitializer } from "./lib/FirebaseInitializer";
import { FirebaseAuthDebugger } from "./lib/FirebaseAuthDebugger";

export default function App() {
  return (
    <FirebaseInitializer>
      <>
        <Landing />
        <RecaptchaManager />
        <FirebaseAuthDebugger />
      </>
    </FirebaseInitializer>
  );
}

