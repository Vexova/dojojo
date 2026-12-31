// API_URL comes from config.js
const MAX_SECONDS = 10;

const permission = document.getElementById("permission");
const recordButton = document.getElementById("record");
const stopButton = document.getElementById("stop");
const fileInput = document.getElementById("file");
const statusText = document.getElementById("status");
const player = document.getElementById("player");
const sendButton = document.getElementById("send");
const resultText = document.getElementById("result");

let recorder = null;
let timer = null;
let clip = null;
let sending = false;

function updateButtons() {
  const recording = recorder !== null;
  const blocked = !permission.checked || recording || sending;
  recordButton.disabled = blocked;
  fileInput.disabled = blocked;
  sendButton.disabled = blocked || clip === null;
  stopButton.disabled = !recording;
}

function showClip(audio) {
  clip = audio;
  player.src = URL.createObjectURL(audio);
  player.hidden = false;
  resultText.textContent = "";
  clearMeaning();
  statusText.textContent = `Clip ready (${Math.round(audio.size / 1024)} KB). Press play to check it.`;
  updateButtons();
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

async function sendClip() {
  if (API_URL === null) {
    statusText.textContent = "Speech recognition is not online yet. It is coming soon.";
    return;
  }
  sending = true;
  updateButtons();
  resultText.textContent = "";
  clearMeaning();
  statusText.textContent = "Listening to your clip...";

  const form = new FormData();
  form.append("file", clip, "clip");
  try {
    const response = await fetch(`${API_URL}/audio/transcribe`, { method: "POST", body: form });
    const data = await response.json();
    if (!response.ok) {
      statusText.textContent = `Problem: ${data.detail}`;
    } else if (data.text === "") {
      statusText.textContent = "No speech heard. Try again, closer to the microphone.";
    } else {
      statusText.textContent = "Heard:";
      resultText.textContent = data.text;
      await showMeaning(data.text);
    }
  } catch (error) {
    statusText.textContent = "Could not reach the backend. Is the server running?";
  }
  sending = false;
  updateButtons();
}

permission.addEventListener("change", updateButtons);
recordButton.addEventListener("click", startRecording);
stopButton.addEventListener("click", stopRecording);
sendButton.addEventListener("click", sendClip);
fileInput.addEventListener("change", () => {
  if (fileInput.files.length > 0) {
    showClip(fileInput.files[0]);
  }
});
updateButtons();
