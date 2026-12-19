/**
 * Приглушение музыки, когда кто-то говорит («ducking»).
 * Работает в аудиопотоке браузера, поэтому не зависит от таймеров
 * и продолжает работать, когда окно свёрнуто.
 *
 * Вход 0 — музыка, вход 1 — голоса собеседников (только для анализа).
 * Выход — музыка, умноженная на коэффициент громкости.
 *
 * Параметры:
 *   depthDb   — насколько притихать (по умолчанию 10 дБ)
 *   enabled   — 1 включено, 0 выключено
 *   attackMs  — как быстро притихать (~80 мс)
 *   releaseMs — как быстро возвращаться (~500 мс)
 */
class DuckerProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'depthDb', defaultValue: 10, minValue: 0, maxValue: 40, automationRate: 'k-rate' },
      { name: 'enabled', defaultValue: 1, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
      { name: 'attackMs', defaultValue: 80, minValue: 1, maxValue: 2000, automationRate: 'k-rate' },
      { name: 'releaseMs', defaultValue: 500, minValue: 1, maxValue: 5000, automationRate: 'k-rate' },
      // Порог «говорит» по уровню голоса (RMS), примерно −42 дБ.
      { name: 'threshold', defaultValue: 0.008, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
    ];
  }

  constructor() {
    super();
    this.gain = 1;
    this.level = 0;
    this.holdSamples = 0;
    this.reportCounter = 0;
  }

  process(inputs, outputs, params) {
    const music = inputs[0];
    const voice = inputs[1];
    const out = outputs[0];
    const n = out[0] ? out[0].length : 128;

    // Уровень голосов в этом блоке.
    let sum = 0;
    let count = 0;
    if (voice && voice.length) {
      for (let ch = 0; ch < voice.length; ch++) {
        const data = voice[ch];
        for (let i = 0; i < data.length; i++) sum += data[i] * data[i];
        count += data.length;
      }
    }
    const rms = count ? Math.sqrt(sum / count) : 0;
    // Детектор: быстро вверх, медленнее вниз — чтобы не «моргать» между словами.
    const blockSec = n / sampleRate;
    const up = 1 - Math.exp(-blockSec / 0.01);
    const down = 1 - Math.exp(-blockSec / 0.12);
    this.level += (rms - this.level) * (rms > this.level ? up : down);

    const threshold = params.threshold[0];
    if (this.level > threshold) this.holdSamples = Math.round(sampleRate * 0.25);
    else if (this.holdSamples > 0) this.holdSamples -= n;
    const speaking = this.holdSamples > 0;

    const enabled = params.enabled[0] >= 0.5;
    const target = enabled && speaking ? Math.pow(10, -params.depthDb[0] / 20) : 1;
    const tau = (target < this.gain ? params.attackMs[0] : params.releaseMs[0]) / 1000;
    const coef = 1 - Math.exp(-1 / (tau * sampleRate));

    const hasMusic = !!(music && music.length);
    const g0 = this.gain;
    if (!hasMusic && Math.abs(target - g0) < 1e-6) {
      // Музыки нет и коэффициент на месте (обычный звонок без музыки): тишина без цикла по отсчётам.
      this.gain = target;
      for (let ch = 0; ch < out.length; ch++) out[ch].fill(0);
    } else {
      // Источник канала — один раз на блок; коэффициент по отсчётам — тот же для каждого канала.
      let g = g0;
      for (let ch = 0; ch < out.length; ch++) {
        const o = out[ch];
        const src = hasMusic ? music[Math.min(ch, music.length - 1)] : null;
        g = g0;
        if (src) {
          for (let i = 0; i < n; i++) {
            g += (target - g) * coef;
            o[i] = src[i] * g;
          }
        } else {
          for (let i = 0; i < n; i++) g += (target - g) * coef;
          o.fill(0);
        }
      }
      if (!out.length) for (let i = 0; i < n; i++) g += (target - g) * coef;
      this.gain = g;
    }

    // Раз в ~200 мс сообщаем, говорит ли кто-то (для отладки и тестов).
    if (++this.reportCounter >= Math.round((0.2 * sampleRate) / n)) {
      this.reportCounter = 0;
      this.port.postMessage({ speaking, gain: this.gain });
    }
    return true;
  }
}

