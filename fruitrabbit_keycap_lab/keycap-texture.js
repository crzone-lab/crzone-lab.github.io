/* keycap-texture.js — KeycapLab 2층: 키캡 전용 재질 베이크 엔진
 *   - Orb v7 paintCandyBase 7스톱 그라데이션 / mixCandyColor / shadeCandyColor 이식
 *   - print 모드: 다이컷 화이트 테두리 + 드롭섀도 + 내부 섀도
 *   - fullbleed 모드: 라운드 사각(r = 18%S) 클립 + 가장자리 안쪽 미세 어두움
 *   - 마감 3종: pbt(매트) · gloss(유광 스트릭) · resin(아크릴 돔 + 굴절 림 + 바닥 틴트)
 *   - 얼굴 보호: 피사체 중앙 타원에서 스트릭 강도를 ×0.35로 감쇠
 * 사용: const c = KeycapTexture.bakeKeycapTop({ size:512, baseColor, cutCanvas, mode:'print', finish:'resin', prefit:false });
 */
(function (global) {
    'use strict';

    // ---------- color helpers (OrbEngine paintCandyBase v5 / v7 로직 이식) ----------
    function parseHex(hex) {
        let h = String(hex || '#FFD6A5').trim().replace('#', '');
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) h = 'FFD6A5';
        const n = parseInt(h, 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    function mixColor(hex, targetHex, amt) {
        const a = parseHex(hex), b = parseHex(targetHex);
        const m = a.map((v, i) => Math.round(v + (b[i] - v) * amt));
        return 'rgb(' + m[0] + ',' + m[1] + ',' + m[2] + ')';
    }

    function hexToRgba(hex, alpha) {
        const c = parseHex(hex);
        return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + alpha + ')';
    }

    // Hue-preserving pastel shade (OrbEngine shadeCandyColor)
    function shadeColor(hex, lightnessMul, satAdd) {
        let h = String(hex || '#FFD6A5').replace('#', '');
        if (h.length === 3) h = h.split('').map(c => c + c).join('');
        const n = parseInt(h, 16);
        let r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let hue = 0, sat = 0, lum = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            sat = lum > 0.5 ? d / (2 - max - min) : d / (max + min);
            if (max === r) hue = ((g - b) / d + (g < b ? 6 : 0)) / 6;
            else if (max === g) hue = ((b - r) / d + 2) / 6;
            else hue = ((r - g) / d + 4) / 6;
        }
        lum = Math.max(0, Math.min(1, lum * lightnessMul));
        sat = Math.max(0, Math.min(1, sat + satAdd));
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };
        if (sat === 0) {
            r = g = b = lum;
        } else {
            const q = lum < 0.5 ? lum * (1 + sat) : lum + sat - lum * sat;
            const p = 2 * lum - q;
            r = hue2rgb(p, q, hue + 1 / 3);
            g = hue2rgb(p, q, hue);
            b = hue2rgb(p, q, hue - 1 / 3);
        }
        return 'rgb(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ')';
    }

    function isNearWhite(hex) {
        const c = parseHex(hex);
        return Math.min(c[0], c[1], c[2]) >= 236;
    }

    // ---------- path helpers ----------
    function traceRoundRect(ctx, x, y, w, h, r) {
        const rad = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx.moveTo(x + rad, y);
        ctx.arcTo(x + w, y, x + w, y + h, rad);
        ctx.arcTo(x + w, y + h, x, y + h, rad);
        ctx.arcTo(x, y + h, x, y, rad);
        ctx.arcTo(x, y, x + w, y, rad);
        ctx.closePath();
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        traceRoundRect(ctx, x, y, w, h, r);
    }

    // ---------- base: 7-stop diagonal pastel gradient (Orb paintCandyBase) ----------
    function paintKeycapBase(ctx, size, color) {
        const S = size;
        const g = ctx.createLinearGradient(S * 0.06, S * 0.016, S * 0.94, S * 0.985);
        g.addColorStop(0.00, mixColor(color, '#ffffff', 0.22));
        g.addColorStop(0.16, mixColor(color, '#ffffff', 0.10));
        g.addColorStop(0.34, color);
        g.addColorStop(0.60, color);
        g.addColorStop(0.80, shadeColor(color, 0.93, 0));
        g.addColorStop(0.92, shadeColor(color, 0.86, 0.02));
        g.addColorStop(1.00, shadeColor(color, 0.80, 0.04));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, S, S);
    }

    // ---------- alpha helpers ----------
    function alphaBBox(canvas, thr) {
        const S = canvas.width, H = canvas.height;
        let data;
        try { data = canvas.getContext('2d').getImageData(0, 0, S, H).data; } catch (e) { return null; }
        const t = thr || 24;
        let minX = S, minY = H, maxX = -1, maxY = -1;
        for (let y = 0; y < H; y++) {
            const row = y * S * 4;
            for (let x = 0; x < S; x++) {
                if (data[row + x * 4 + 3] > t) {
                    if (x < minX) minX = x;
                    if (x > maxX) maxX = x;
                    if (y < minY) minY = y;
                    if (y > maxY) maxY = y;
                }
            }
        }
        if (maxX < minX || maxY < minY) return null;
        return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
    }

    // Dilate the art's alpha silhouette by `dilatePx` (512 기준 12px) -> solid colour sticker shape.
    function buildSilhouette(artCanvas, S, dilatePx, color) {
        const sigma = Math.max(1, dilatePx / 0.75);
        const tmp = document.createElement('canvas');
        tmp.width = tmp.height = S;
        const t = tmp.getContext('2d');
        t.filter = 'blur(' + sigma.toFixed(2) + 'px)';
        t.drawImage(artCanvas, 0, 0, S, S);
        t.filter = 'none';
        const img = t.getImageData(0, 0, S, S);
        const d = img.data;
        const c = parseHex(color);
        for (let i = 0; i < d.length; i += 4) {
            const a = d[i + 3];
            if (a <= 60) {
                d[i + 3] = 0;
            } else {
                const edge = Math.max(0, Math.min(1, (a - 60) / 50));
                d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2];
                d[i + 3] = Math.round(255 * edge);
            }
        }
        t.putImageData(img, 0, 0);
        return tmp;
    }

    // Gloss / resin highlight streak layer, with face protection (×0.35 over the subject centre).
    // White highlight + a soft dark glass edge under it so the streak reads on light pastel caps.
    function buildStreakLayer(S, finish, subject) {
        const c = document.createElement('canvas');
        c.width = c.height = S;
        const g = c.getContext('2d');
        const ang = -32 * Math.PI / 180;

        // (0) soft dark glass edge just under the highlight band (contrast on pastel bases)
        g.save();
        g.translate(S * 0.5, S * 0.5);
        g.rotate(ang);
        g.filter = 'blur(' + Math.round(S * 0.028) + 'px)';
        g.fillStyle = finish === 'resin' ? 'rgba(52,28,48,0.125)' : 'rgba(52,28,48,0.10)';
        g.beginPath();
        g.ellipse(0, -S * 0.238, S * 0.50, S * 0.030, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // (1) main curved streak across the upper band
        const bandA = finish === 'resin' ? 0.62 : 0.56;
        g.save();
        g.translate(S * 0.5, S * 0.5);
        g.rotate(ang);
        g.filter = 'blur(' + Math.round(S * 0.022) + 'px)';
        const grad = g.createLinearGradient(-S * 0.56, 0, S * 0.56, 0);
        grad.addColorStop(0.00, 'rgba(255,255,255,0)');
        grad.addColorStop(0.16, 'rgba(255,255,255,' + bandA + ')');
        grad.addColorStop(0.50, 'rgba(255,255,255,' + Math.min(0.95, bandA * 1.15).toFixed(3) + ')');
        grad.addColorStop(0.84, 'rgba(255,255,255,' + bandA + ')');
        grad.addColorStop(1.00, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.ellipse(0, -S * 0.305, S * 0.50, S * 0.072, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // (1b) crisp thin highlight line along the top of the band (less blur)
        g.save();
        g.translate(S * 0.5, S * 0.5);
        g.rotate(ang);
        g.filter = 'blur(' + Math.round(S * 0.008) + 'px)';
        const gl = g.createLinearGradient(-S * 0.46, 0, S * 0.46, 0);
        gl.addColorStop(0.00, 'rgba(255,255,255,0)');
        gl.addColorStop(0.25, 'rgba(255,255,255,0.55)');
        gl.addColorStop(0.60, 'rgba(255,255,255,0.72)');
        gl.addColorStop(1.00, 'rgba(255,255,255,0)');
        g.fillStyle = gl;
        g.beginPath();
        g.ellipse(0, -S * 0.338, S * 0.44, S * 0.016, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // (2) small secondary catchlight near the upper-right
        g.save();
        g.filter = 'blur(' + Math.round(S * 0.010) + 'px)';
        g.translate(S * 0.775, S * 0.145);
        g.rotate(38 * Math.PI / 180);
        g.fillStyle = 'rgba(255,255,255,' + (finish === 'resin' ? 0.66 : 0.58) + ')';
        g.beginPath();
        g.ellipse(0, 0, S * 0.072, S * 0.021, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();

        // (3) face protection: attenuate streak alpha to 35% over the central ellipse of the subject
        if (subject && subject.w > 4 && subject.h > 4) {
            const cx = subject.x + subject.w / 2;
            const cy = subject.y + subject.h / 2;
            const rx = Math.max(12, subject.w * 0.24);
            const ry = Math.max(12, subject.h * 0.24);
            g.save();
            g.globalCompositeOperation = 'destination-out';
            g.translate(cx, cy);
            g.scale(1, ry / rx);
            const md = g.createRadialGradient(0, 0, rx * 0.78, 0, 0, rx * 1.18);
            md.addColorStop(0, 'rgba(0,0,0,0.65)');
            md.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = md;
            g.fillRect(-rx * 1.4, -rx * 1.4, rx * 2.8, rx * 2.8);
            g.restore();
        }
        return c;
    }

    /**
     * bakeKeycapTop — 키캡 상판 최종 텍스처(512²)를 굽는다.
     * @param {Object} o
     *   size      internal size (default 512)
     *   baseColor keycap color (#hex)
     *   cutCanvas artwork canvas (alpha) — null 이면 색·재질만
     *   mode      'print' | 'fullbleed'
     *   finish    'pbt' | 'gloss' | 'resin'
     *   prefit    true 면 cutCanvas 가 이미 512 프레임 안에 배치된 상태(크롭 결과). false 면 자동 fit.
     */
    function bakeKeycapTop(o) {
        const opts = o || {};
        const S = Math.round(opts.size || 512);
        const baseColor = opts.baseColor || '#FFD6A5';
        const mode = opts.mode === 'fullbleed' ? 'fullbleed' : 'print';
        const finish = (opts.finish === 'gloss' || opts.finish === 'resin') ? opts.finish : 'pbt';
        const cut = opts.cutCanvas || null;
        const prefit = !!opts.prefit;

        const out = document.createElement('canvas');
        out.width = out.height = S;
        const ctx = out.getContext('2d');

        // 1) keycap base — 7-stop diagonal pastel gradient
        paintKeycapBase(ctx, S, baseColor);

        let subject = null;   // { x, y, w, h } of the visible artwork in S-space

        // 2) artwork layer
        if (cut) {
            if (mode === 'fullbleed') {
                // cover-fit into the square; clip to rounded square r = 18%S
                const cw = cut.width, ch = cut.height;
                const cover = prefit ? S / Math.max(cw, ch) : Math.max(S / cw, S / ch);
                const dw = cw * cover, dh = ch * cover;
                ctx.save();
                roundRectPath(ctx, 0, 0, S, S, Math.round(S * 0.18));
                ctx.clip();
                ctx.drawImage(cut, (S - dw) / 2, (S - dh) / 2, dw, dh);
                // inner darkening at the clip edge (1~2px)
                ctx.lineWidth = Math.max(1.5, S * 0.004);
                ctx.strokeStyle = 'rgba(0,0,0,0.16)';
                roundRectPath(ctx, 0, 0, S, S, Math.round(S * 0.18));
                ctx.stroke();
                ctx.restore();
                const bb = alphaBBox(cut, 24) || { x: 0, y: 0, w: cw, h: ch };
                const sx = (S - dw) / 2, sy = (S - dh) / 2;
                subject = {
                    x: sx + bb.x * cover, y: sy + bb.y * cover,
                    w: bb.w * cover, h: bb.h * cover
                };
            } else {
                // print mode: centre-fit into 80% box (unless already prefit in S-space)
                let art;
                if (prefit) {
                    art = document.createElement('canvas');
                    art.width = art.height = S;
                    art.getContext('2d').drawImage(cut, 0, 0, S, S);
                    subject = alphaBBox(art, 24);
                } else {
                    const bb = alphaBBox(cut, 24);
                    if (bb) {
                        const box = S * 0.80;
                        const sc = Math.min(box / bb.w, box / bb.h);
                        const dw = bb.w * sc, dh = bb.h * sc;
                        art = document.createElement('canvas');
                        art.width = art.height = S;
                        art.getContext('2d').drawImage(cut, bb.x, bb.y, bb.w, bb.h, (S - dw) / 2, (S - dh) / 2, dw, dh);
                        subject = { x: (S - dw) / 2, y: (S - dh) / 2, w: dw, h: dh };
                    }
                }
                if (art) {
                    const dilatePx = Math.round(S * 0.024);   // 512 기준 12px
                    const borderColor = isNearWhite(baseColor) ? '#F4F1EA' : '#FFFFFF';
                    const sil = buildSilhouette(art, S, dilatePx, borderColor);

                    // drop shadow under the die-cut sticker
                    const sh = document.createElement('canvas');
                    sh.width = sh.height = S;
                    const sctx = sh.getContext('2d');
                    sctx.drawImage(sil, 0, 0);
                    sctx.globalCompositeOperation = 'source-in';
                    sctx.fillStyle = '#000000';
                    sctx.fillRect(0, 0, S, S);

                    ctx.save();
                    ctx.globalAlpha = 0.30;
                    ctx.filter = 'blur(' + Math.round(S * 0.023) + 'px)';
                    ctx.drawImage(sh, 0, Math.round(S * 0.016));
                    ctx.restore();

                    // die-cut white border then the untouched artwork on top
                    ctx.drawImage(sil, 0, 0);
                    ctx.drawImage(art, 0, 0);
                }
            }
        }

        // 3) top-face curvature / bevel (clipped to the rounded top face)
        const R = Math.round(S * 0.14);
        ctx.save();
        roundRectPath(ctx, 0, 0, S, S, R);
        ctx.clip();

        // 3a) fillet ring — inner 7% band: white TL → transparent → black BR
        const ringW = Math.round(S * 0.07);
        ctx.save();
        ctx.beginPath();
        traceRoundRect(ctx, 0, 0, S, S, R);
        traceRoundRect(ctx, ringW, ringW, S - ringW * 2, S - ringW * 2, Math.max(2, R - ringW));
        ctx.clip('evenodd');
        const rg = ctx.createLinearGradient(0, 0, S, S);
        rg.addColorStop(0.00, 'rgba(255,255,255,0.42)');
        rg.addColorStop(0.30, 'rgba(255,255,255,0.10)');
        rg.addColorStop(0.55, 'rgba(0,0,0,0.0)');
        rg.addColorStop(0.80, 'rgba(0,0,0,0.14)');
        rg.addColorStop(1.00, 'rgba(0,0,0,0.26)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, S, S);
        ctx.restore();

        // 3b) soft top light (elliptical radial, screen) + 3c) top-left catchlight
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.save();
        ctx.translate(S * 0.5, S * 0.20);
        ctx.scale(1, 0.55);
        const lg = ctx.createRadialGradient(0, 0, 0, 0, 0, S * 0.55);
        lg.addColorStop(0, 'rgba(255,255,255,0.22)');
        lg.addColorStop(0.6, 'rgba(255,255,255,0.07)');
        lg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(-S, -S, S * 2, S * 2);
        ctx.restore();
        const cg = ctx.createRadialGradient(S * 0.14, S * 0.12, 0, S * 0.14, S * 0.12, S * 0.22);
        cg.addColorStop(0, 'rgba(255,255,255,0.26)');
        cg.addColorStop(0.5, 'rgba(255,255,255,0.08)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, S, S);
        ctx.restore();

        // 4) finish
        if (finish === 'pbt') {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            const sp = ctx.createRadialGradient(S * 0.5, S * 0.10, 0, S * 0.5, S * 0.10, S * 0.5);
            sp.addColorStop(0, 'rgba(255,255,255,0.07)');
            sp.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.fillStyle = sp;
            ctx.fillRect(0, 0, S, S);
            ctx.restore();
        } else {
            const streak = buildStreakLayer(S, finish, subject);
            ctx.save();
            ctx.drawImage(streak, 0, 0);
            ctx.restore();

            if (finish === 'resin') {
                // bottom reflection tint (keycap colour, lighter) + dome thickness shade
                ctx.save();
                const bt = ctx.createLinearGradient(0, S * 0.55, 0, S);
                bt.addColorStop(0, 'rgba(255,255,255,0)');
                bt.addColorStop(1, hexToRgba(mixHexToHex(baseColor, '#ffffff', 0.55), 0.20));
                ctx.fillStyle = bt;
                ctx.fillRect(0, 0, S, S);
                const dt = ctx.createLinearGradient(0, S * 0.72, 0, S);
                dt.addColorStop(0, 'rgba(0,0,0,0)');
                dt.addColorStop(1, 'rgba(0,0,0,0.11)');
                ctx.fillStyle = dt;
                ctx.fillRect(0, 0, S, S);
                ctx.restore();

                // 2px refraction rim just inside the top edge
                ctx.save();
                ctx.lineWidth = Math.max(2.5, S * 0.006);
                const rimG = ctx.createLinearGradient(0, 0, S, S);
                rimG.addColorStop(0, 'rgba(255,255,255,0.78)');
                rimG.addColorStop(0.5, 'rgba(255,255,255,0.30)');
                rimG.addColorStop(1, 'rgba(255,255,255,0.62)');
                ctx.strokeStyle = rimG;
                roundRectPath(ctx, S * 0.008, S * 0.008, S * 0.984, S * 0.984, Math.max(2, R - S * 0.008));
                ctx.stroke();
                ctx.restore();
            }
        }

        // 5) inner shadow — print mode only (print pressed into the keycap top)
        if (mode === 'print') {
            ctx.save();
            const g2 = ctx.createLinearGradient(0, 0, 0, S * 0.05);
            g2.addColorStop(0, 'rgba(0,0,0,0.16)');
            g2.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g2;
            ctx.fillRect(0, 0, S, S * 0.05);
            const g3 = ctx.createLinearGradient(0, 0, S * 0.035, 0);
            g3.addColorStop(0, 'rgba(0,0,0,0.12)');
            g3.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g3;
            ctx.fillRect(0, 0, S * 0.035, S);
            ctx.restore();
        }

        // 6) outer 1.5px rim light
        ctx.save();
        const rim = ctx.createLinearGradient(0, 0, S, S);
        rim.addColorStop(0, 'rgba(255,255,255,0.55)');
        rim.addColorStop(0.45, 'rgba(255,255,255,0.10)');
        rim.addColorStop(1, 'rgba(255,255,255,0.28)');
        ctx.strokeStyle = rim;
        ctx.lineWidth = Math.max(1.5, S * 0.003);
        roundRectPath(ctx, S * 0.004, S * 0.004, S * 0.992, S * 0.992, Math.max(2, R - S * 0.004));
        ctx.stroke();
        ctx.restore();

        ctx.restore(); // top-face clip

        return out;
    }

    function mixHexToHex(hex, targetHex, amt) {
        const a = parseHex(hex), b = parseHex(targetHex);
        const m = a.map((v, i) => Math.round(v + (b[i] - v) * amt));
        return '#' + m.map(v => v.toString(16).padStart(2, '0')).join('');
    }

    global.KeycapTexture = {
        bakeKeycapTop: bakeKeycapTop,
        paintKeycapBase: paintKeycapBase,
        mixColor: mixColor,
        shadeColor: shadeColor,
        hexToRgba: hexToRgba,
        mixHexToHex: mixHexToHex,
        isNearWhite: isNearWhite,
        roundRectPath: roundRectPath,
        traceRoundRect: traceRoundRect,
        alphaBBox: alphaBBox
    };
})(window);
