document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        appendMessage('user', userMessage);
        userInput.value = '';

        const thinkingMessage = appendMessage('bot', '');
        thinkingMessage.innerHTML = `
            <div class="loading-dots">
                <div class="dot1"></div>
                <div class="dot2"></div>
                <div class="dot3"></div>
            </div>
        `;

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }],
                }),
            });

            thinkingMessage.innerHTML = ''; // Clear loading animation

            if (!response.ok) {
                thinkingMessage.textContent = 'Failed to get response from server.';
                return;
            }

            const data = await response.json();

            if (data && data.result) {
                thinkingMessage.innerHTML = marked.parse(data.result);
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
            }
        } catch (error) {
            console.error('Error:', error);
            thinkingMessage.textContent = 'Failed to get response from server.';
        }
    });

    function appendMessage(sender, message) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', sender);
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
        return messageElement;
    }
});