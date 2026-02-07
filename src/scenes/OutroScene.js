import { Scene } from "../core/Scene.js";
import { Particle } from "../particles/Particle.js";

import { textToPoints } from "../utils/utils.js";
import { backgroundMusicController } from "../music/music.js";

export class OutroScene extends Scene {
  constructor(appCtx) {
    super(appCtx);
    this.name = "Outro";
    this.t = 0;

    this.blackoutDuration = 3400;
    this.endTime = 25000;
    this.texts = [
      {
        text: "All that we create ",
        timeOn: 4000,
        timeOff: 7500,
        memory: false,
      },
      {
        text: "will one day become who we were. ",
        timeOn: 8500,
        timeOff: 12000,
        memory: false,
      },
      {
        text: "So create yourself — with love.",
        timeOn: 12500,
        timeOff: 32000,
        memory: true,
      },
    ];

    this.heartTime = 15000;
    this.heartParticles = [];
    this.heartTarget = [];
  }

  enter(ctx, params) {
    this.t = 0;

    backgroundMusicController("outro");

    this.particles = params?.particles || [];

    const fontFamily =
      "'Segoe UI Symbol','Apple Color Emoji','Noto Color Emoji','Arial Unicode MS',system-ui,sans-serif";

    const targets = textToPoints({
      text: "❤",
      font: `${Math.floor(this.appCtx.canvas.height * 0.07)}px ${fontFamily}`,
      step: 3,
      threshold: 180, //level of alpha to consider a point
      w: this.appCtx.canvas.width,
      h: this.appCtx.canvas.height,
    });

    this.heartParticles = [];
    for (let i = 0; i < targets.length; i++) {
      const pt = targets[i];
      const p = new Particle(
        Math.random() * this.appCtx.canvas.width + (Math.random() * 50 - 25),
        Math.random() * this.appCtx.canvas.height + (Math.random() * 50 - 25)
      );
      p.targetX = pt.x;
      p.targetY = pt.y;
      p.startTime = Math.random() * 2000;
      p.speed = 0.02 + Math.random() * 0.006;
      this.heartParticles.push(p);
    }

    console.log("Heart targets:", targets);
  }

  update(dt) {
    this.t += dt;

    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].randomUpdate();
    }

    for (let i = 0; i < this.heartParticles.length; i++) {
      const p = this.heartParticles[i];

      if (this.t < this.heartTime + p.startTime) {
        p.randomUpdate();
        continue;
      }

      p.targetUpdate(0.8, 2.5);
    }
  }

  draw() {
    const { ctx, canvas } = this.appCtx;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.t > this.blackoutDuration) {
      ctx.save();

      const fadeDuration = 1000;
      let alpha =
        Math.min(1, (this.t - this.blackoutDuration) / fadeDuration) * 0.96;
      ctx.fillStyle = `rgba(20, 20, 20, ${alpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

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
          this.appCtx.canvas.height * 0.05
        )}px hand, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#fff";
        ctx.fillText(
          text,
          canvas.width / 2,
          canvas.height * (memory ? 0.4 : 0.5)
        );

        ctx.restore();
      }

      ctx.save();
      for (const p of this.particles) {
        p.draw(ctx, "rgba(39, 68, 126, 0.56)");
      }
      ctx.restore();
    }

    // if (this.t >= this.heartTime) {
    ctx.save();
    for (const p of this.heartParticles) {
      p.draw(ctx, "rgba(116, 10, 10, 0.9)");
    }
    ctx.restore();
    // }

    if (this.t > this.endTime) {
      ctx.save();

      const fadeDuration = 2000;
      const progress = Math.min(1, (this.t - this.endTime) / fadeDuration);
      const alpha = progress;

      ctx.fillStyle = `rgba(30, 30, 30, ${alpha})`;
      ctx.fillRect(0, 0, this.appCtx.canvas.width, this.appCtx.canvas.height);

      ctx.restore();
    }
  }
}
