var camera = {
	render: function() {
		camera.started = true;
		if (player.isIt) {
			ctx.fillStyle = map.color;
			ctx.fillRect(0, 0, canvas.width, canvas.height);
			//drunk effect
		} else ctx.clearRect(0, 0, canvas.width, canvas.height);
		utils.gizmo(1);
		for (var i = 0; i < 13; i++) {
			utils.box('yellow', -2, -2 + i, 0, 1);
			utils.box('yellow', 11, 11 - i, 0, 1);
			utils.box('yellow', -2 + i, 11, 0, 1);
			utils.box('yellow', 11 - i, -2, 0, 1);
		}
		// boxes around the map
		for (var i = 0; i < player.data.length; i++) {
			var p = player.data[i];
			var color = player.others;
			if (p.it) {
				color = player.it;
			}
			if (p.id == player.id) {
				camera.position.x = p.x;
				camera.position.y = p.y;
				camera.rotation.z = p.z;
				//set player camera position and rotation
				player.isIt = p.it;
				if (player.isIt) {
					var randx = Math.random() * 6 - 3;
					var randy = Math.random() * 6 - 3;
					camera.position.x += randx / 120;
					camera.position.y += randy / 120;
					//shake effet
				}
			} else {
				utils.box(color, p.x - 0.25, p.y - 0.25, 0, 0.5, 0.5, 1.6);
				utils.box(color, p.x - 0.15, p.y - 0.15, 1.65, 0.3, 0.3, 0.3);
				//draw other players
			}
		}
		requestAnimationFrame(camera.render);
	},
	clamp: function(p) {
		var d = {
			x: p.x - camera.position.x,
			y: p.y - camera.position.y
		};
		var a = -Math.atan2(d.y, d.x) + utils.pih;
		var pa = utils.mod(a, utils.pi2);
		var ca = utils.mod(-camera.rotation.z + Math.PI, utils.pi2);
		var l = 1.3;
		if (Math.abs(pa - ca) > l) {
			pa = utils.mod(pa + utils.pih, utils.pi2);
			ca = utils.mod(ca + utils.pih, utils.pi2);
		}
		return Math.abs(pa - ca) < l;
	},
	resize: function() {
		var aspect = document.body.offsetWidth / document.body.offsetHeight;
		if (map.aspect && aspect < map.aspect) {
			canvas.width = document.body.offsetWidth;
			canvas.height = canvas.width / map.aspect;
		} else {
			canvas.height = document.body.offsetHeight;
			canvas.width = canvas.height * map.aspect;
		}
		camera.lens.x = canvas.width / 2;
		camera.lens.y = canvas.height / 2;
		camera.lens.z = 800 * document.body.offsetWidth / map.width;
	}
};
window.addEventListener('resize', camera.resize);
