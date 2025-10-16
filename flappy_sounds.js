// WebAudio-based simple synthesizer for game sounds (flap, score, hit).
// This avoids data-URI issues and works after a user interaction.
(function () {
    let _audioCtx = null;

    function _ensureAudio() {
        if (!_audioCtx) {
            const C = window.AudioContext || window.webkitAudioContext;
            if (!C) return null;
            _audioCtx = new C();
        }
        return _audioCtx;
    }

    function _playTone(freq, type = 'sine', duration = 0.1, volume = 0.2) {
        const ctx = _ensureAudio();
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(freq, ctx.currentTime);
        g.gain.setValueAtTime(volume, ctx.currentTime);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        o.stop(ctx.currentTime + duration + 0.02);
    }

    function _playClick(freq1, freq2, duration = 0.08, volume = 0.2) {
        const ctx = _ensureAudio();
        if (!ctx) return;
        if (ctx.state === 'suspended') ctx.resume();
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const g = ctx.createGain();
        o1.type = 'square';
        o2.type = 'sine';
        o1.frequency.setValueAtTime(freq1, ctx.currentTime);
        o2.frequency.setValueAtTime(freq2, ctx.currentTime);
        g.gain.setValueAtTime(volume, ctx.currentTime);
        o1.connect(g);
        o2.connect(g);
        g.connect(ctx.destination);
        o1.start();
        o2.start();
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        o1.stop(ctx.currentTime + duration + 0.02);
        o2.stop(ctx.currentTime + duration + 0.02);
    }

    // Expose a global playSound function used by the game code
    window.playSound = function (name) {
        // Respect a global SOUND_ON flag (set by the game UI)
        if (window.SOUND_ON === false) return;
        switch (name) {
            case 'flap':
                _playClick(700, 900, 0.06, 0.12);
                break;
            case 'score':
                _playTone(900, 'sine', 0.12, 0.12);
                setTimeout(function () { _playTone(1200, 'sine', 0.08, 0.08); }, 120);
                break;
            case 'hit':
                _playTone(120, 'sawtooth', 0.25, 0.35);
                break;
            default:
                break;
        }
    };
})();
