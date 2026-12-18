import * as Speech from 'expo-speech';

export function speak(text: string) {
  Speech.stop();
  Speech.speak(text, { language: 'pt-BR', rate: 0.95 });
}

export function stopSpeaking() {
  Speech.stop();
}
