(function (global) {
  var socketIo = global.io;
  var localId;
  var network;
  var server;
  var hostId;
  var links = {};
  var listeners = {};
  var started = false;
  var electionTimer;

  function dispatch(eventName, data) {
    (listeners[eventName] || []).slice().forEach(function (callback) {
      callback(data);
    });
  }

  function PeerSocket() {}

  PeerSocket.prototype.on = function (eventName, callback) {
    (listeners[eventName] = listeners[eventName] || []).push(callback);
    return this;
  };

  PeerSocket.prototype.emit = function (eventName, data) {
    if (!started) return;

    if (server && hostId === localId) {
      server.receive(localId, eventName, data);
    } else if (hostId && links[hostId]) {
      links[hostId]({
        type: 'game-event',
        eventName: eventName,
        data: data
      });
    }
    return this;
  };

  function credentials() {
    var config = global.NET4WEB_CONFIG || {};
    var token = config.token || sessionStorage.getItem('net4web-token') || 'PGo5TJg0NwsPy03UjV-S8V9r5NfDJQiri6oYqcvh_eitIvOu9_Sx3DP1F1hS50hK';
    var channelId = config.channelId || sessionStorage.getItem('net4web-channel') || '01GVQDK26HWZQ8KKJ78C1AMWVY';

    if (!token) {
      token = global.prompt('Enter the 4web signaling bot token:');
      if (!token) throw new Error('A 4web signaling token is required.');
      sessionStorage.setItem('net4web-token', token);
    }
    if (!channelId) {
      channelId = global.prompt('Enter the 4web signaling channel ID:');
      if (!channelId) throw new Error('A 4web signaling channel ID is required.');
      sessionStorage.setItem('net4web-channel', channelId);
    }

    return { token: token, channelId: channelId };
  }

  function sendToPeer(id, packet) {
    if (links[id]) links[id](packet);
  }

  function startServer() {
    if (server) return;

    server = new BrowserGameServer(localId, dispatch);
    Object.keys(links).forEach(function (peerId) {
      server.addPlayer(peerId, function (eventName, data) {
        sendToPeer(peerId, {
          type: 'game-event',
          eventName: eventName,
          data: data
        });
      });
    });
  }

  function becomeHost(id) {
    if (!id) return;

    if (hostId !== id && server) {
      server.destroy();
      server = null;
    }
    hostId = id;
    if (hostId === localId) startServer();
  }

  function scheduleElection() {
    clearTimeout(electionTimer);
    electionTimer = setTimeout(function () {
      var peers = Object.keys(links).concat(localId).filter(Boolean).sort();
      becomeHost(peers[0]);
    }, 750);
  }

  function announcePeer(id, send) {
    links[id] = send;
    scheduleElection();
    send({
      type: 'hello',
      hostId: hostId,
      isHost: hostId === localId
    });
    if (server && hostId === localId) {
      server.addPlayer(id, function (eventName, data) {
        sendToPeer(id, {
          type: 'game-event',
          eventName: eventName,
          data: data
        });
      });
    }
  }

  function startPeerNetwork() {
    if (started) return;
    started = true;

    var auth = credentials();
    network = global.net4web({
      token: auth.token,
      channelId: auth.channelId
    });

    network.on('open', function (event) {
      localId = event.detail.id;
      hostId = localId;
    });

    network.on('connection', function (event) {
      announcePeer(event.detail.id, event.detail.send);
    });

    network.on('data', function (event) {
      var packet = event.detail.content.data;
      var peerId = event.detail.id;
      if (!packet || typeof packet !== 'object') return;

      if (packet.type === 'hello') {
        scheduleElection();
        if (server && hostId === localId) {
          server.addPlayer(peerId, function (eventName, data) {
            sendToPeer(peerId, {
              type: 'game-event',
              eventName: eventName,
              data: data
            });
          });
        }
      } else if (packet.type === 'game-event' && server && hostId === localId) {
        server.receive(peerId, packet.eventName, packet.data);
      } else if (
        packet.type === 'game-event' &&
        packet.eventName === 'initialData' &&
        packet.data &&
        packet.data.id === peerId
      ) {
        hostId = peerId;
        dispatch(packet.eventName, packet.data);
      } else if (packet.type === 'game-event' && peerId === hostId) {
        dispatch(packet.eventName, packet.data);
      }
    });

    network.on('left', function (event) {
      var id = event.detail.id;
      delete links[id];
      if (server && hostId === localId) server.removePlayer(id);
      scheduleElection();
    });

    network.on('error', function (event) {
      var detail = event.detail || {};
      console.error('4web networking error:', detail.error || detail.err || event);
    });

    network.on('ready', function () {
      if (typeof global.__GAME_DEVTOOLS_REPORT__ === 'function') {
        global.__GAME_DEVTOOLS_REPORT__('network-ready', {});
      }
      scheduleElection();
    });
  }

  global.io = function () {
    var transport = new URLSearchParams(global.location.search).get('transport');
    var localServer = ['localhost', '127.0.0.1'].includes(global.location.hostname);
    if (transport === 'socketio' || (!transport && localServer)) return socketIo();

    global.addEventListener('net4web-ready', startPeerNetwork, { once: true });
    return new PeerSocket();
  };
})(window);
