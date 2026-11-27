/**
 * Universal Haptic & Tactile Vibration Engine for iOS & Android
 * Supports: Flutter Bridge, WebKit Native Handlers, Navigator Vibrate API, and iOS Web Audio Transducer Synth
 */
(function(window) {
    let audioCtx = null;

    function getAudioContext() {
        if (!audioCtx) {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                audioCtx = new AudioContextClass();
            }
        }
        if (audioCtx && audioCtx.state === 'suspended') {
            audioCtx.resume().catch(() => {});
        }
        return audioCtx;
    }

    // Initialize audio on first user touch to unlock iOS AudioContext
    window.addEventListener('touchstart', function unlockAudio() {
        getAudioContext();
        window.removeEventListener('touchstart', unlockAudio);
    }, { passive: true, once: true });
    window.addEventListener('click', function unlockAudioClick() {
        getAudioContext();
        window.removeEventListener('click', unlockAudioClick);
    }, { passive: true, once: true });

    function playIosHapticResonance(intensity = 'medium') {
        try {
            const ctx = getAudioContext();
            if (!ctx) return;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            // Sub-bass resonance frequencies tuned to physically trigger iPhone bottom speaker transducer
            const duration = intensity === 'heavy' ? 0.08 : (intensity === 'light' ? 0.03 : 0.05);
            const freq = intensity === 'heavy' ? 40 : (intensity === 'light' ? 85 : 55);
            const peakGain = intensity === 'heavy' ? 1.0 : (intensity === 'light' ? 0.5 : 0.8);

            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + duration);

            gain.gain.setValueAtTime(peakGain, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(ctx.currentTime);
            osc.stop(ctx.currentTime + duration);
        } catch (e) {
            // Silently fallback
        }
    }

    const Haptic = {
        trigger: function(type = 'medium') {
            // 1. Flutter Channel Bridge
            if (window.FlutterStressPop) {
                try {
                    window.FlutterStressPop.postMessage(JSON.stringify({
                        action: 'haptic',
                        type: type
                    }));
                } catch (e) {}
            }

            // 2. iOS WebKit Native messageHandler
            if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.haptic) {
                try {
                    window.webkit.messageHandlers.haptic.postMessage(type);
                } catch (e) {}
            }

            // 3. Web Navigator Vibrate API (Android / Supported Browsers)
            if (navigator.vibrate) {
                try {
                    if (type === 'light') {
                        navigator.vibrate(15);
                    } else if (type === 'heavy') {
                        navigator.vibrate([35, 20, 35]);
                    } else if (type === 'selection') {
                        navigator.vibrate(10);
                    } else {
                        navigator.vibrate(25);
                    }
                } catch (e) {}
            }

            // 4. iOS Web Audio Transducer Synth for iPhone Safari / WebKit
            playIosHapticResonance(type);
        },

        light: function() { this.trigger('light'); },
        medium: function() { this.trigger('medium'); },
        heavy: function() { this.trigger('heavy'); },
        selection: function() { this.trigger('selection'); }
    };

    window.HapticEngine = Haptic;
})(window);
