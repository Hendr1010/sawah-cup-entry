// Sawah Cup match: state machine (title, play, goal, fulltime, paused),
// the 3:00 clock, goals, kickoffs and the scripted scenes used for shots.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  function makeMatch() {
    return {
      phase: 'title', // title | play | goal | fulltime | paused
      prevPhase: 'play',
      score: [0, 0],
      clock: SAWAH.MATCH_SECONDS,
      goalTimer: 0,
      goalTeam: 0,
      banner: '',
      excitement: 0,
      message: '',
      confetti: []
    };
  }

  function resetPositions(state) {
    var fresh = SAWAH.players.makePlayers();
    for (var i = 0; i < fresh.length; i++) {
      state.players[i].x = fresh[i].x; state.players[i].y = fresh[i].y;
      state.players[i].px = fresh[i].x; state.players[i].py = fresh[i].y;
      state.players[i].vx = 0; state.players[i].vy = 0;
    }
    state.controlled = state.players[2]; // Slamet, midfield, to start
  }

  function kickoff(state, concedingTeam) {
    resetPositions(state);
    SAWAH.ball.resetKickoff(state.ball, 0);
    if (typeof concedingTeam === 'number') {
      // The team that conceded restarts from the centre.
      var kickers = state.players.filter(function (p) { return p.team === concedingTeam && p.role === 'fw'; });
      if (kickers.length) {
        state.ball.owner = kickers[0];
        kickers[0].faceX = concedingTeam === 0 ? 1 : -1;
        kickers[0].faceY = 0;
        if (concedingTeam === 0) state.controlled = kickers[0];
      }
    }
    state.match.phase = 'play';
  }

  function scoreGoal(state, side) {
    // side 'goal-left' means the ball crossed the left line: team 1 scores.
    var team = side === 'goal-left' ? 1 : 0;
    state.match.score[team] += 1;
    state.match.goalTeam = team;
    state.match.phase = 'goal';
    state.match.goalTimer = 2.6;
    state.match.excitement = 1;
    state.match.banner = 'GOAL!';
    state.match.message = SAWAH.TEAMS[team].name + ' score! ' +
      state.match.score[0] + ' - ' + state.match.score[1];
    state.ball.owner = null;
    state.ball.vx = 0; state.ball.vy = 0;
    spawnConfetti(state);
    SAWAH.audio.cheer();
    SAWAH.audio.whistle(1);
  }

  function spawnConfetti(state) {
    var P = SAWAH.PITCH;
    state.match.confetti = [];
    var colors = ['#ffd34d', '#ff5a5a', '#5aa2ff', '#ffffff', '#7dff8a'];
    for (var i = 0; i < 160; i++) {
      state.match.confetti.push({
        x: P.x + Math.random() * P.w, y: P.y + Math.random() * 120,
        vx: Math.random() * 60 - 30, vy: 40 + Math.random() * 120,
        c: colors[i % colors.length], s: 3 + Math.random() * 5, p: Math.random() * 6.28
      });
    }
  }

  function updateConfetti(state, dt) {
    var c = state.match.confetti;
    for (var i = 0; i < c.length; i++) {
      c[i].x += c[i].vx * dt; c[i].y += c[i].vy * dt; c[i].p += dt * 6;
      if (c[i].y > SAWAH.PITCH.y + SAWAH.PITCH.h) c[i].y = SAWAH.PITCH.y;
    }
  }

  function endMatch(state) {
    state.match.phase = 'fulltime';
    state.match.banner = 'FULL TIME';
    var s = state.match.score;
    state.match.message = s[0] > s[1] ? 'PADI FC win the Sawah Cup!' :
      s[1] > s[0] ? 'LAUT FC win the Sawah Cup!' : 'A draw in the Paddy Field Derby!';
    SAWAH.audio.whistle(3);
    SAWAH.audio.setCrowd(0.5);
  }

  function updateMatch(state, dt) {
    var m = state.match;
    m.excitement = Math.max(0, m.excitement - dt * 0.25);
    if (m.confetti.length) updateConfetti(state, dt);
    if (m.phase === 'goal') {
      m.goalTimer -= dt;
      if (m.goalTimer <= 0) kickoff(state, m.goalTeam === 0 ? 1 : 0);
      return;
    }
    if (m.phase !== 'play') return;
    m.clock -= dt;
    if (m.clock <= 0) { m.clock = 0; endMatch(state); return; }
    // A shot on target lifts the crowd even before it goes in.
    if (SAWAH.ball.ballSpeed(state.ball) > 500) m.excitement = Math.max(m.excitement, 0.45);
    SAWAH.audio.setCrowd(0.15 + m.excitement * 0.6);
  }

  function clockText(m) {
    var s = Math.max(0, Math.ceil(m.clock));
    var mm = Math.floor(s / 60), ss = s % 60;
    return (mm < 10 ? '0' : '') + mm + ':' + (ss < 10 ? '0' : '') + ss;
  }

  // Scripted scenes: the same real render path, jumped to a real game state
  // so screenshots are deterministic. Used only via ?scene=...
  function applyScene(state, scene) {
    state.frozen = true;
    var P = SAWAH.PITCH;
    if (scene === 'play') {
      state.match.phase = 'play';
      state.match.clock = 134;
      state.match.score = [1, 0];
      resetPositions(state);
      state.ball.x = P.x + P.w * 0.72; state.ball.y = P.y + P.h / 2 - 60;
      state.ball.z = 0; state.ball.vx = 0; state.ball.vy = 0;
      var rian = state.players[4];
      rian.x = state.ball.x - 30; rian.y = state.ball.y + 8;
      rian.px = rian.x - 1; rian.py = rian.y;
      rian.faceX = 1; rian.faceY = 0;
      state.ball.owner = rian;
      state.controlled = rian;
      state.players[8].x = P.x + P.w - 120; state.players[8].y = P.y + P.h / 2 - 40;
      state.players[9].x = P.x + P.w - 60; state.players[9].y = P.y + P.h / 2 + 30;
      state.match.excitement = 0.4;
    } else if (scene === 'goal') {
      state.match.phase = 'goal';
      state.match.clock = 92;
      state.match.score = [2, 0];
      state.match.goalTeam = 0;
      state.match.goalTimer = 2.6;
      state.match.banner = 'GOAL!';
      state.match.message = 'PADI FC score! 2 - 0';
      state.match.excitement = 1;
      resetPositions(state);
      state.ball.x = P.x + P.w - 12; state.ball.y = P.y + P.h / 2 + 10;
      state.ball.z = 0; state.ball.vx = 0; state.ball.vy = 0;
      spawnConfetti(state);
    } else if (scene === 'fulltime') {
      state.match.phase = 'fulltime';
      state.match.clock = 0;
      state.match.score = [2, 1];
      state.match.banner = 'FULL TIME';
      state.match.message = 'PADI FC win the Sawah Cup!';
      state.match.excitement = 0.6;
      resetPositions(state);
      state.ball.x = P.x + P.w / 2; state.ball.y = P.y + P.h / 2;
      spawnConfetti(state);
    }
  }

  SAWAH.match = {
    makeMatch: makeMatch, resetPositions: resetPositions, kickoff: kickoff,
    scoreGoal: scoreGoal, updateMatch: updateMatch, clockText: clockText,
    applyScene: applyScene
  };
})();
