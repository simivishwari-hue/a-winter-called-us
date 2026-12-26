import React, { useEffect, useRef } from 'react';
import { audioEngine } from '../engine/audio';
import { useGame } from '../state/GameContext';

export const TitleScreen: React.FC = () => {
  const { hasAutosave, startNewGame, continueGame, state, updateSettings } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    const flakes = Array.from({ length: 85 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 1.5 + Math.random() * 2.5,
      vy: 18 + Math.random() * 32,
      vx: -8 + Math.random() * 16,
      a: 0.4 + Math.random() * 0.55,
    }));

    const stars = Array.from({ length: 50 }, () => ({
      x: Math.random() * 1,
      y: Math.random() * 0.48,
      s: Math.random() < 0.3 ? 3 : 2,
      p: Math.random() * Math.PI * 2,
    }));

    const lanterns = Array.from({ length: 5 }, (_, i) => ({
      x: 0.14 + i * 0.18,
      y: 0.25 + (i % 2) * 0.12,
      p: i * 1.3,
    }));

    const drawPine = (x: number, baseY: number, scale: number, shade: string) => {
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(x, baseY - 85 * scale);
      ctx.lineTo(x - 36 * scale, baseY);
      ctx.lineTo(x + 36 * scale, baseY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(238,245,248,0.82)';
      ctx.beginPath();
      ctx.moveTo(x, baseY - 85 * scale);
      ctx.lineTo(x - 14 * scale, baseY - 52 * scale);
      ctx.lineTo(x + 14 * scale, baseY - 52 * scale);
      ctx.closePath();
      ctx.fill();
    };

    const drawHouse = (x: number, baseY: number, hw: number, hh: number, wall: string) => {
      ctx.fillStyle = wall;
      ctx.fillRect(x, baseY - hh, hw, hh);
      // Roof
      ctx.fillStyle = '#241918';
      ctx.beginPath();
      ctx.moveTo(x - 12, baseY - hh);
      ctx.lineTo(x + hw / 2, baseY - hh - 38);
      ctx.lineTo(x + hw + 12, baseY - hh);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#e7f1f5';
      ctx.beginPath();
      ctx.moveTo(x - 12, baseY - hh);
      ctx.lineTo(x + hw / 2, baseY - hh - 38);
      ctx.lineTo(x + hw / 2, baseY - hh - 26);
      ctx.lineTo(x + 4, baseY - hh);
      ctx.closePath();
      ctx.fill();
      // Glowing windows
      ctx.fillStyle = '#ffd173';
      ctx.shadowColor = '#ffb84d';
      ctx.shadowBlur = 18;
      ctx.fillRect(x + 16, baseY - hh + 20, 22, 22);
      ctx.fillRect(x + hw - 38, baseY - hh + 20, 22, 22);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(x + hw / 2 - 11, baseY - 30, 22, 30);
    };

    let t = 0;
    const loop = () => {
      t += 0.016;
      // Sky gradient (deep teal to forest dusk)
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0a1e26');
      sky.addColorStop(0.55, '#153b44');
      sky.addColorStop(1, '#1e4335');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Stars
      for (const s of stars) {
        const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.6 + s.p));
        ctx.fillStyle = `rgba(245, 210, 126, ${a.toFixed(2)})`;
        ctx.fillRect(s.x * w, s.y * h, s.s, s.s);
      }

      // Crescent moon halo
      const mx = w * 0.82;
      const my = h * 0.16;
      ctx.fillStyle = 'rgba(245, 210, 126, 0.13)';
      ctx.beginPath();
      ctx.arc(mx, my, 62, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f6efe2';
      ctx.beginPath();
      ctx.arc(mx, my, 24, 0, Math.PI * 2);
      ctx.fill();

      // Distant mountains
      ctx.fillStyle = '#123038';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w * 0.18, h * 0.48);
      ctx.lineTo(w * 0.38, h * 0.66);
      ctx.lineTo(w * 0.62, h * 0.44);
      ctx.lineTo(w * 0.85, h * 0.65);
      ctx.lineTo(w, h * 0.52);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Snow ground hills
      ctx.fillStyle = '#d3e1e8';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.quadraticCurveTo(w * 0.25, h * 0.72, w * 0.5, h * 0.79);
      ctx.quadraticCurveTo(w * 0.78, h * 0.84, w, h * 0.75);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      const groundY = h * 0.82;
      // Layered pines
      for (let i = 0; i < 12; i++) {
        drawPine((i + 0.5) * (w / 11), groundY - 4 + (i % 2) * 10, 0.8 + (i % 3) * 0.22, i % 2 ? '#142c23' : '#1f4436');
      }

      // Cozy Everfrost houses
      drawHouse(w * 0.08, groundY + 18, 96, 66, '#6e2433');
      drawHouse(w * 0.78, groundY + 20, 108, 72, '#1f4436');
      if (w > 680) {
        drawHouse(w * 0.22, groundY + 34, 80, 56, '#5c3b2e');
        drawHouse(w * 0.64, groundY + 32, 84, 58, '#6e2433');
      }

      // Twinkling string lights across top
      ctx.strokeStyle = 'rgba(20,16,14,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.quadraticCurveTo(w / 2, 54, w, 18);
      ctx.stroke();
      const bulbs = Math.floor(w / 46);
      for (let i = 1; i < bulbs; i++) {
        const u = i / bulbs;
        const bx = u * w;
        const by = (1 - u) * (1 - u) * 18 + 2 * (1 - u) * u * 54 + u * u * 18;
        const glow = 0.65 + 0.35 * Math.sin(t * 3 + i);
        ctx.fillStyle = i % 2 === 0 ? `rgba(245,210,126,${glow})` : `rgba(255,245,220,${glow})`;
        ctx.beginPath();
        ctx.arc(bx, by + 3, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating lanterns
      for (const l of lanterns) {
        const lx = l.x * w + Math.sin(t * 0.7 + l.p) * 14;
        const ly = l.y * h - ((t * 8 + l.p * 20) % 120) + 40;
        ctx.fillStyle = 'rgba(245, 190, 90, 0.22)';
        ctx.beginPath();
        ctx.arc(lx, ly, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5d27e';
        ctx.fillRect(lx - 5, ly - 7, 10, 14);
      }

      // Snowfall
      for (const f of flakes) {
        f.y += f.vy * 0.016;
        f.x += f.vx * 0.016 + Math.sin(t + f.y * 0.01) * 0.35;
        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;
        ctx.fillStyle = `rgba(246, 249, 252, ${f.a})`;
        ctx.fillRect(f.x, f.y, f.r, f.r);
      }

      raf = requestAnimationFrame(loop);
    };

    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const toggleAudio = () => {
    audioEngine.unlock();
    const nextMuted = !state.settings.muted;
    updateSettings({ muted: nextMuted });
    if (!nextMuted) audioEngine.startMusic('everfrost_title');
  };

  return (
    <div className="title-screen">
      <canvas ref={canvasRef} className="title-canvas" />
      <div className="title-overlay">
        <div className="title-kicker">Everfrost • New Year 2027 Gift</div>
        <h1 className="title-main">A Winter Called Us</h1>
        <p className="title-sub">The Sansii &amp; Puru Story</p>
        <p className="title-dedication">
          A cozy pixel-art friendship adventure from Sansii to Puru (Pushkar) — full of late-night chats,
          warm lamps, Polaroids, mini-games, and wishes for 2027.
        </p>

        <div className="title-actions">
          {hasAutosave && (
            <button id="btn-continue-game" className="btn btn-gold" onClick={continueGame}>
              Continue Adventure
            </button>
          )}
          <button id="btn-start-game" className="btn btn-primary" onClick={startNewGame}>
            {hasAutosave ? 'New Story' : 'Enter Everfrost'}
          </button>
          <button id="btn-title-audio" className="btn btn-ghost" onClick={toggleAudio}>
            {state.settings.muted ? '🔇 Music Off' : '♪ Music Ready'}
          </button>
        </div>

        <div className="title-footer">
          <span>Friendship Adventure</span>
          <span>•</span>
          <span>Desktop &amp; Mobile</span>
          <span>•</span>
          <span>Saved Locally</span>
        </div>
      </div>
    </div>
  );
};
