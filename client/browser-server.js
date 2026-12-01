(function (global) {
  function BrowserGameServer(localId, emit) {
    this.players = {};
    this.emit = emit;
    this.aiId = 'AIID';
    this.players[this.aiId] = GamePlayer.create(this.aiId);
    this.players[this.aiId].it = true;
    this.players[this.aiId].randomTime = 0;
    this.addPlayer(localId, emit);
    this.interval = setInterval(this.update.bind(this), 16);
  }

  BrowserGameServer.prototype.initialData = function (player) {
    return {
      id: player.id,
      size: GameMap.size,
      width: GameMap.width,
      height: GameMap.height,
      position: player.position,
      rotation: player.rotation,
      lens: player.lens,
      angle: player.angle,
      aspect: GameMap.width / GameMap.height,
      scale: 1
    };
  };

  BrowserGameServer.prototype.addPlayer = function (id, emit) {
    if (this.players[id]) return;

    var player = GamePlayer.create(id);
    player.socket = { emit: emit };
    this.players[id] = player;
    emit('initialData', this.initialData(player));
  };

  BrowserGameServer.prototype.removePlayer = function (id) {
    delete this.players[id];
    if (Object.keys(this.players).length === 1) {
      this.players[this.aiId].it = true;
      return;
    }

    var someoneIsIt = Object.keys(this.players).some(function (playerId) {
      return this.players[playerId].it;
    }, this);
    if (!someoneIsIt) this.players[this.aiId].it = true;
  };

  BrowserGameServer.prototype.receive = function (id, eventName, data) {
    var player = this.players[id];
    if (!player) return;

    var handler = GameEvents[eventName];
    if (handler) handler.call(player, data);
  };

  BrowserGameServer.prototype.update = function () {
    var pack = [];
    Object.keys(this.players).forEach(function (id) {
      var player = this.players[id];
      if (id === this.aiId) GameAI.randomMove(player);
      player.updatePosition(this.players);
      pack.push({
        x: player.position.x,
        y: player.position.y,
        z: player.rotation.z,
        id: player.id,
        it: player.it
      });
    }, this);

    Object.keys(this.players).forEach(function (id) {
      if (id !== this.aiId) this.players[id].socket.emit('newPositions', pack);
    }, this);
  };

  BrowserGameServer.prototype.destroy = function () {
    clearInterval(this.interval);
  };

  global.BrowserGameServer = BrowserGameServer;
})(window);
