// Sawah Cup render: players with readable kits and numbers, the ball with
// its shadow, the big scoreboard and clock, banners and the title screen.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  function drawPlayer(ctx, p, controlled) {
    var team = SAWAH.TEAMS[p.team];
    var x = p.x, y = p.y;
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(x, y + 15, 15, 5, 0, 0, 6.2832); ctx.fill();
    // Controlled-player ring.
    if (controlled) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, SAWAH.PLAYER_R + 7, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(x, y - SAWAH.PLAYER_R - 16); ctx.lineTo(x - 7, y - SAWAH.PLAYER_R - 26); ctx.lineTo(x + 7, y - SAWAH.PLAYER_R - 26); ctx.closePath(); ctx.fill();
    }
    // Body: shirt circle with trim ring and a big readable number.
    ctx.fillStyle = team.shirt;
    ctx.beginPath(); ctx.arc(x, y, SAWAH.PLAYER_R, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = team.trim; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y, SAWAH.PLAYER_R, 0, 6.2832); ctx.stroke();
    // Facing tick at the rim only, so it never crosses the number.
    var fx = p.faceX || (p.team === 0 ? 1 : -1), fy = p.faceY || 0;
    var fl = Math.hypot(fx, fy) || 1;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + fx / fl * 12, y + fy / fl * 12);
    ctx.lineTo(x + fx / fl * 17, y + fy / fl * 17);
    ctx.stroke();
    // Number, big enough to read when the sheet shrinks.
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(p.num), x, y);
  }

  function drawBall(ctx, b) {
    var lift = b.z;
    var scale = 1 + lift / 300;
    // Shadow stays on the ground; the ball rises above it.
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath(); ctx.ellipse(b.x, b.y + 8, 10, 4, 0, 0, 6.2832); ctx.fill();
    var y = b.y - lift;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(b.x, y, SAWAH.BALL_R * scale, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#222222'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(b.x, y, SAWAH.BALL_R * scale, 0, 6.2832); ctx.stroke();
    ctx.fillStyle = '#222222';
    ctx.beginPath(); ctx.arc(b.x - 3, y - 2, 2.4, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x + 3.5, y + 3, 2.4, 0, 6.2832); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x + 3, y - 4, 1.8, 0, 6.2832); ctx.fill();
  }

  function drawScoreboard(ctx, m) {
    var w = 560, h = 52, x = (SAWAH.W - w) / 2, y = 44;
    ctx.fillStyle = 'rgba(8,32,14,0.92)';
    roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2.5;
    roundRect(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 24px Verdana, sans-serif';
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText('PADI FC', x + 92, y + h / 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(m.score[0] + ' - ' + m.score[1], x + w / 2, y + h / 2);
    ctx.fillStyle = '#7db8ff';
    ctx.fillText('LAUT FC', x + w - 92, y + h / 2);
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 22px Verdana, sans-serif';
    ctx.fillText(SAWAH.match.clockText(m), x + w / 2, y - 16);
  }

  function drawStamina(ctx, p) {
    var w = 150, h = 12, x = 24, y = SAWAH.H - 48;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, x - 8, y - 20, w + 16, 44, 8); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px Verdana, sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(p.name.toUpperCase() + '  #' + p.num, x, y - 8);
    ctx.fillStyle = '#222222';
    ctx.fillRect(x, y + 2, w, h);
    ctx.fillStyle = p.stamina > 30 ? '#7dff8a' : '#ffb14d';
    ctx.fillRect(x, y + 2, w * (p.stamina / 100), h);
    ctx.fillStyle = '#ffffff';
    ctx.font = '11px Verdana, sans-serif';
    ctx.fillText('SPRINT  (Shift)', x, y + 24);
  }

  function drawBanner(ctx, title, sub) {
    var w = 640, h = 150, x = (SAWAH.W - w) / 2, y = 250;
    ctx.fillStyle = 'rgba(8,32,14,0.88)';
    roundRect(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 14); ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 64px Verdana, sans-serif';
    ctx.fillText(title, SAWAH.W / 2, y + 58);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Verdana, sans-serif';
    ctx.fillText(sub, SAWAH.W / 2, y + 116);
  }

  function drawTitle(ctx, time) {
    var P = SAWAH.PITCH;
    ctx.fillStyle = 'rgba(6,26,10,0.72)';
    ctx.fillRect(P.x, P.y, P.w, P.h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd34d';
    ctx.font = 'bold 76px Verdana, sans-serif';
    ctx.fillText('SAWAH CUP', SAWAH.W / 2, 250);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Verdana, sans-serif';
    ctx.fillText('Paddy Field Derby  ·  PADI FC  vs  LAUT FC', SAWAH.W / 2, 316);
    ctx.font = '18px Verdana, sans-serif';
    ctx.fillStyle = '#cfe8c8';
    ctx.fillText('5 v 5  ·  3:00 match  ·  pass, shoot, sprint — first to the final whistle wins', SAWAH.W / 2, 356);
    ctx.fillText('WASD move  ·  X pass  ·  Space shoot  ·  Shift sprint  ·  Q switch player', SAWAH.W / 2, 388);
    var pulse = 0.65 + 0.35 * Math.sin(time * 4);
    ctx.fillStyle = 'rgba(255,211,77,' + pulse.toFixed(2) + ')';
    ctx.font = 'bold 24px Verdana, sans-serif';
    ctx.fillText('Press ENTER to kick off', SAWAH.W / 2, 452);
  }

  function drawConfetti(ctx, list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      ctx.fillStyle = c.c;
      ctx.fillRect(c.x, c.y, c.s, c.s * 0.6);
    }
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawGame(ctx, state, time) {
    var m = state.match;
    SAWAH.pitch.drawPitch(ctx, time, m.excitement);
    var i, p;
    for (i = 0; i < state.players.length; i++) {
      p = state.players[i];
      drawPlayer(ctx, p, p === state.controlled && m.phase === 'play');
    }
    drawBall(ctx, state.ball);
    if (m.confetti.length) drawConfetti(ctx, m.confetti);
    drawScoreboard(ctx, m);
    if (m.phase === 'title') drawTitle(ctx, time);
    if (m.phase === 'goal') drawBanner(ctx, 'GOAL!', m.message + '  ·  Crowd on its feet!');
    if (m.phase === 'fulltime') {
      drawBanner(ctx, 'FULL TIME', m.message + '   ' + m.score[0] + ' - ' + m.score[1]);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Press R to play again', SAWAH.W / 2, 440);
    }
    if (m.phase === 'play' && state.controlled) drawStamina(ctx, state.controlled);
    if (m.phase === 'paused') drawBanner(ctx, 'PAUSED', 'Press P to resume');
  }

  SAWAH.render = { drawGame: drawGame };
})();
