// Sawah Cup players: 5v5 squads, formation spots, the controlled player,
// simple AI (support runs, pressing, keeper dives, shoot/pass choices)
// and stamina for sprinting.
(function () {
  'use strict';
  var SAWAH = window.SAWAH || (window.SAWAH = {});

  function formationSpot(team, role, attackDir) {
    var P = SAWAH.PITCH;
    var cx = P.x + P.w / 2;
    var cy = P.y + P.h / 2;
    var f = attackDir;
    if (role === 'gk') return { x: cx - f * (P.w / 2 - 46), y: cy };
    if (role === 'df') return { x: cx - f * (P.w * 0.28), y: cy - 120 };
    if (role === 'mf') return { x: cx - f * (P.w * 0.10), y: cy + 130 };
    return { x: cx + f * (P.w * 0.22), y: cy + (role === 'fw' ? -150 : 150) };
  }

  function makePlayers() {
    var players = [];
    SAWAH.TEAMS.forEach(function (team, ti) {
      team.squad.forEach(function (m, mi) {
        var spot = formationSpot(team, m.role, team.attackDir);
        // Second forward takes the opposite wing.
        if (m.role === 'fw' && mi === 4) spot.y = SAWAH.PITCH.y + SAWAH.PITCH.h / 2 + 150;
        players.push({
          team: ti, name: m.name, num: m.num, role: m.role,
          x: spot.x, y: spot.y, px: spot.x, py: spot.y,
          vx: 0, vy: 0, homeX: spot.x, homeY: spot.y,
          stamina: 100, tackleCd: 0, think: Math.random()
        });
      });
    });
    return players;
  }

  function nearestTo(players, x, y, team) {
    var best = null, bd = 1e9, i, p, d;
    for (i = 0; i < players.length; i++) {
      p = players[i];
      if (typeof team === 'number' && p.team !== team) continue;
      d = Math.hypot(p.x - x, p.y - y);
      if (d < bd) { bd = d; best = p; }
    }
    return { player: best, dist: bd };
  }

  function clampToPitch(p) {
    var P = SAWAH.PITCH;
    p.x = Math.max(P.x + 14, Math.min(P.x + P.w - 14, p.x));
    p.y = Math.max(P.y + 14, Math.min(P.y + P.h - 14, p.y));
  }

  function movePlayer(p, tx, ty, speed, dt) {
    var dx = tx - p.x, dy = ty - p.y;
    var d = Math.hypot(dx, dy);
    if (d < 4) { p.vx = 0; p.vy = 0; return; }
    var s = Math.min(speed, d / Math.max(dt, 0.001));
    p.vx = dx / d * s; p.vy = dy / d * s;
    p.px = p.x; p.py = p.y;
    p.x += p.vx * dt; p.y += p.vy * dt;
    clampToPitch(p);
  }

  // The controlled player runs with the keys; sprint drains stamina.
  function updateControlled(p, dt) {
    var mv = SAWAH.input.moveVector();
    var sprint = SAWAH.input.sprinting() && p.stamina > 5 && (mv.x !== 0 || mv.y !== 0);
    var speed = sprint ? 330 : 235;
    if (sprint) p.stamina = Math.max(0, p.stamina - 32 * dt);
    else p.stamina = Math.min(100, p.stamina + 16 * dt);
    p.px = p.x; p.py = p.y;
    p.x += mv.x * speed * dt;
    p.y += mv.y * speed * dt;
    p.vx = mv.x * speed; p.vy = mv.y * speed;
    clampToPitch(p);
    if (mv.x !== 0 || mv.y !== 0) { p.faceX = mv.x; p.faceY = mv.y; }
    if (p.faceX === undefined) { p.faceX = 1; p.faceY = 0; }
  }

  function updateKeeper(p, ball, dt) {
    var P = SAWAH.PITCH;
    var cy = P.y + P.h / 2;
    var goalX = p.team === 0 ? P.x + 34 : P.x + P.w - 34;
    var tx = goalX, ty = cy + (ball.y - cy) * 0.45;
    var ballNear = Math.abs(ball.x - goalX) < 300 && ball.z < 60;
    if (ballNear) { tx = goalX + (p.team === 0 ? 14 : -14); ty = ball.y; }
    movePlayer(p, tx, ty, ballNear ? 300 : 200, dt);
  }

  // One AI brain for outfield players: chase when defending, support when
  // attacking, carry the ball toward goal, pass when pressed, shoot in range.
  function updateAI(p, ball, players, match, dt) {
    var P = SAWAH.PITCH;
    var myGoalX = p.team === 0 ? P.x : P.x + P.w;
    var oppGoalX = p.team === 0 ? P.x + P.w : P.x;
    var cy = P.y + P.h / 2;
    var iAmCarrier = ball.owner === p;
    var myTeamHas = ball.owner && ball.owner.team === p.team;
    var speed = 225;
    if (p.tackleCd > 0) p.tackleCd -= dt;
    if (p.role === 'gk') { updateKeeper(p, ball, dt); return; }
    if (iAmCarrier) {
      var distGoal = Math.hypot(oppGoalX - p.x, cy - p.y);
      var press = nearestTo(players, p.x, p.y, 1 - p.team);
      if (distGoal < 270) {
        SAWAH.ball.kickBall(ball, oppGoalX, cy + (Math.random() * 60 - 30), 0.75, true);
        return;
      }
      if (press.dist < 46) {
        // Pressed: pass to the most open teammate upfield.
        var best = null, bs = -1e9;
        for (var i = 0; i < players.length; i++) {
          var t = players[i];
          if (t.team !== p.team || t === p || t.role === 'gk') continue;
          var up = (t.x - p.x) * (p.team === 0 ? 1 : -1);
          var open = nearestTo(players, t.x, t.y, 1 - p.team).dist;
          var sc = up * 0.6 + open;
          if (sc > bs) { bs = sc; best = t; }
        }
        if (best) { SAWAH.ball.passBall(ball, p, best); return; }
      }
      movePlayer(p, oppGoalX, cy + (p.y - cy) * 0.4, speed, dt);
      return;
    }
    if (myTeamHas) {
      // Support run: hold a lane ahead of the ball.
      var dir = p.team === 0 ? 1 : -1;
      var tx = ball.x + dir * 130 + (p.homeX - (P.x + P.w / 2)) * 0.35;
      var ty = p.homeY + (ball.y - cy) * 0.25;
      movePlayer(p, tx, ty, speed * 0.9, dt);
      return;
    }
    // Defending: the nearest outfield player presses the ball.
    var near = nearestTo(players, ball.x, ball.y, p.team);
    var pressing = near.player === p;
    if (pressing) {
      movePlayer(p, ball.x, ball.y, speed * 1.06, dt);
      // Tackle: win a loose or dribbled ball when close.
      if (ball.owner && ball.owner.team !== p.team && !ball.loose) {
        var d = Math.hypot(ball.x - p.x, ball.y - p.y);
        if (d < 26 && p.tackleCd <= 0) {
          ball.owner = p; p.tackleCd = 1.2;
          SAWAH.audio.kick(0.2);
        }
      }
    } else {
      // Everyone else drops between ball and own goal.
      var gx = myGoalX;
      var tx2 = ball.x + (gx - ball.x) * 0.45;
      var ty2 = p.homeY * 0.6 + ball.y * 0.4;
      movePlayer(p, tx2, ty2, speed * 0.85, dt);
    }
  }

  // Whoever is closest to the ball on the human team becomes controlled
  // after a pass, a tackle, or when the player presses Q.
  function autoSwitch(state) {
    var near = nearestTo(state.players, state.ball.x, state.ball.y, 0);
    if (near.player && near.player.role !== 'gk' && near.dist < 400) state.controlled = near.player;
  }

  SAWAH.players = {
    makePlayers: makePlayers, nearestTo: nearestTo,
    updateControlled: updateControlled, updateAI: updateAI, autoSwitch: autoSwitch
  };
})();
