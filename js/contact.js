const contact = document.querySelector('#contact');
const email = contact.querySelector('.contact-email a');
const feedback = contact.querySelector('[role="status"]');

document.querySelectorAll('button[aria-controls="contact"]').forEach(button => {
    button.addEventListener('click', () => {
        feedback.textContent = '';
        contact.showModal();
    });
});

document.querySelector('#copy-email').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(email.textContent);
        feedback.textContent = 'Email copied.';
    } catch {
        window.getSelection().selectAllChildren(email);
        feedback.textContent = 'Automatic copying is unavailable. Copy the selected address manually.';
    }
});
