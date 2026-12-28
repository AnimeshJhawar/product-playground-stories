import { useRef, useState } from "react";
import { applyActions, parseOrder, type BillLine } from "./parseOrder";

export const EXAMPLES = ["do Crocin aur ek Dolo", "3 ORS, one Vicks", "Crocin hata do"];

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

// Speech recognition is not in every browser (and not in TypeScript's DOM types).
type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: { 0: { 0: { transcript: string } } } }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};
const RecognitionCtor: (new () => Recognition) | undefined =
  typeof window === "undefined"
    ? undefined
    : (window as unknown as Record<string, new () => Recognition>).SpeechRecognition ??
      (window as unknown as Record<string, new () => Recognition>).webkitSpeechRecognition;

export function useCounter() {
  const [bill, setBill] = useState<BillLine[]>([]);
  const [text, setText] = useState("");
  const [heard, setHeard] = useState<{ said: string; note: string } | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<Recognition | null>(null);

  const total = bill.reduce((sum, line) => sum + line.qty * line.item.rate, 0);

  const take = (said: string) => {
    const order = said.trim();
    if (!order) return;
    const actions = parseOrder(order);
    if (actions.length === 0) {
      setHeard({ said: order, note: "No medicine from the shelf in that. Try Crocin, Dolo, ORS or Vicks." });
      return;
    }
    setBill((current) => applyActions(current, actions));
    const note = actions
      .map((action) =>
        action.type === "clear"
          ? "Started a new bill"
          : action.type === "remove"
            ? `Took off ${action.item.name}`
            : `Added ${action.qty} × ${action.item.name}`,
      )
      .join(", ");
    setHeard({ said: order, note });
    setText("");
    if (navigator.vibrate) navigator.vibrate(8);
  };

  const toggleMic = () => {
    if (!RecognitionCtor) return;
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    const recognition = new RecognitionCtor();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => take(event.results[0][0].transcript);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      setHeard({ said: "", note: "Could not use the microphone. Type the order instead." });
    };
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  return { bill, total, text, setText, heard, listening, take, toggleMic, micAvailable: !!RecognitionCtor };
}