registerProcessor('lobby-ducker', DuckerProcessor);

/**
 * Выравнивание громкости голоса — компрессор без «заглядывания вперёд»,
 * поэтому не добавляет задержки (браузерный DynamicsCompressor добавляет 6 мс).
 * Порог −32 дБ, 4:1, мягкое колено 12 дБ, отпускание 250 мс, +20 дБ.
 * Громкость как у прежней цепочки (браузерный компрессор + 1,8): у того
 * автоподъём ~+14 дБ — без него было бы на 12–16 дБ тише.
 *
 * Заглядывать вперёд не нужно: ворклет видит сразу кусок в 128 сэмплов. Усиление
 * считается по пику каждого кусочка в 32 сэмпла (0,7 мс) ДО того, как к нему
 * применяется, а снижение — мгновенное. Поэтому начало громкого слова не
 * пролетает с полным усилением. Повышение плавное (отпускание). На выходе —
 * мягкий ограничитель, на всякий случай.
 * Стерео сводится в моно (голос), сбойный звук (Infinity/NaN) не «залипает».
 */
class LevelProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.grDb = 0;
    this.lastGain = 1;
    this.stopped = false;
    // Голос отключили — процессор больше не нужен (иначе браузер гоняет его вечно).
    this.port.onmessage = (e) => {
      if (e.data === 'stop') this.stopped = true;
    };
  }

  process(inputs, outputs) {
    if (this.stopped) return false;
    const input = inputs[0];
    const out = outputs[0];
    if (!out || !out.length) return true;
    const n = out[0].length;
    if (!input || !input.length) {
      for (const ch of out) ch.fill(0);
      return true;
    }
    const STEP = 32;
    const thr = -32;
    const ratio = 4;
    const knee = 12;
    const makeup = Math.pow(10, 20 / 20);
    const rel = Math.exp(-STEP / (0.25 * sampleRate));
    const chans = input.length;
    for (let start = 0; start < n; start += STEP) {
      const end = Math.min(n, start + STEP);
      let peak = 0;
      for (let i = start; i < end; i++) {
        let v = 0;
        for (let ch = 0; ch < chans; ch++) v += input[ch][i];
        v /= chans;
        if (v < 0) v = -v;
        if (v > peak) peak = v;
      }
      if (!(peak < 1e3)) peak = 0; // Infinity/NaN — не считаем
      const lvl = peak > 1e-6 ? 20 * Math.log10(peak) : -120;
      const over = lvl - thr;
      let gr = 0;
      if (2 * over > knee) gr = (1 / ratio - 1) * over;
      else if (2 * over > -knee) gr = ((1 / ratio - 1) * (over + knee / 2) * (over + knee / 2)) / (2 * knee);
      // Снижение — сразу (по пику этого же кусочка), возврат — плавно.
      this.grDb = gr < this.grDb ? gr : rel * this.grDb + (1 - rel) * gr;
      if (!(this.grDb >= -60)) this.grDb = -60;
      const target = Math.pow(10, this.grDb / 20) * makeup;
      const from = target < this.lastGain ? target : this.lastGain;
      const len = end - start;
      for (let i = 0; i < len; i++) {
        let v = 0;
        for (let ch = 0; ch < chans; ch++) v += input[ch][start + i];
        v = (v / chans) * (from + ((target - from) * (i + 1)) / len);
        if (!(v === v)) v = 0;
        // Мягкий ограничитель выше 0,9: до 1,0 не дотягивает никогда.
        if (v > 0.9) v = 0.9 + 0.1 * Math.tanh((v - 0.9) / 0.1);
        else if (v < -0.9) v = -0.9 - 0.1 * Math.tanh((-v - 0.9) / 0.1);
        for (let ch = 0; ch < out.length; ch++) out[ch][start + i] = v;
      }
      this.lastGain = target;
    }
    return true;
  }
}

registerProcessor('lobby-level', LevelProcessor);
