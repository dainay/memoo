
export async function getPhoto(appCtx, {
  facingMode = "user",       
  idealWidth = 550,
  idealHeight = 550
} = {}) {
   
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode, width: { ideal: idealWidth }, height: { ideal: idealHeight } },
    audio: false
  });

  const video = document.createElement("video");
  video.autoplay = true;
  video.playsInline = true;
  video.muted = true;
  video.srcObject = stream;
  await video.play();
 
  if (video.readyState < 2) {
    await new Promise(res => (video.onloadedmetadata = res));
  }

  const w = video.videoWidth;
  const h = video.videoHeight;
  const off = document.createElement("canvas");
  off.width = w; off.height = h;
  const ctx = off.getContext("2d");
  ctx.save();
  if (facingMode === "user") { 
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  
  const photoURL = off.toDataURL("image/png");

  stream.getTracks().forEach(t => t.stop());

  return photoURL;
}
