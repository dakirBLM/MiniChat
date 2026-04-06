interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const USER_AVATAR_SRC = "assets/user-avatar.webp";



// --- Validation ---

function isValidGmail(email: string): boolean {
  const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
  return gmailRegex.test(email.trim());
}

// --- DOM Helpers ---

function getElement<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id) as T | null;
  if (!el) throw new Error(`Element #${id} not found`);
  return el;
}

function appendMessage(
  container: HTMLDivElement,
  sender: string,
  text: string,
  type: "user" | "bot" | "error"
): void {
  const div = document.createElement("div");
  div.className = `msg msg--${type}`;

  const row = document.createElement("div");
  row.className = "msg__row";

  const avatar = document.createElement("img");
  avatar.className = "msg__avatar";
  avatar.src = USER_AVATAR_SRC;
  avatar.alt = `${sender} avatar`;

  const label = document.createElement("span");
  label.className = "msg__sender";
  label.textContent = sender;

  const content = document.createElement("span");
  content.className = "msg__text";
  content.textContent = text;

  const time = document.createElement("span");
  time.className = "msg__time";
  time.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  row.appendChild(avatar);
  row.appendChild(content);

  div.appendChild(label);
  div.appendChild(row);
  div.appendChild(time);
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function setMessage(el: HTMLParagraphElement, text: string, success: boolean): void {
  el.textContent = text;
  el.style.color = success ? "green" : "red";
}

function setSendingState(btn: HTMLButtonElement, input: HTMLInputElement, sending: boolean): void {
  btn.disabled = sending;
  input.disabled = sending;
  btn.textContent = sending ? "Sending…" : "Send";
}

// --- UI Elements ---

const formDiv    = getElement<HTMLDivElement>("userFormDiv");
const form       = getElement<HTMLFormElement>("userForm");
const message    = getElement<HTMLParagraphElement>("message");
const chatDiv    = getElement<HTMLDivElement>("chatInterface");
const userAvatar = getElement<HTMLImageElement>("userAvatar");
const userNameSpan = getElement<HTMLSpanElement>("userName");
const chatBox    = getElement<HTMLDivElement>("chatBox");
const chatInput  = getElement<HTMLInputElement>("chatInput");
const sendBtn    = getElement<HTMLButtonElement>("sendBtn");

// --- State ---

const historyPanel = getElement<HTMLDivElement>("historyPanel");
const showHistoryBtn = getElement<HTMLButtonElement>("showHistoryBtn");
let currentUser: User | null = null;
const conversationHistory: ChatMessage[] = [];

// --- User Creation ---

form.addEventListener("submit", (e: SubmitEvent) => {
  e.preventDefault();

  const name  = getElement<HTMLInputElement>("name").value.trim();
  const email = getElement<HTMLInputElement>("email").value.trim();

  if (!name) {
    setMessage(message, "❌ Name cannot be empty.", false);
    return;
  }

  if (!isValidGmail(email)) {
    setMessage(message, "❌ Please enter a valid Gmail address.", false);
    return;
  }

  currentUser = {
    id: Date.now(),
    name,
    email: email.toLowerCase(),
    isActive: true,
  };

  setMessage(message, `✅ Welcome, ${currentUser.name}!`, true);

  formDiv.style.display = "none";
  chatDiv.style.display = "block";
  userAvatar.src = USER_AVATAR_SRC;
  userAvatar.alt = `${currentUser.name} avatar`;
  userNameSpan.textContent = currentUser.name;

  historyPanel.classList.remove("visible");
  showHistoryBtn.textContent = "Show History";
  appendMessage(chatDiv.querySelector("#chatBox")!, "Bot", `Hi ${name}! How can I help you today?`, "bot");
  chatInput.focus();
});

// --- Chat Messaging ---

async function sendMessage(): Promise<void> {
  const text = chatInput.value.trim();
  if (!text || !currentUser) return;

  chatInput.value = "";
  setSendingState(sendBtn, chatInput, true);

  appendMessage(chatBox, currentUser.name, text, "user");
  conversationHistory.push({ role: "user", content: text });

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        history: conversationHistory,
        userId: currentUser.id,
      }),
    });

    if (!response.ok) {
      throw new Error(`Server error: ${response.status} ${response.statusText}`);
    }

    const data: { reply: string } = await response.json();

    


    conversationHistory.push({ role: "assistant", content: data.reply });
    appendMessage(chatBox, "Bot", data.reply, "bot");
  } catch (err) {
    const errorText = err instanceof Error ? err.message : "Unknown error occurred.";
    appendMessage(chatBox, "Bot", `⚠️ ${errorText}`, "error");
    // Roll back the failed user message from history
    conversationHistory.pop();
  } finally {
    setSendingState(sendBtn, chatInput, false);
    chatInput.focus();
  }
}

sendBtn.addEventListener("click", sendMessage);

showHistoryBtn.addEventListener("click", () => {
  const isVisible = historyPanel.classList.contains("visible");

  if (isVisible) {
    historyPanel.classList.remove("visible");
    showHistoryBtn.textContent = "Show History";
    return;
  }

  renderHistory();
  historyPanel.classList.add("visible");
  showHistoryBtn.textContent = "Hide History";
});

chatInput.addEventListener("keydown", (e: KeyboardEvent) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

function renderHistory(): void {
  historyPanel.innerHTML = "";

  if (conversationHistory.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "historyItem";
    emptyState.textContent = "No conversation history yet.";
    historyPanel.appendChild(emptyState);
    return;
  }

  conversationHistory.forEach((entry) => {
    const item = document.createElement("div");
    item.className = "historyItem";

    const role = document.createElement("span");
    role.className = "historyItem__role";
    role.textContent = entry.role;

    const content = document.createElement("div");
    content.textContent = entry.content;

    item.appendChild(role);
    item.appendChild(content);
    historyPanel.appendChild(item);
  });
}