const loadingDiv = document.getElementById('loading');
const secretDisplayDiv = document.getElementById('secretDisplay');
const errorDiv = document.getElementById('error');
const secretText = document.getElementById('secretText');
const copySecretBtn = document.getElementById('copySecretBtn');

// Get secret ID from URL
const pathParts = window.location.pathname.split('/');
const secretId = pathParts[pathParts.length - 1];

// Fetch the secret
async function fetchSecret() {
    try {
        const response = await fetch(`/api/secrets/${secretId}`);
        const data = await response.json();

        loadingDiv.style.display = 'none';

        if (response.ok) {
            secretText.textContent = data.secret;
            secretDisplayDiv.style.display = 'block';
        } else {
            document.getElementById('errorMessage').textContent = data.error;
            errorDiv.style.display = 'block';
        }
    } catch (error) {
        loadingDiv.style.display = 'none';
        document.getElementById('errorMessage').textContent = 'Failed to retrieve secret. Please try again.';
        errorDiv.style.display = 'block';
        console.error(error);
    }
}

copySecretBtn.addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(secretText.textContent);
        copySecretBtn.textContent = '✓ Copied!';
        setTimeout(() => {
            copySecretBtn.textContent = 'Copy to Clipboard';
        }, 2000);
    } catch (error) {
        // Fallback for older browsers
        const range = document.createRange();
        range.selectNode(secretText);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        document.execCommand('copy');
        window.getSelection().removeAllRanges();
        
        copySecretBtn.textContent = '✓ Copied!';
        setTimeout(() => {
            copySecretBtn.textContent = 'Copy to Clipboard';
        }, 2000);
    }
});

// Load secret on page load
fetchSecret();
