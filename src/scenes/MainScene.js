import { Scene } from "../core/Scene.js";
import { Particle } from "../particles/Particle.js";
import { pointsFromImage } from "../utils/utils.js";
import { getPhoto } from "../utils/getPhoto.js";
import { playSound } from "../music/music.js";

export class MainScene extends Scene {
  constructor(appCtx, params = {}) {
    super(appCtx);
    this.name = "Main";
    this.t = 0;
    this.duration = 8600;
    this.particles = [];

    this.freeParticles = [];
    this.loading = true;

    this.photo = params.photo;
    this.photoPosition = params.photoPosition;
    this.captions = params.captions;

    this.mode = "chaos"; // 'chaos' | 'morph' | 'assembled'
    this.attract = 0.0008; 
    this.damp = 0.85; 
    this.closeEps = 0.6; 

    this.mouse = params.mouse; // mouse: { x: 0, y: 0, inside: false, radius: 50, strength: 5, phrase: "forget it ?" },
  }

  async enter(ctx, params) {
    this.t = 0;
    this.particles = params?.particles || [];
    this.mode = "chaos";
    this._loading = true;

    this._clicked = false;
    this._onClick = () => {
      if (this._clicked) return;
      if (this.mode === "assembled") {
        this._clicked = true;
        // stop listening right away so only one click is handled
        this.appCtx.canvas.removeEventListener("click", this._onClick);

        playSound();
        setTimeout(() => {
          this.mode = "chaos";
        }, 1000);
        setTimeout(() => {
          const all = this.particles.concat(this.freeParticles);
          this.onDone?.({ particles: all });
        }, 5000);
      }
    };
    this.appCtx.canvas.addEventListener("click", this._onClick);

    let photoToUse = this.photo;

    if (photoToUse === false) {
      photoToUse = await getPhoto(this.appCtx);
    }

    pointsFromImage(this.appCtx, photoToUse, 5, 0.05)
      .then((pointsOfImg) => {
        this.particlesNumber = pointsOfImg.length; // how much points we would need

        if (this.particles.length < this.particlesNumber) {
          const toAdd = this.particlesNumber - this.particles.length;
          for (let i = 0; i < toAdd; i++) {
            const newParticle = new Particle(
              Math.random() * this.appCtx.canvas.width,
              Math.random() * this.appCtx.canvas.height
            );
            this.particles.push(newParticle);
          }
        }

        const offsetX = Math.round(
          this.photoPosition.x * this.appCtx.canvas.width
        );
        const offsetY = Math.round(
          this.photoPosition.y * this.appCtx.canvas.height
        );

        for (let i = 0; i < pointsOfImg.length; i++) {
          const onePoint = pointsOfImg[i]; // {x, y, a}

          this.particles[i].targetX = offsetX + onePoint.x;
          this.particles[i].targetY = offsetY + onePoint.y;
          this.particles[i].alpha = onePoint.a;

          this.particles[i].startTime = Math.random() * 1050;
          this.particles[i].speed = 0.008 + Math.random() * 0.006;

          // Calculate angle from current position to target
          const dx = onePoint.x - this.particles[i].x;
          const dy = onePoint.y - this.particles[i].y;
          this.particles[i].angleToTarget = Math.atan2(dy, dx);
        }

        this.freeParticles = this.particles.slice(this.particlesNumber);
        this.particles = this.particles.slice(0, this.particlesNumber);

        // console.log(this.particles, "particles in main");
        // console.log(this.freeParticles, "free particles in main");

        this.mode = "morph";
        this.loading = false;
      })
      .catch((err) => {
        console.error(err);
        this.loading = false;
      });

    this._onMouseMove = (e) => {
      const rect = this.appCtx.canvas.getBoundingClientRect();
      this.mouse.x =
        (e.clientX - rect.left) * (this.appCtx.canvas.width / rect.width);
      this.mouse.y =
        (e.clientY - rect.top) * (this.appCtx.canvas.height / rect.height);
      this.mouse.inside = true;
    };

    this._onMouseLeave = () => {
      this.mouse.inside = false;
    };

    this.appCtx.canvas.addEventListener("mousemove", this._onMouseMove);
    this.appCtx.canvas.addEventListener("mouseleave", this._onMouseLeave);
  }

  update(dt) {
    this.t += dt;

    for (const particle of this.freeParticles) {
      particle.randomUpdate();
    }

    if (this.mode == "morph") {
      let arrivedCount = 0;

      for (let i = 0; i < this.particles.length; i++) {
        const particle = this.particles[i];

        if (this.t < particle.startTime) {
          // Before startTime, move randomly
          particle.randomUpdate();
          continue;
        }

        const arrived = particle.targetUpdate(0.8);

        if (arrived) arrivedCount++;
      }

      const ratio = arrivedCount / this.particles.length;

      if (ratio >= 0.94) this.mode = "assembled";
    }

    if (this.mode == "assembled" && this.mouse.inside) {
      for (let i = 0; i < this.particles.length; i++) {
        const particle = this.particles[i];

        particle.pushByMouse(this.mouse);
      }
    }

    if (this.mode == "chaos") {
      for (let i = 0; i < this.particles.length; i++) {
        const particle = this.particles[i];
        particle.randomUpdate();
      }
    }
  }

  draw() {
    const { ctx, canvas } = this.appCtx;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw new particles
    ctx.save();
    ctx.fillStyle = "rgba(25, 71, 139, 0.9)";
    for (const p of this.particles) p.draw(ctx);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(43, 68, 99, 0.9)";
    for (const p of this.freeParticles) p.draw(ctx);
    ctx.restore();

    // phrase
    // Fade in/out effect for the phrase
    let phraseAlpha = 0;
    if (this.mode === "morph") {
      phraseAlpha = Math.min(1, this.t / 1000);
      this._fadeOutStart = undefined;
    } else if (this.mode === "assembled" && this._clicked) {
      // Fade out over 1 second after click in "assembled"
      if (this._fadeOutStart === undefined) this._fadeOutStart = this.t;
      phraseAlpha = Math.max(0, 1 - (this.t - this._fadeOutStart) / 1000);
    } else if (this.mode === "assembled") {
      phraseAlpha = 1;
      this._fadeOutStart = undefined;
    } else {
      this._fadeOutStart = undefined;
    }

    ctx.save();
    ctx.globalAlpha = phraseAlpha;
    ctx.fillStyle = "black";
    ctx.font = "50px hand, system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (const c of this.captions) {
      const offsetX = c.captionOffset.captionX * canvas.width;
      const offsetY = c.captionOffset.captionY * canvas.height;

      ctx.fillText(`${c.caption}`, offsetX, offsetY);
    }
    ctx.restore();
  }

  exit() {
    this.appCtx.canvas.removeEventListener("click", this._onClick);
    this.appCtx.canvas.removeEventListener("mousemove", this._onMouseMove);
    this.appCtx.canvas.removeEventListener("mouseleave", this._onMouseLeave);
  }
}
