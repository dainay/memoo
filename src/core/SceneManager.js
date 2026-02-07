export class SceneManager {
  constructor(ctx) {
    this.ctx = ctx;
    this.stack = [];
  }

  getCurrent() {
    return this.stack[this.stack.length - 1] || null;
  }

  exit() {}

  replace(scene, params) {
    const old = this.stack.pop();
    if (old) old.exit();
    scene.enter(this.ctx, params);
    this.stack.push(scene);
  }

  update(dt) {
    this.getCurrent()?.update(dt, this.ctx);
  }

  draw() {
    this.getCurrent()?.draw(this.ctx);
  }
}
