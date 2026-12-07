// Sawah Cup main loop: boot, per-frame input, physics, AI and rendering.
// Exposes window.__sawah for play-testing: { state, time, version }.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  var canvas, ctx;
  var state = null;
  var last = 0;
  var time = 0;

  function newState() {
    var players = SAWAH.players.makePlayers();
    var st = {
      players: players,
      ball: SAWAH.ball.makeBall(),
      match: SAWAH.match.makeMatch(),
      controlled: players[2]
    };
    return st;
  }

  function findBestPassTarget() {
    var me = state.controlled;
    var best = null, bs = -1e9;
    for (var i = 0; i < state.players.length; i++) {
      var t = state.players[i];
      if (t.team !== 0 || t === me || t.role === 'gk') continue;
      var dx = t.x - me.x, dy = t.y - me.y;
      var d = Math.hypot(dx, dy);
      if (d < 30) continue;
      var fx = me.faceX || 1, fy = me.faceY || 0;
      var align = (dx * fx + dy * fy) / (d || 1);
      var open = SAWAH.players.nearestTo(state.players, t.x, t.y, 1).dist;
      var sc = align * 200 + open - d * 0.25;
      if (sc > bs) { bs = sc; best = t; }
    }
    return best;
  }

  function handleActions(dt) {
    var m = state.match;
    if (m.phase !== 'play') return;
    var me = state.controlled;
    var ball = state.ball;
    // Switch to the teammate nearest the ball.
    if (SAWAH.input.wasPressed('q')) {
      SAWAH.players.autoSwitch(state);
      SAWAH.audio.click();
    }
    if (ball.owner === me) {
      if (SAWAH.input.wasPressed('x')) {
        var target = findBestPassTarget();
        if (target) {
          SAWAH.ball.passBall(ball, me, target);
          state.controlled = target;
        }
      }
      if (SAWAH.input.wasPressed('space')) {
        var P = SAWAH.PITCH;
        var goalX = P.x + P.w;
        var goalY = P.y + P.h / 2 + (Math.random() * 70 - 35);
        SAWAH.ball.kickBall(ball, goalX, goalY, 0.8, true);
      }
      var click = SAWAH.input.takeClick();
      if (click) {
        SAWAH.ball.kickBall(ball, click.x, click.y, 0.85, true);
      }
    } else {
      // Click without the ball: shoot toward the click if we win it soon is
      // confusing, so a click just switches to the nearest teammate instead.
      if (SAWAH.input.takeClick()) SAWAH.players.autoSwitch(state);
      // Steal: run into the carrier and the ball is yours.
      if (ball.owner && ball.owner.team === 1 && !ball.loose) {
        var d = Math.hypot(ball.x - me.x, ball.y - me.y);
        if (d < 26) { ball.owner = me; SAWAH.audio.kick(0.2); }
      }
    }
  }

  function handlePhaseKeys() {
    var m = state.match;
    if (SAWAH.input.wasPressed('enter')) {
      if (m.phase === 'title') {
        SAWAH.audio.ensure();
        SAWAH.audio.whistle(1);
        SAWAH.match.kickoff(state, 0);
      }
    }
    if (SAWAH.input.wasPressed('p')) {
      if (m.phase === 'play') { m.prevPhase = 'play'; m.phase = 'paused'; }
      else if (m.phase === 'paused') m.phase = m.prevPhase;
    }
    if (SAWAH.input.wasPressed('r') && m.phase === 'fulltime') {
      state.match = SAWAH.match.makeMatch();
      SAWAH.match.kickoff(state, 0);
    }
  }

  function tryPossession() {
    var ball = state.ball;
    if (ball.owner || ball.loose > 0 || ball.z > 40) return;
    var near = SAWAH.players.nearestTo(state.players, ball.x, ball.y);
    if (near.player && near.dist < 26) {
      ball.owner = near.player;
      if (near.player.team === 0 && near.player.role !== 'gk') state.controlled = near.player;
    }
  }

  function step(dt) {
    time += dt;
    // Frozen scenes (?scene=...) render a fixed game state for screenshots:
    // the crowd and confetti still animate, but no play runs.
    if (state.frozen) {
      if (state.match.confetti.length) {
        var c = state.match.confetti;
        for (var ci = 0; ci < c.length; ci++) {
          c[ci].x += c[ci].vx * dt; c[ci].y += c[ci].vy * dt; c[ci].p += dt * 6;
          if (c[ci].y > SAWAH.PITCH.y + SAWAH.PITCH.h) c[ci].y = SAWAH.PITCH.y;
        }
      }
      SAWAH.render.drawGame(ctx, state, time);
      SAWAH.input.endFrame();
      return;
    }
    handlePhaseKeys();
    var m = state.match;
    if (m.phase === 'play') {
      handleActions(dt);
      SAWAH.players.updateControlled(state.controlled, dt);
      for (var i = 0; i < state.players.length; i++) {
        var p = state.players[i];
        if (p === state.controlled) continue;
        SAWAH.players.updateAI(p, state.ball, state.players, m, dt);
      }
      var result = SAWAH.ball.updateBall(state.ball, dt, m);
      if (result) SAWAH.match.scoreGoal(state, result);
      tryPossession();
      // Loose-ball chase: the human team's nearest player becomes controlled.
      if (!state.ball.owner) {
        var near = SAWAH.players.nearestTo(state.players, state.ball.x, state.ball.y, 0);
        if (near.player && near.player.role !== 'gk' && near.dist < 220) state.controlled = near.player;
      }
    }
    SAWAH.match.updateMatch(state, dt);
    SAWAH.render.drawGame(ctx, state, time);
    SAWAH.input.endFrame();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0.016);
    last = ts;
    step(dt);
    requestAnimationFrame(frame);
  }

  function boot() {
    canvas = document.getElementById('game');
    ctx = canvas.getContext('2d');
    state = newState();
    SAWAH.input.attach();
    var params = new URLSearchParams(window.location.search || '');
    var scene = params.get('scene');
    if (scene) SAWAH.match.applyScene(state, scene);
    window.__sawah = { state: state, get time() { return time; }, version: 'sawah-cup-v1' };
    requestAnimationFrame(function (ts) { last = ts; requestAnimationFrame(frame); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
