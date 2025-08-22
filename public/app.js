// Frontend logic for PDF → Voice Pro v2 (editable + translation fixes)
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const fileMeta = document.getElementById('fileMeta');

const extractBtn = document.getElementById('extractBtn');
const translateBtn = document.getElementById('translateBtn');
const convertBtn = document.getElementById('convertBtn');

const textBox = document.getElementById('textBox');
const audio = document.getElementById('audio');
const downloadLink = document.getElementById('downloadLink');
const statusEl = document.getElementById('status');

const stepUpload = document.getElementById('stepUpload');
const stepExtract = document.getElementById('stepExtract');
const stepTranslate = document.getElementById('stepTranslate');
const stepConvert = document.getElementById('stepConvert');

const sourceLang = document.getElementById('sourceLang');
const targetLang = document.getElementById('targetLang');

let currentFile = null;

function setStatus(msg) { statusEl.textContent = msg; }
function setActive(step) {
  [stepUpload, stepExtract, stepTranslate, stepConvert].forEach(s => s.classList.remove('active'));
  if (step) step.classList.add('active');
}
function humanSize(bytes) {
  const units = ['B','KB','MB','GB'];
  let i = 0, size = bytes;
  while (size >= 1024 && i < units.length-1) { size/=1024; i++; }
  return `${size.toFixed(1)} ${units[i]}`;
}

// Drag & Drop
['dragenter','dragover'].forEach(evt => {
  dropzone.addEventListener(evt, e => { e.preventDefault(); dropzone.classList.add('active'); });
});
['dragleave','drop'].forEach(evt => {
  dropzone.addEventListener(evt, e => { e.preventDefault(); dropzone.classList.remove('active'); });
});
dropzone.addEventListener('drop', (e) => {
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});
dropzone.addEventListener('click', () => fileInput.click());
browseBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

function handleFile(file) {
  if (!file.name.toLowerCase().endsWith('.pdf')) {
    setStatus('Please upload a .pdf file.');
    return;
  }
  currentFile = file;
  fileMeta.textContent = `${file.name} • ${humanSize(file.size)}`;
  setStatus('File selected. Click "Extract Text" to begin.');
  setActive(stepUpload);

  // Reset UI for a new file
  translateBtn.disabled = true;
  convertBtn.disabled = true;
  textBox.value = '';
  audio.removeAttribute('src');
  downloadLink.setAttribute('aria-disabled', 'true');
  downloadLink.href = '#';
}

// Extract Text
extractBtn.addEventListener('click', async () => {
  if (!currentFile) return setStatus('Please choose a PDF first.');
  setActive(stepExtract);
  setStatus('Uploading and extracting text...');
  translateBtn.disabled = true;
  convertBtn.disabled = true;
  textBox.value = '';
  audio.removeAttribute('src');
  downloadLink.setAttribute('aria-disabled', 'true');
  downloadLink.href = '#';

  const form = new FormData();
  form.append('file', currentFile);
  try {
    const res = await fetch('/api/extract-text', { method: 'POST', body: form });
    if (!res.ok) throw new Error('Extraction failed');
    const data = await res.json();
    const extracted = (data.text || '').trim();
    if (!extracted) {
      textBox.value = 'No selectable text found (this PDF may be scanned).';
      setStatus('Extraction complete — but the PDF appears to have no selectable text.');
      return;
    }
    textBox.value = extracted; // <-- editable
    setStatus(`Extraction complete: ${data.pages || 0} page(s). You can edit the text, translate, or convert.`);
    translateBtn.disabled = false; // enable translate after extraction
    convertBtn.disabled = false;   // also allow immediate convert if user skips translation
  } catch (err) {
    console.error(err);
    setStatus('Sorry, something went wrong extracting text.');
  }
});

// Translate (uses EDITED text from the textarea)
translateBtn.addEventListener('click', async () => {
  const currentText = (textBox.value || '').trim();
  if (!currentText) return setStatus('No text to translate.');
  setActive(stepTranslate);
  setStatus('Translating text...');
  translateBtn.disabled = true;
  try {
    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: currentText, from: sourceLang.value, to: targetLang.value })
    });
    if (!res.ok) throw new Error('Translation failed');
    const data = await res.json();
    const translated = (data.translatedText || '').trim();
    if (translated) {
      textBox.value = translated;  // <-- put translated text back into the editable textarea
      setStatus('Translation complete. You can edit further or convert to speech.');
    } else {
      setStatus('Translation returned empty text. Check languages and try again.');
    }
  } catch (err) {
    console.error(err);
    setStatus('Translation failed.');
  } finally {
    translateBtn.disabled = false;
    convertBtn.disabled = (textBox.value.trim().length === 0);
  }
});

// Convert to Speech (uses whatever is currently in the textarea)
convertBtn.addEventListener('click', async () => {
  const text = (textBox.value || '').trim();
  if (!text) return setStatus('No text available to convert.');
  setActive(stepConvert);
  setStatus('Generating speech audio...');
  convertBtn.disabled = true;
  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, lang: targetLang.value || 'en', slow: false })
    });
    if (!res.ok) throw new Error('TTS failed');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    audio.src = url;
    audio.load();
    downloadLink.href = url;
    downloadLink.setAttribute('aria-disabled', 'false');
    setStatus('Audio ready. You can listen or download the MP3.');
  } catch (err) {
    console.error(err);
    setStatus('Sorry, TTS generation failed.');
  } finally {
    convertBtn.disabled = false;
  }
});
