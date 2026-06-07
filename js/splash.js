var SplashScene = (function () {
  'use strict';

  function SplashScene() {
    Phaser.Scene.call(this, { key: 'SplashScene' });
  }

  SplashScene.prototype = Object.create(Phaser.Scene.prototype);
  SplashScene.prototype.constructor = SplashScene;

  SplashScene.prototype.create = function () {
    var width = this.scale.width;
    var height = this.scale.height;
    var self = this;

    // --- Background ---
    var bg = this.add.graphics();
    bg.fillGradientStyle(0x0a0a2e, 0x0a0a2e, 0x1a1a4e, 0x1a1a4e, 1);
    bg.fillRect(0, 0, width, height);

    // --- Floating particles ---
    this.particles = [];
    for (var i = 0; i < 30; i++) {
      var dot = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        Phaser.Math.Between(1, 3),
        0x4488ff,
        Phaser.Math.FloatBetween(0.2, 0.6)
      );
      dot.speed = Phaser.Math.FloatBetween(0.2, 0.8);
      this.particles.push(dot);
    }

    // --- Game Title ---
    var title = this.add.text(width / 2, height / 2 - 40, 'MY GAME', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '52px',
      color: '#ffffff',
      stroke: '#4488ff',
      strokeThickness: 4,
      shadow: { offsetX: 2, offsetY: 2, color: '#000', blur: 8, fill: true }
    }).setOrigin(0.5);

    // --- Subtitle ---
    var subtitle = this.add.text(width / 2, height / 2 + 30, 'Loading...', {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#88aaff',
    }).setOrigin(0.5);

    // --- Pulsing animation on title ---
    this.tweens.add({
      targets: title,
      scale: { from: 1, to: 1.05 },
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // --- Loading bar ---
    this.add.rectangle(width / 2, height / 2 + 70, 200, 8, 0x222244).setOrigin(0.5);
    var barFill = this.add.rectangle(width / 2 - 100, height / 2 + 70, 0, 6, 0x4488ff).setOrigin(0, 0.5);

    this.tweens.add({
      targets: barFill,
      displayWidth: 200,
      duration: 4000,
      ease: 'Power2',
      onComplete: function () {
        subtitle.setText('Ready!');
        self.tweens.add({
          targets: subtitle,
          alpha: 0,
          duration: 500
        });
      }
    });

    // --- Auto-transition after 5 seconds ---
    this.time.delayedCall(5000, function () {
      self.cameras.main.fadeOut(500, 0, 0, 0);
      self.cameras.main.once('camerafadeoutcomplete', function () {
        self.scene.start('LoginScene');
      });
    });
  };

  SplashScene.prototype.update = function () {
    for (var i = 0; i < this.particles.length; i++) {
      var dot = this.particles[i];
      dot.y -= dot.speed;
      if (dot.y < -5) {
        dot.y = this.scale.height + 5;
        dot.x = Phaser.Math.Between(0, this.scale.width);
      }
    }
  };

  return SplashScene;
})();
