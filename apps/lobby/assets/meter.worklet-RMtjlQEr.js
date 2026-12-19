// Счётчик уровня для шлюза «голосом» и проверки задержки. Звук не меняет и ничего не выдаёт:
// стоит сбоку от микрофона, в путь отправки не входит.
// Каждые ~10 мс (или windowMs из processorOptions) шлёт: end — кадр конца окна, n — длина окна, rms, peak и peakFrame — кадр самого громкого отсчёта.
// Время идёт по кадрам аудио, поэтому работает и в свёрнутом окне (таймеры там замедляются, сообщения — нет).
class LobbyMeter extends AudioWorkletProcessor {
  constructor(options) {
    super();
    // Окно 10 мс по умолчанию (проверка задержки); шлюзу «голосом» хватает 20 мс — вдвое меньше сообщений в главный поток.
    const ms = options && options.processorOptions && options.processorOptions.windowMs;
    this.win = Math.round((sampleRate * (ms > 0 ? ms : 10)) / 1000);
    this.n = 0;
    this.sum = 0;
    this.peak = 0;
    this.peakFrame = 0;
  }

  process(inputs) {
    const ch = inputs[0] && inputs[0][0];
    if (!ch) return true;
    for (let i = 0; i < ch.length; i++) {
      const v = ch[i];
      this.sum += v * v;
      const a = v < 0 ? -v : v;
      if (a > this.peak) {
        this.peak = a;
        this.peakFrame = currentFrame + i;
      }
    }
    this.n += ch.length;
    if (this.n >= this.win) {
      this.port.postMessage({
        end: currentFrame + ch.length,
        n: this.n,
        rms: Math.sqrt(this.sum / this.n),
        peak: this.peak,
        peakFrame: this.peakFrame,
      });
      this.n = 0;
      this.sum = 0;
      this.peak = 0;
    }
    return true;
  }
}
registerProcessor('lobby-meter', LobbyMeter);
