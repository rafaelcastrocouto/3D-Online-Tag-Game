
var GameEvents = {
  keyPress: function(data){
		if(data.inputId === 'left')
			this.pressingLeft = data.state;
		else if(data.inputId === 'right')
			this.pressingRight = data.state;
		else if(data.inputId === 'up')
			this.pressingUp = data.state;
		else if(data.inputId === 'down')
			this.pressingDown = data.state;
	},
  mousePress: function (data) {
    this.pressingMouse = data.state;
  },
  mouseMove: function (data) {
    if (this.pressingMouse) {
      this.rotation.z += this.angle*(data.x);
    }
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameEvents;
} else {
  window.GameEvents = GameEvents;
}