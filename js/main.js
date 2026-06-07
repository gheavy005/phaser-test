// Phaser Menu Game — Main Entry
// No bundler needed — just open index.html in a browser

var config = {
  type: Phaser.AUTO,
  width: 480,
  height: 720,
  backgroundColor: '#0a0a1a',
  parent: document.body,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  scene: [SplashScene, LoginScene],
  input: {
    keyboard: true
  }
};

var game = new Phaser.Game(config);
