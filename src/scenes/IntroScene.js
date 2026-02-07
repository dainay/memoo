import { Scene } from "../core/Scene.js";
import { playSound } from "../music/music.js";
import { Particle } from "../particles/Particle.js";
import { textToPoints } from "../utils/utils.js";

export class IntroScene extends Scene {
  constructor(appCtx) {
    super(appCtx);
    this.name = "Intro";
    this.t = 0;
    this.totalDuration = 16500;
    this.timeOfExplosion = 12410;
    this.blackoutDuration = 12400;
    this.entranceParticles = [];
    this.entranceParticlesQuantity = 50;
    this.texts = [
      { text: "Do you know ", timeOn: 1000, timeOff: 4500, memory: false },
      { text: " what are ", timeOn: 4800, timeOff: 8300, memory: false },
      { text: " your", timeOn: 8500, timeOff: 13000, memory: true },
    ];
  }

  enter(params) {
    this.t = 0;
    this.particles = [];

    //we recieve points to draw to create text

    const fontFamily = "'first', system-ui, sans-serif";
    const targets = textToPoints({
      text: "Memories",
      font: `${Math.floor(this.appCtx.canvas.height * 0.2)}px ${fontFamily}`,
      step: 3,
      threshold: 250,
      w: this.appCtx.canvas.width,
      h: this.appCtx.canvas.height,
    });

    //we create table of particles on each point that we have to draw (around 1000 for curent text)
    for (let i = 0; i < targets.length; i++) {
      let newParticle = new Particle(targets[i].x, targets[i].y);

      this.particles.push(newParticle);
    }

    setTimeout(() => {
      playSound();
    }, this.timeOfExplosion - 500);

    for (let i = 0; i < this.entranceParticlesQuantity; i++) {
      let newParticle = new Particle(
        Math.random() * this.appCtx.canvas.width,
        Math.random() * this.appCtx.canvas.height
      );

      this.entranceParticles.push(newParticle);
    }
  }

  update(dt) {
    this.t += dt; // avance in time for the current scene

    if (this.t >= this.timeOfExplosion) {
      for (let i = 0; i < this.particles.length; i++) {
        this.particles[i].randomUpdate();
      }
    }

    // if time is over  call onDone function that was given from main.js to change the scene on callback
    if (this.t >= this.totalDuration) {
      this.onDone?.({ particles: this.particles });
    }

    if (this.t < this.timeOfExplosion) {
      for (let i = 0; i < this.entranceParticles.length; i++) {
        this.entranceParticles[i].randomUpdate(0.2);
      }
    }
  }

  draw() {
    const { ctx, canvas } = this.appCtx;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.t < this.blackoutDuration) {
      ctx.save();
      ctx.fillStyle = "rgba(13, 15, 29, 0.96)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    ctx.save();
    for (const p of this.entranceParticles) {
      p.draw(ctx, "rgba(209, 209, 209, 0.21)");
    }
    ctx.restore();

    for (let i = 0; i < this.texts.length; i++) {
      const { text, timeOn, timeOff, memory } = this.texts[i];
      if (this.t >= timeOn && this.t <= timeOff) {
        ctx.save();
        // Fade in
        let alpha = 1;
        const fadeDuration = 1000;
        if (this.t < timeOn + fadeDuration) {
          alpha = (this.t - timeOn) / fadeDuration;
        } else if (this.t > timeOff - fadeDuration) {
          alpha = (timeOff - this.t) / fadeDuration;
        }
        alpha = Math.max(0, Math.min(1, alpha));
        ctx.globalAlpha = alpha;
        ctx.font = `${Math.floor(
          this.appCtx.canvas.height * 0.08
        )}px hand, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff";
        ctx.fillText(
          text,
          canvas.width / 2,
          canvas.height * (memory ? 0.4 : 0.5)
        );

        if (memory) {
          ctx.save();
          ctx.font = `${Math.floor(
            this.appCtx.canvas.height * 0.2
          )}px first, system-ui, sans-serif`;
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "#fff";
          ctx.fillText("Memories", canvas.width / 2, canvas.height * 0.5);
          ctx.restore();
        }

        ctx.restore();
      }
    }

    if (this.t >= this.blackoutDuration - 100) {
      ctx.save();
      for (const p of this.particles) {
        p.draw(ctx, "rgba(66, 93, 148, 0.9)");
      }
      ctx.restore();
    }
  }
}
