// ===================== Floating AI Grocery Assistant =====================
document.addEventListener('DOMContentLoaded', () => {
  const fab = document.getElementById('gcAiFab');
  const panel = document.getElementById('gcAiPanel');
  const closeBtn = document.getElementById('gcAiClose');
  const form = document.getElementById('gcAiForm');
  const input = document.getElementById('gcAiInput');
  const messages = document.getElementById('gcAiMessages');

  if (!fab || !panel) return;

  fab.addEventListener('click', () => panel.classList.toggle('show'));
  closeBtn?.addEventListener('click', () => panel.classList.remove('show'));

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    appendMsg(text, 'user');
    input.value = '';
    const loadingId = appendMsg('Thinking...', 'bot');

    try {
      const { data } = await axios.post('/api/ai/assistant', { message: text });
      document.getElementById(loadingId).textContent = data.reply;
    } catch (err) {
      document.getElementById(loadingId).textContent = err.response?.data?.message || 'Sorry, something went wrong.';
    }
  });

  function appendMsg(text, who) {
    const id = 'msg-' + Date.now() + Math.random().toString(16).slice(2);
    const div = document.createElement('div');
    div.className = `gc-ai-msg ${who}`;
    div.id = id;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return id;
  }
});

// ===================== Generic helper to call any AI endpoint with a loading state =====================
async function gcAiCall(endpoint, payload, resultEl, renderFn) {
  resultEl.innerHTML = '<div class="gc-spinner"></div><p class="text-center text-muted small">Our AI is working on it...</p>';
  try {
    const { data } = await axios.post(endpoint, payload);
    renderFn(data);
  } catch (err) {
    resultEl.innerHTML = `<div class="alert alert-danger">${err.response?.data?.message || 'Something went wrong.'}</div>`;
  }
}
