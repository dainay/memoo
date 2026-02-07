// import { App } from './src/App.js';

import { createCanvas } from "./utils/utils.js";
import { fitCanvasToParent } from "./utils/utils.js";
import { SceneManager } from "./core/SceneManager.js";
import { IntroScene } from "./scenes/IntroScene.js";
import { MainScene } from "./scenes/MainScene.js";
import { OutroScene } from "./scenes/OutroScene.js";
import { backgroundMusicController } from "./music/music.js";

const root = document.getElementById("app");
const appCtx = createCanvas(root);

console.log(appCtx); // canvas, ctx, dpr inside

const scenes = new SceneManager(appCtx);
appCtx.scenes = scenes;

const steps = [
  (ctx) => new IntroScene(ctx),

  (ctx) =>
    new MainScene(ctx, {
      photo: "./images/1.jpg",
      photoPosition: { x: 0.5, y: 0.31 },
      captions: [
        {
          caption: "Do you remember the smell of summer",
          captionOffset: { captionX: 0.35, captionY: 0.5 },
        },
        {
          caption: "when you were a child?",
          captionOffset: { captionX: 0.35, captionY: 0.53 },
        },
      ],
      mouse: {
        x: 0,
        y: 0,
        inside: false,
        radius: 60,
        strength: 0.05,
      },
    }),

  (ctx) =>
    new MainScene(ctx, {
      photo: "./images/2.jpg",
      photoPosition: { x: 0.3, y: 0.3 },
      captions: [
        {
          caption: "Or maybe the night",
          captionOffset: { captionX: 0.67, captionY: 0.5 },
        },
        {
          caption: " you couldn’t sleep for some hours?",
          captionOffset: { captionX: 0.67, captionY: 0.53 },
        },
      ],
      mouse: {
        x: 0,
        y: 0,
        inside: false,
        radius: 30,
        strength: 5,
      },
    }),

  (ctx) =>
    new MainScene(ctx, {
      photo: "./images/3.jpg",
      photoPosition: { x: 0.55, y: 0.45 },
      captions: [
        {
          caption: "Some memories fade...",
          captionOffset: { captionX: 0.4, captionY: 0.6 },
        },
        {
          caption: "but they stay inside us — ",
          captionOffset: { captionX: 0.4, captionY: 0.63 },
        },
        {
          caption: "shaping who we are.",
          captionOffset: { captionX: 0.4, captionY: 0.66 },
        },
      ],
      mouse: {
        x: 0,
        y: 0,
        inside: false,
        radius: 40,
        strength: 0.001,
      },
    }),
  (ctx) =>
    new MainScene(ctx, {
      photoPosition: { x: 0.4, y: 0.3 },
      photo: false,
      captions: [
        {
          caption: "This moment right now —",
          captionOffset: { captionX: 0.5, captionY: 0.2 },
        },
        {
          caption: "is already becoming memory",
          captionOffset: { captionX: 0.5, captionY: 0.85 },
        },
      ],
      mouse: {
        x: 0,
        y: 0,
        inside: false,
        radius: 50,
        strength: 5,
      },
    }),
  (ctx) => new OutroScene(ctx),
];

let stepIndex = 0;

function launchStep(i = 0, payload = {}) {
  stepIndex = i;
  const scene = steps[stepIndex](appCtx);
  //this launch the scene from the list according to the index

  // when from the scene we have called onDone, we get payload and update index, launch next scene and give her the sameon done function . which will call scene.onDone again
  scene.onDone = (nextPayload = {}) => {
    stepIndex++;
    const nextScene = steps[stepIndex](appCtx);
    nextScene.onDone = scene.onDone;
    appCtx.scenes.replace(nextScene, nextPayload);
  };

  // launch first scene when onDone is not called yet
  appCtx.scenes.replace(scene, payload);

  console.log(appCtx.scenes, "sasss");
}

(async () => {
  await Promise.all([
    document.fonts.load("16px First"),
    document.fonts.load("16px Hand"),
    document.fonts.ready,
  ]);
  console.log("Fonts loaded, starting scenes...");
  launchStep(0);
  backgroundMusicController("main");
})();

// MAIN START
// launchStep(0);

let last = performance.now();

function loop(now = performance.now()) {
  const dt = Math.min(50, now - last);
  last = now;

  scenes.update(dt);
  scenes.draw();

  requestAnimationFrame(loop);
}

loop();

window.addEventListener("resize", () => {
  if (fitCanvasToParent(appCtx.canvas, appCtx.dpr)) {
    appCtx.ctx.clearRect(0, 0, appCtx.canvas.width, appCtx.canvas.height);
  }
});
