// No navegador, chama a voz do sistema direto, ainda dentro do toque no botão.
// O Safari do iPhone só deixa falar se a fala começar no mesmo toque; qualquer espera
// antes (como carregar a lista de vozes) faz ele ignorar o pedido em silêncio.

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === 'pt-BR') ?? voices.find((v) => v.lang?.toLowerCase().startsWith('pt'));
}

export function speak(text: string) {
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
  if (!synth) return;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'pt-BR';
  u.rate = 0.95;
  const voice = pickVoice();
  if (voice) u.voice = voice;
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel();
}
