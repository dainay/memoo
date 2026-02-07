export function playSound() {
  const sounds = [
    new Audio("/sounds/sound1.mp3"),
    new Audio("/sounds/sound2.mp3"),
    new Audio("/sounds/sound3.mp3"),
    new Audio("/sounds/sound4.mp3"),
    new Audio("/sounds/sound5.mp3"),
    new Audio("/sounds/sound6.mp3"),
  ];

  const randomIndex = Math.floor(Math.random() * sounds.length);
  console.log(randomIndex);
  sounds[randomIndex].play();
}

let backgroundMusic = null;

export function backgroundMusicController(sceneName) {
  if (sceneName === "main") {
    if (backgroundMusic) return;
    backgroundMusic = new Audio("./music.mp3");
    backgroundMusic.loop = true;
    backgroundMusic.volume = 0.5;
    backgroundMusic.play();
  }

  if (sceneName === "outro") {
    const outroMusic = new Audio("/musicEnd.mp3");
    outroMusic.loop = false;
    outroMusic.volume = 0.7;
    outroMusic.play();

    if (backgroundMusic) {
      const fade = setInterval(() => {
        backgroundMusic.volume = Math.max(0, backgroundMusic.volume - 0.01);
        if (backgroundMusic.volume <= 0) {
          backgroundMusic.volume = 0;
          clearInterval(fade);
          backgroundMusic.pause();
          backgroundMusic.currentTime = 0;
          backgroundMusic = null;
        }
      }, 100);
    }
  }
}
