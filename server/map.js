var GameMap = {
  width: 1366,
  height: 768,
  size: 30,
  randomGridPosition: function (width) {
    return Math.floor(Math.random()*width/this.size)*this.size; 
  },
  limit: function (width) {
    return Math.floor(width/this.size)*this.size;
  }
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = GameMap;
} else {
  window.GameMap = GameMap;
}