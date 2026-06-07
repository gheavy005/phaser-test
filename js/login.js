var LoginScene = (function () {
  'use strict';

  function LoginScene() {
    Phaser.Scene.call(this, { key: 'LoginScene' });
    this.soundOn = true;
    this.activeField = null;
    this._keyHandler = null;
  }

  LoginScene.prototype = Object.create(Phaser.Scene.prototype);
  LoginScene.prototype.constructor = LoginScene;

  LoginScene.prototype.create = function () {
    var width = this.scale.width;
    var height = this.scale.height;
    var self = this;

    this.cameras.main.fadeIn(500, 0, 0, 0);

    // --- Background ---
    var bg = this.add.graphics();
    bg.fillGradientStyle(0x0e0e2e, 0x0e0e2e, 0x1a1a4e, 0x1a1a4e, 1);
    bg.fillRect(0, 0, width, height);

    // Grid pattern
    var grid = this.add.graphics();
    grid.lineStyle(1, 0x222255, 0.3);
    for (var gx = 0; gx < width; gx += 40) {
      grid.lineBetween(gx, 0, gx, height);
    }
    for (var gy = 0; gy < height; gy += 40) {
      grid.lineBetween(0, gy, width, gy);
    }

    // --- Title ---
    this.add.text(width / 2, 60, 'LOGIN', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '32px',
      color: '#ffffff',
      stroke: '#4488ff',
      strokeThickness: 2,
    }).setOrigin(0.5);

    // --- Sound Toggle ---
    this._createSoundButton(this, width - 50, 30);

    // --- Form Panel ---
    var panelX = width / 2;
    var panelY = height / 2 - 20;
    var panelW = 320;
    var panelH = 280;

    var panel = this.add.graphics();
    panel.fillStyle(0x14143a, 0.95);
    panel.fillRoundedRect(panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 12);
    panel.lineStyle(2, 0x4488ff, 0.6);
    panel.strokeRoundedRect(panelX - panelW / 2, panelY - panelH / 2, panelW, panelH, 12);

    // --- Fields ---
    var fieldW = 260;
    var fieldH = 40;
    var fieldX = panelX - fieldW / 2;
    var nextY = panelY - 70;

    this.add.text(panelX, nextY, 'USERNAME', {
      fontFamily: 'Arial', fontSize: '13px', color: '#88aaff'
    }).setOrigin(0.5, 1);

    nextY += 8;
    this.usernameField = this._createInputField(this, fieldX, nextY, fieldW, fieldH, 'Enter username...', false);

    nextY += fieldH + 20;

    this.add.text(panelX, nextY, 'PASSWORD', {
      fontFamily: 'Arial', fontSize: '13px', color: '#88aaff'
    }).setOrigin(0.5, 1);

    nextY += 8;
    this.passwordField = this._createInputField(this, fieldX, nextY, fieldW, fieldH, 'Enter password...', true);

    // --- Buttons ---
    nextY += fieldH + 25;
    var btnW = 120;
    var btnH = 38;

    this._createButton(this, panelX - btnW / 2 - 8, nextY, btnW, btnH, 'LOGIN', 0x4488ff, function () {
      self._handleLogin();
    });

    this._createButton(this, panelX + btnW / 2 + 8, nextY, btnW, btnH, 'REGISTER', 0x44aa66, function () {
      self._handleRegister();
    });

    // --- Status text ---
    this.statusText = this.add.text(panelX, nextY + 60, '', {
      fontFamily: 'Arial', fontSize: '13px', color: '#ffaa44'
    }).setOrigin(0.5);

    // --- Keyboard handler ---
    this._keyHandler = function (event) {
      self._onKey(event);
    };
    this.input.keyboard.on('keydown', this._keyHandler);
  };

  // ---- Sound Button ----
  LoginScene.prototype._createSoundButton = function (scene, x, y) {
    var self = this;
    var btn = scene.add.graphics();
    btn.fillStyle(0x222255, 0.8);
    btn.fillRoundedRect(x - 18, y - 10, 36, 20, 5);

    var icon = scene.add.text(x, y, '\uD83D\uDD0A', { fontSize: '14px' }).setOrigin(0.5);

    var zone = scene.add.zone(x, y, 40, 24).setInteractive({ useHandCursor: true });

    zone.on('pointerover', function () {
      btn.clear(); btn.fillStyle(0x333377, 0.9); btn.fillRoundedRect(x - 18, y - 10, 36, 20, 5);
    });
    zone.on('pointerout', function () {
      btn.clear(); btn.fillStyle(0x222255, 0.8); btn.fillRoundedRect(x - 18, y - 10, 36, 20, 5);
    });
    zone.on('pointerdown', function () {
      self.soundOn = !self.soundOn;
      icon.setText(self.soundOn ? '\uD83D\uDD0A' : '\uD83D\uDD07');
      scene.tweens.add({ targets: icon, scale: { from: 1.3, to: 1 }, duration: 200, ease: 'Back.easeOut' });
    });
  };

  // ---- Input Field ----
  LoginScene.prototype._createInputField = function (scene, x, y, w, h, placeholder, isPassword) {
    var self = this;
    var bg = scene.add.graphics();
    this._drawFieldBg(bg, x, y, w, h, false);

    var placeholderText = scene.add.text(x + 12, y + h / 2, placeholder, {
      fontFamily: 'Arial', fontSize: '14px', color: '#556688'
    }).setOrigin(0, 0.5);

    var valueText = scene.add.text(x + 12, y + h / 2, '', {
      fontFamily: 'Arial', fontSize: '14px', color: '#ffffff'
    }).setOrigin(0, 0.5);

    var cursor = scene.add.text(x + 12, y + h / 2, '\u2502', {
      fontFamily: 'Arial', fontSize: '14px', color: '#4488ff'
    }).setOrigin(0, 0.5).setVisible(false);

    var blinkTween = scene.tweens.add({
      targets: cursor, alpha: { from: 1, to: 0 },
      duration: 500, yoyo: true, repeat: -1, paused: true
    });

    var zone = scene.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true });

    var field = {
      value: '', isPassword: isPassword,
      bg: bg, placeholderText: placeholderText, valueText: valueText,
      cursor: cursor, blinkTween: blinkTween, zone: zone,
      x: x, y: y, w: w, h: h, active: false
    };

    zone.on('pointerdown', function () {
      self._setActiveField(field);
    });

    return field;
  };

  LoginScene.prototype._drawFieldBg = function (bg, x, y, w, h, active) {
    bg.clear();
    bg.fillStyle(0x0a0a22, 1);
    bg.fillRoundedRect(x, y, w, h, 6);
    bg.lineStyle(active ? 2 : 1, 0x4488ff, active ? 1 : 0.5);
    bg.strokeRoundedRect(x, y, w, h, 6);
  };

  LoginScene.prototype._setActiveField = function (field) {
    // Deactivate old
    if (this.activeField) {
      this.activeField.active = false;
      this.activeField.cursor.setVisible(false);
      this.activeField.blinkTween.pause();
      this._drawFieldBg(this.activeField.bg, this.activeField.x, this.activeField.y, this.activeField.w, this.activeField.h, false);
    }

    // Activate new
    field.active = true;
    field.cursor.setVisible(true);
    field.blinkTween.resume();
    this._updateCursorPosition(field);
    this._drawFieldBg(field.bg, field.x, field.y, field.w, field.h, true);
    this.activeField = field;
  };

  LoginScene.prototype._updateCursorPosition = function (field) {
    field.cursor.setX(field.x + 12 + field.valueText.width + 1);
  };

  // ---- Button ----
  LoginScene.prototype._createButton = function (scene, x, y, w, h, label, color, callback) {
    var bg = scene.add.graphics();
    var cx = x - w / 2;
    var cy = y - h / 2;

    function draw(fill, alpha) {
      bg.clear(); bg.fillStyle(fill, alpha || 1); bg.fillRoundedRect(cx, cy, w, h, 8);
    }
    draw(color);

    var text = scene.add.text(x, y, label, {
      fontFamily: 'Arial Black, Arial', fontSize: '14px', color: '#ffffff'
    }).setOrigin(0.5);

    var zone = scene.add.zone(x, y, w, h).setInteractive({ useHandCursor: true });

    zone.on('pointerover', function () { draw(color, 0.8); text.setScale(1.05); });
    zone.on('pointerout', function () { draw(color, 1); text.setScale(1); });
    zone.on('pointerdown', function () {
      scene.tweens.add({
        targets: [text, bg], scale: { from: 0.95, to: 1 },
        duration: 150, ease: 'Back.easeOut'
      });
      callback();
    });
  };

  // ---- Actions ----
  LoginScene.prototype._handleLogin = function () {
    var user = this.usernameField.value;
    var pass = this.passwordField.value;
    if (!user || !pass) { this._showStatus('Please fill in both fields'); return; }
    this._showStatus('Logging in as ' + user + '...');
  };

  LoginScene.prototype._handleRegister = function () {
    var user = this.usernameField.value;
    var pass = this.passwordField.value;
    if (!user || !pass) { this._showStatus('Please fill in both fields'); return; }
    this._showStatus('Registering ' + user + '...');
  };

  LoginScene.prototype._showStatus = function (msg) {
    var self = this;
    this.statusText.setText(msg);
    this.statusText.setAlpha(0);
    this.tweens.add({ targets: this.statusText, alpha: { from: 0, to: 1 }, duration: 200 });
    this.time.delayedCall(2000, function () {
      self.tweens.add({ targets: self.statusText, alpha: 0, duration: 300 });
    });
  };

  // ---- Keyboard ----
  LoginScene.prototype._onKey = function (event) {
    var field = this.activeField;
    if (!field || !field.active) return;

    if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.BACKSPACE) {
      if (field.value.length > 0) {
        field.value = field.value.slice(0, -1);
        this._updateFieldDisplay(field);
      }
    } else if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.TAB) {
      event.preventDefault();
      if (field === this.usernameField) {
        this._setActiveField(this.passwordField);
      } else {
        this._setActiveField(this.usernameField);
      }
    } else if (event.keyCode === Phaser.Input.Keyboard.KeyCodes.ENTER) {
      this._handleLogin();
    } else if (event.key && event.key.length === 1 && field.value.length < 20) {
      field.value += event.key;
      this._updateFieldDisplay(field);
    }
  };

  LoginScene.prototype._updateFieldDisplay = function (field) {
    var display = field.isPassword ? '\u25CF'.repeat(field.value.length) : field.value;
    field.valueText.setText(display);
    field.placeholderText.setVisible(field.value.length === 0);
    this._updateCursorPosition(field);
  };

  return LoginScene;
})();
