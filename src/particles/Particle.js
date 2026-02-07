import { gsap } from "gsap";

export class Particle {
  constructor(x, y) {
    // this.life = Math.random() * 500 + 150;
    this.x = x;
    this.y = y;
    this.radius = 2;
    this.color = "rgba(66, 100, 148, 0.9)";
    this.randomAngle = Math.random() * Math.PI * 2;
    this.randomSpeed = Math.random() * 2 + 0.2;
    this.returnSpeed = Math.random() * 0.1 + 0.04;
  }
  randomUpdate(speed) {
    if (speed) this.randomSpeed = speed;
    //if we didnt set random direction push yet, we set it
    if (this.vx === undefined || this.vy === undefined) {
      this.vx = Math.cos(this.randomAngle) * this.randomSpeed;
      this.vy = Math.sin(this.randomAngle) * this.randomSpeed;
      //to make particles rotate a bit
      this.angularVelocity = (Math.random() - 0.5) * 0.1;
      this.rotation = 0;
    }

    //advance position width speed into choosen direction.
    this.x += this.vx;
    this.y += this.vy;

    //add some rotation
    this.rotation += this.angularVelocity;

    //to slow down
    // this.x += Math.cos(this.rotation) * 0.5;
    // this.y += Math.sin(this.rotation) * 0.5;
  }

  pushByMouse(mouse) {
    if (mouse.inside) {
      const dx = mouse.x - this.x;
      const dy = mouse.y - this.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const result = mouse.radius - distance;

      if (result > 0) {
        const angle = Math.atan2(dy, dx);

        const falloff = result / mouse.radius;
        const push = falloff * mouse.radius * mouse.strength;

        this.x = Math.cos(angle) * push;
        this.y -= Math.sin(angle) * push;
      }
    }

    if (this.targetX !== undefined && this.targetY !== undefined) {
      this.x += (this.targetX - this.x) * this.returnSpeed;
      this.y += (this.targetY - this.y) * this.returnSpeed;
    }
  }

  targetUpdate(marge = 0.5, speed) {
    if (speed) this.speed = speed * Math.random();
    const dx = (this.targetX ?? this.x) - this.x;
    const dy = (this.targetY ?? this.y) - this.y;

    // already close enough?
    if (dx * dx + dy * dy <= marge * marge) {
      this.x = this.targetX ?? this.x;
      this.y = this.targetY ?? this.y;
      // this.reached = true;
      return true; // arrived
    }

    this.x += dx * (this.speed ?? 0.01);
    this.y += dy * (this.speed ?? 0.01);
    //   this.reached = false;
    return false; // not yet
  }

  draw(ctx, color = this.color) {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);

    if (this.alpha === undefined) {
      ctx.fillStyle = color;
    } else {
      const a = this.alpha;
      ctx.fillStyle = `rgba(25, 71, 139, ${a})`;
    }

    ctx.fill();
  }
}
