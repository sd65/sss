// --- CRYPTOGRAPHIC UTILITIES ---

const { subtle } = window.crypto;
const secrets = window.secrets; // Assuming secrets.js is imported

// Utility functions for converting between hex and words
const byteToWord = (byte) => wordList[byte];
const wordToByte = (word) => wordList.indexOf(word);

const ensureEvenHexLength = (hexStr) => hexStr.length % 2 === 0 ? hexStr : `0${hexStr}`;

// Converts hex string to word list format
const hexToWordList = (hexStr) => {
    const byteArray = new Uint8Array(hexToArrayBuffer(ensureEvenHexLength(hexStr)));
    return Array.from(byteArray).map(byteToWord);
};

// Converts word list to hex string
const wordListToHex = (words) => {
    let byteArray = Uint8Array.from(words.map(wordToByte));
    let hex = arrayBufferToHex(byteArray.buffer);
    return hex.startsWith('0') ? hex.slice(1) : hex;
};

// Converts hex string to ArrayBuffer
const hexToArrayBuffer = (hexStr) => {
    if (hexStr.length % 2 !== 0) hexStr = '0' + hexStr;
    return new Uint8Array(hexStr.match(/.{1,2}/g).map(byte => parseInt(byte, 16))).buffer;
};

// Converts ArrayBuffer to hex string
const arrayBufferToHex = (arrayBuffer) => {
    return Array.from(new Uint8Array(arrayBuffer)).map(byte => byte.toString(16).padStart(2, '0')).join('');
};

// --- DOM ELEMENTS REFERENCES ---

const backupTab = document.getElementById('backup-tab');
const restoreTab = document.getElementById('restore-tab');
const backupContent = document.getElementById('backup-content');
const restoreContent = document.getElementById('restore-content');
const fileInput = document.getElementById('file-input');
const fileDrop = document.getElementById('file-drop');
const shareHeader = document.getElementById('share-header');
const shareFilesInput = document.getElementById('share-files');
const toggleFallbackBtn = document.getElementById('toggle-fallback');
const manualShareInput = document.getElementById('manual-share-input');
const encryptBtn = document.getElementById('encrypt-btn');
const fileList = document.getElementById('file-list');
const dynamicTextareas = document.getElementById('dynamic-textareas');
const addShareBtn = document.getElementById('add-share');
const removeShareBtn = document.getElementById('remove-share');
const encryptedFileSelect = document.getElementById('encrypted-file-select');
const encryptedFileInput = document.getElementById('encrypted-file');
const decryptBtn = document.getElementById('decrypt-btn');

let selectedFile = null;
let useManualInput = false;
let shareCount = 2;
let selectedEncryptedFile;

// --- UI INTERACTIONS ---

// Toggle between backup and restore tabs
const toggleTab = (showBackup) => {
    backupContent.style.display = showBackup ? 'block' : 'none';
    restoreContent.style.display = showBackup ? 'none' : 'block';
    backupTab.classList.toggle('active-tab', showBackup);
    restoreTab.classList.toggle('active-tab', !showBackup);
};

backupTab.addEventListener('click', () => toggleTab(true));
restoreTab.addEventListener('click', () => toggleTab(false));

// Display notifications
function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    Object.assign(notification.style, {
        position: 'relative',
        backgroundColor: '#007BFF',
        color: 'white',
        padding: '10px',
        marginTop: '10px',
        borderRadius: '5px',
        boxShadow: '0 0 10px rgba(0, 0, 0, 0.1)'
    });
    document.getElementById('notification-container').appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
}

// --- FILE HANDLING ---

// Update selected file list
function updateFileList() {
    fileList.innerHTML = selectedFile ? `<li>${selectedFile.name}</li>` : 'No files selected.';
}

// File selection and drag-drop handling
fileDrop.addEventListener('dragover', (event) => {
    event.preventDefault();
    fileDrop.style.borderColor = '#0056b3';
});

fileDrop.addEventListener('dragleave', () => {
    fileDrop.style.borderColor = '#007BFF';
});

fileDrop.addEventListener('drop', (event) => {
    event.preventDefault();
    fileDrop.style.borderColor = '#007BFF';
    selectedFile = event.dataTransfer.files[0];
    updateFileList();
});

document.getElementById('file-select').addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', (event) => {
    selectedFile = event.target.files[0];
    updateFileList();
});

// --- SHARING MODE TOGGLE ---

// Toggle between manual input and file input modes
toggleFallbackBtn.addEventListener('click', () => {
    useManualInput = !useManualInput;
    manualShareInput.style.display = useManualInput ? 'block' : 'none';
    shareFilesInput.style.display = useManualInput ? 'none' : 'block';
    addShareBtn.style.display = useManualInput ? 'block' : 'none';
    removeShareBtn.style.display = useManualInput ? 'block' : 'none';
});

