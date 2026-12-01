var GameAI = {
  randomMove: function(player) {
    // random ai movement
    if (player.randomTime <= 0) {
      player.randomTime = 10 + Math.random() * 25;
      var move = Math.random() > 0.2;
      if (move) {
        var moveH = Math.random() > 0.5;
        if (moveH) {
          if (player.position.x <= 0.5) {
            player.pressingLeft = true;
            player.pressingRight = false;
          } else if (player.position.x >= 9) {
            player.pressingLeft = false;
            player.pressingRight = true;
          } else {
            var leftOrRight = Math.random() > 1;
            player.pressingLeft = leftOrRight;
            player.pressingRight = !leftOrRight
          }
        }
        var moveV = Math.random() > 0.5;
        if (moveV) {
          if (player.position.y <= 0.5) {
            player.pressingDown = true;
            player.pressingUp = false;
          } else if (player.position.y >= 9) {
            player.pressingDown = false;
            player.pressingUp = true;
          } else {
            var upOrDown = Math.random() > 1;
            player.pressingUp = upOrDown;
            player.pressingDown = !upOrDown;
          }
        }
      }
    }
    player.randomTime -= 1;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameAI;
} else {
  window.GameAI = GameAI;
}
