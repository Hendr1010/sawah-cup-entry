// Sawah Cup pitch: mowed stripes, white markings, goals with nets,
// advertising boards and two animated crowd stands.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  // Fans are fixed seats with a phase; excitement makes them jump.
  var fansTop = [];
  var fansBottom = [];
  function seedFans() {
    if (fansTop.length) return;
    var i;
    for (i = 0; i < 220; i++) fansTop.push({ x: 60 + Math.random() * 1160, y: 18 + Math.random() * 62, p: Math.random() * 6.28, c: Math.random() });
    for (i = 0; i < 220; i++) fansBottom.push({ x: 60 + Math.random() * 1160, y: 656 + Math.random() * 52, p: Math.random() * 6.28, c: Math.random() });
  }

  function drawCrowd(ctx, fans, excitement, time) {
    var i, f, jump, r;
    for (i = 0; i < fans.length; i++) {
      f = fans[i];
      jump = excitement > 0.25 ? Math.abs(Math.sin(time * 9 + f.p)) * excitement * 10 : 0;
      r = 4.5;
      ctx.beginPath();
      if (f.c < 0.5) ctx.fillStyle = '#ffd34d';
      else if (f.c < 0.75) ctx.fillStyle = '#ff5a5a';
      else if (f.c < 0.9) ctx.fillStyle = '#5aa2ff';
      else ctx.fillStyle = '#f2f2f2';
      ctx.arc(f.x, f.y - jump, r, 0, 6.2832);
      ctx.fill();
      ctx.fillStyle = '#222222';
      ctx.fillRect(f.x - r, f.y - jump + r - 1, r * 2, 3);
    }
  }

  function drawPitch(ctx, time, excitement) {
    seedFans();
    var P = SAWAH.PITCH;
    var i;
    // Stands.
    ctx.fillStyle = '#123f1e';
    ctx.fillRect(0, 0, SAWAH.W, 100);
    ctx.fillRect(0, 648, SAWAH.W, 72);
    drawCrowd(ctx, fansTop, excitement, time);
    drawCrowd(ctx, fansBottom, excitement, time);
    // Mowed stripes.
    for (i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#35a03f' : '#2c8a36';
      ctx.fillRect(P.x + i * (P.w / 10), P.y, P.w / 10 + 1, P.h);
    }
    // Advertising boards between stands and pitch.
    ctx.fillStyle = '#f5f0dc';
    ctx.fillRect(P.x, P.y - 14, P.w, 12);
    ctx.fillRect(P.x, P.y + P.h + 2, P.w, 12);
    ctx.fillStyle = '#14532d';
    ctx.font = 'bold 9px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (i = 0; i < 5; i++) {
      ctx.fillText(SAWAH.ADS[i], P.x + (i + 0.5) * (P.w / 5), P.y - 8);
      ctx.fillText(SAWAH.ADS[(i + 2) % 5], P.x + (i + 0.5) * (P.w / 5), P.y + P.h + 8);
    }
    // White markings.
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.strokeRect(P.x, P.y, P.w, P.h);
    ctx.beginPath();
    ctx.moveTo(P.x + P.w / 2, P.y); ctx.lineTo(P.x + P.w / 2, P.y + P.h);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 78, 0, 6.2832); ctx.stroke();
    ctx.beginPath(); ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 4, 0, 6.2832); ctx.fillStyle = '#ffffff'; ctx.fill();
    // Penalty boxes, six-yard boxes, penalty spots, arcs.
    drawBox(ctx, P, true);
    drawBox(ctx, P, false);
    // Goals + nets.
    drawGoal(ctx, P, true);
    drawGoal(ctx, P, false);
  }

  function drawBox(ctx, P, left) {
    var x0 = left ? P.x : P.x + P.w;
    var s = left ? 1 : -1;
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 3;
    ctx.strokeRect(left ? P.x : P.x + P.w - 150, P.y + P.h / 2 - 150, 150, 300);
    ctx.strokeRect(left ? P.x : P.x + P.w - 62, P.y + P.h / 2 - 82, 62, 164);
    ctx.beginPath();
    ctx.arc(x0 + s * 108, P.y + P.h / 2, 4, 0, 6.2832);
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath();
    ctx.arc(x0 + s * 108, P.y + P.h / 2, 62, left ? -0.9 : Math.PI - 0.9, left ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  }

  function drawGoal(ctx, P, left) {
    var cy = P.y + P.h / 2;
    var x = left ? P.x - SAWAH.GOAL_DEPTH : P.x + P.w;
    var y0 = cy - SAWAH.GOAL_HALF;
    // Net: faint mesh so the goal reads as a net, not a white board.
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(x, y0, SAWAH.GOAL_DEPTH, SAWAH.GOAL_HALF * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1;
    var i, j;
    for (i = 0; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(x, y0 + i * (SAWAH.GOAL_HALF * 2 / 4)); ctx.lineTo(x + SAWAH.GOAL_DEPTH, y0 + i * (SAWAH.GOAL_HALF * 2 / 4)); ctx.stroke();
    }
    for (j = 0; j <= 2; j++) {
      ctx.beginPath(); ctx.moveTo(x + j * (SAWAH.GOAL_DEPTH / 2), y0); ctx.lineTo(x + j * (SAWAH.GOAL_DEPTH / 2), y0 + SAWAH.GOAL_HALF * 2); ctx.stroke();
    }
    // Posts and crossbar.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, y0); ctx.lineTo(x, y0 + SAWAH.GOAL_HALF * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(left ? P.x : P.x + P.w, y0); ctx.lineTo(left ? P.x : P.x + P.w, y0 + SAWAH.GOAL_HALF * 2);
    ctx.stroke();
  }

  SAWAH.pitch = { drawPitch: drawPitch };
})();
