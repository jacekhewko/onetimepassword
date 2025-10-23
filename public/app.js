const form = document.getElementById('secretForm');
const resultDiv = document.getElementById('result');
const secretUrlInput = document.getElementById('secretUrl');
const copyBtn = document.getElementById('copyBtn');
const createAnotherBtn = document.getElementById('createAnother');
const expiresInfo = document.getElementById('expiresInfo');

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const secret = document.getElementById('secret').value;
    const expiresInMinutes = document.getElementById('expiresInMinutes').value;

    try {
        const response = await fetch('/api/secrets', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ secret, expiresInMinutes: parseInt(expiresInMinutes) })
        });

        const data = await response.json();

        if (response.ok) {
            secretUrlInput.value = data.url;
            expiresInfo.textContent = formatExpiration(data.expiresInMinutes);
            
            // Hide form, show result
            form.parentElement.style.display = 'none';
            resultDiv.style.display = 'block';
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        alert('Failed to create secret. Please try again.');
        console.error(error);
    }
});

copyBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(secretUrlInput.value);
        copyBtn.textContent = '✓ Copied!';
        setTimeout(() => {
            copyBtn.textContent = 'Copy';
        }, 2000);
    } catch (error) {
        // Fallback for older browsers
        secretUrlInput.select();
        document.execCommand('copy');
        copyBtn.textContent = '✓ Copied!';
        setTimeout(() => {
            copyBtn.textContent = 'Copy';
        }, 2000);
    }
});

createAnotherBtn.addEventListener('click', () => {
    form.reset();
    form.parentElement.style.display = 'block';
    resultDiv.style.display = 'none';
});

function formatExpiration(minutes) {
    if (minutes < 60) {
        return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    } else if (minutes < 1440) {
        const hours = Math.floor(minutes / 60);
        return `${hours} hour${hours !== 1 ? 's' : ''}`;
    } else {
        const days = Math.floor(minutes / 1440);
        return `${days} day${days !== 1 ? 's' : ''}`;
    }
}
