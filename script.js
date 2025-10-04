// =====================================
// 🎯 ส่วนนี้คือที่เซ็ทคำตอบ!!!
// =====================================
let answers = {};  // เอาไว้เก็บข้อมูลจาก JSON

// โหลด answers.json ตอนเริ่ม
fetch('answers.json')
    .then(response => response.json())
    .then(data => {
        answers = data;
        console.log("✅ โหลดคำตอบสำเร็จ:", answers);
    })
    .catch(err => console.error("❌ โหลด answers.json ไม่ได้:", err));

// ฟังก์ชันหาคำตอบ
function getAnswer(question) {
    const q = question.toLowerCase();

    for (let key in answers) {
        if (q.includes(key)) {
            return answers[key];
        }
    }

    return answers['default'];
}


let selectedFile = null;
let isFirstMessage = true;

// =====================================
// Sidebar Toggle
// =====================================
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    sidebar.classList.toggle('show');
    overlay.classList.toggle('show');
}

document.getElementById('overlay').addEventListener('click', toggleSidebar);

// =====================================
// File Handling
// =====================================
document.getElementById('fileInput').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        selectedFile = file;
        showFilePreview(file);
    }
});

function showFilePreview(file) {
    const preview = document.getElementById('selectedFilePreview');
    preview.innerHTML = `
        <div class="selected-file-tag">
            📄 ${file.name}
            <span class="remove-file" onclick="removeFile()">✕</span>
        </div>
    `;
}

function removeFile() {
    selectedFile = null;
    document.getElementById('selectedFilePreview').innerHTML = '';
    document.getElementById('fileInput').value = '';
}

// =====================================
// Send Message
// =====================================
function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function sendMessage() {
    const input = document.getElementById('messageInput');
    const question = input.value.trim();

    if (!question && !selectedFile) return;

    // ซ่อน Welcome Screen
    if (isFirstMessage) {
        document.getElementById('welcomeScreen').classList.add('hidden');
        document.getElementById('chatMessages').classList.remove('hidden');
        isFirstMessage = false;
    }

    const chatMessages = document.getElementById('chatMessages');

    // แสดงข้อความผู้ใช้ (ฝั่งขวา)
    const userMessage = createMessage('user', question || 'ส่งไฟล์', selectedFile);
    chatMessages.appendChild(userMessage);

    // หาคำตอบ
    const answer = getAnswer(question);

    // แสดงคำตอบหลัง 0.5 วินาที (ฝั่งซ้าย)
    setTimeout(() => {
        const botMessage = createMessage('bot', answer);
        chatMessages.appendChild(botMessage);
        chatMessages.parentElement.scrollTop = chatMessages.parentElement.scrollHeight;
    }, 500);

    // เคลียร์ input
    input.value = '';
    input.style.height = 'auto';
    removeFile();
    chatMessages.parentElement.scrollTop = chatMessages.parentElement.scrollHeight;
}

function createMessage(type, content, file = null) {
    const messageDiv = document.createElement('div');
    const isUser = type === 'user';
    
    // เพิ่ม class แยกระหว่าง user และ bot
    messageDiv.className = isUser ? 'message user-message' : 'message bot-message';

    const avatar = isUser ? 'As' : '✳️';  // ปรับแต่ง หน้า User
    const author = isUser ? 'คุณ' : 'WebChat'; // ชื่อที่แสดง

    let fileHTML = '';
    if (file) {
        if (file.type.startsWith('image/')) {
            fileHTML = `<div class="file-preview"><img src="${URL.createObjectURL(file)}"></div>`;
        } else {
            fileHTML = `<div class="file-preview">📄 ${file.name}</div>`;
        }
    }

    messageDiv.innerHTML = `
        <div class="message-header">
            <div class="avatar ${isUser ? 'user-avatar' : 'bot-avatar'}">${avatar}</div>
            <div class="message-author">${author}</div>
        </div>
        <div class="message-content">
            ${content}
            ${fileHTML}
        </div>
    `;

    return messageDiv;
}

function getAnswer(question) {
    const q = question.toLowerCase();
    
    for (let key in answers) {
        if (q.includes(key)) {
            return answers[key];
        }
    }
    
    return answers['default'];
}

function startNewChat() {
    document.getElementById('chatMessages').innerHTML = '';
    document.getElementById('welcomeScreen').classList.remove('hidden');
    document.getElementById('chatMessages').classList.add('hidden');
    isFirstMessage = true;
}

// =====================================
// Auto-resize textarea
// =====================================
const textarea = document.getElementById('messageInput');
textarea.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = Math.min(this.scrollHeight, 200) + 'px';
});