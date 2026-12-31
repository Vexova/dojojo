const MAX_SECONDS = 10;

const permission = document.getElementById("permission");
const recordButton = document.getElementById("record");
const stopButton = document.getElementById("stop");
const fileInput = document.getElementById("file");
const statusText = document.getElementById("status");
const player = document.getElementById("player");

let recorder = null;
let timer = null;
let clip = null;

function updateButtons() {
  const recording = recorder !== null;
  recordButton.disabled = !permission.checked || recording;
  fileInput.disabled = !permission.checked || recording;
  stopButton.disabled = !recording;
}

function showClip(audio) {
  clip = audio;
  player.src = URL.createObjectURL(audio);
  player.hidden = false;
  statusText.textContent = `Clip ready (${Math.round(audio.size / 1024)} KB). Press play to check it.`;
}

async function startRecording() {
  recordButton.disabled = true;
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (error) {
    statusText.textContent = `Could not use the microphone: ${error.message}`;
    updateButtons();
    return;
  }

  const chunks = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (event) => chunks.push(event.data);
  recorder.onstop = () => {
    clearTimeout(timer);
    stream.getTracks().forEach((track) => track.stop());
    showClip(new Blob(chunks, { type: recorder.mimeType }));
    recorder = null;
    updateButtons();
  };

  recorder.start();
  timer = setTimeout(stopRecording, MAX_SECONDS * 1000);
  statusText.textContent = `Recording... stops by itself after ${MAX_SECONDS} seconds.`;
  updateButtons();
}

function stopRecording() {
  if (recorder !== null && recorder.state === "recording") {
    recorder.stop();
  }
}

permission.addEventListener("change", updateButtons);
recordButton.addEventListener("click", startRecording);
stopButton.addEventListener("click", stopRecording);
fileInput.addEventListener("change", () => {
  if (fileInput.files.length > 0) {
    showClip(fileInput.files[0]);
  }
});
updateButtons();