// --- FILE ENCRYPTION ---

// Encrypt selected file and split the key into shares
encryptBtn.addEventListener('click', async () => {
    const numShares = parseInt(document.getElementById('shares').value);
    const threshold = parseInt(document.getElementById('threshold').value);
    const headerText = shareHeader.value.trim() || 'Please call SD for details';

    if (!selectedFile) {
        alert('Please select or drag and drop a file.');
        return;
    }

    const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    const rawKey = await subtle.exportKey('raw', key);
    const hexKey = arrayBufferToHex(rawKey);

    const shares = secrets.share(hexKey, numShares, threshold);
    const arrayBuffer = await selectedFile.arrayBuffer();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encryptedData = await subtle.encrypt({ name: 'AES-GCM', iv }, key, arrayBuffer);
    const blob = new Blob([encryptedData, iv], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = `file.encrypted`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    showNotification(`file.encrypted has been downloaded`);

    shares.forEach((share, index) => {
        const wordList2 = hexToWordList(share);
        const shareContent = `${headerText}\n---- BEGIN SHARE ----\n${wordList2.join(' ')}\n---- END SHARE ----`;
        const txtBlob = new Blob([shareContent], { type: 'text/plain' });
        const txtUrl = URL.createObjectURL(txtBlob);

        const shareLink = document.createElement('a');
        shareLink.href = txtUrl;
        shareLink.download = `share${index + 1}.txt`;
        shareLink.style.display = 'none';
        document.body.appendChild(shareLink);
        shareLink.click();
        showNotification(`share${index + 1}.txt has been downloaded`);
    });
});

// --- DYNAMIC SHARE TEXTAREAS ---

// Create dynamic share textareas for manual decryption input
function createShareTextarea(shareNumber) {
    const textarea = document.createElement('textarea');
    textarea.id = `share${shareNumber}`;
    textarea.placeholder = `Enter Share ${shareNumber}`;
    dynamicTextareas.appendChild(textarea);
}

// Initialize with 2 textareas
for (let i = 1; i <= shareCount; i++) {
    createShareTextarea(i);
}

// Add or remove share textareas
addShareBtn.addEventListener('click', () => {
    shareCount++;
    createShareTextarea(shareCount);
});

removeShareBtn.addEventListener('click', () => {
    if (shareCount > 1) {
        dynamicTextareas.removeChild(dynamicTextareas.lastChild);
        shareCount--;
    }
});

// --- FILE DECRYPTION ---

encryptedFileSelect.addEventListener('click', () => {
    encryptedFileInput.click(); // This opens the file selection dialog
});

encryptedFileInput.addEventListener('change', (event) => {
    selectedEncryptedFile = event.target.files[0];
});

// Decrypt the selected encrypted file
decryptBtn.addEventListener('click', async () => {
    if (!selectedEncryptedFile) {
        alert('Please select an encrypted file.');
        return;
    }

    let shares = [];

    if (!useManualInput) {
        const files = shareFilesInput.files;
        if (files.length < 2) {
            alert('Please upload at least 2 share files.');
            return;
        }

        for (let i = 0; i < files.length; i++) {
            const text = await files[i].text();
            const shareData = text.match(/---- BEGIN SHARE ----([\s\S]*?)---- END SHARE ----/);
            if (shareData) {
                shares.push(wordListToHex(shareData[1].trim().split(' ')));
            }
        }
    } else {
        for (let i = 1; i <= shareCount; i++) {
            const shareValue = document.getElementById(`share${i}`).value;
            if (shareValue) {
                shares.push(wordListToHex(shareValue.trim().split(' ')));
            }
        }
    }

    if (shares.length < 2) {
        alert('Please provide at least 2 shares for decryption.');
        return;
    }

    const reconstructedKeyHex = secrets.combine(shares);
    const keyArrayBuffer = hexToArrayBuffer(reconstructedKeyHex);
    const key = await subtle.importKey('raw', keyArrayBuffer, { name: 'AES-GCM' }, true, ['decrypt']);

    const arrayBuffer = await selectedEncryptedFile.arrayBuffer();
    const iv = new Uint8Array(arrayBuffer.slice(-12));
    const encryptedData = arrayBuffer.slice(0, -12);

    try {
        const decryptedData = await subtle.decrypt({ name: 'AES-GCM', iv }, key, encryptedData);
        const blob = new Blob([decryptedData], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `file.decrypted`;
        a.style.display = 'none';
        document.body.appendChild(a);
        a.click();
        showNotification(`file.decrypted has been downloaded`);
    } catch (error) {
        alert('Decryption failed. Please ensure you have the correct shares.');
        console.error('Decryption error:', error);
    }
});