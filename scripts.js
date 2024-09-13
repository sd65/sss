const { subtle } = window.crypto;
const secrets = window.secrets; // Assuming you import the secrets.js library

// Utility functions for converting between hex and words
const byteToWord = (byte) => wordList[byte];
const wordToByte = (word) => wordList.indexOf(word);
const ensureEvenHexLength = (hexStr) => hexStr.length % 2 === 0 ? hexStr : `0${hexStr}`;

const hexToWordList = (hexStr) => {
    const byteArray = new Uint8Array(hexToArrayBuffer(ensureEvenHexLength(hexStr)));
    return Array.from(byteArray).map(byteToWord);
};

const wordListToHex = (words) => {
    let byteArray = Uint8Array.from(words.map(wordToByte));
    let hex = arrayBufferToHex(byteArray.buffer);
    if (hex.startsWith('0')) hex = hex.slice(1);
    return hex;
};

const hexToArrayBuffer = (hexStr) => {
    if (hexStr.length % 2 !== 0) hexStr = '0' + hexStr;
    const byteArray = new Uint8Array(hexStr.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    return byteArray.buffer;
};

const arrayBufferToHex = (arrayBuffer) => {
    const byteArray = new Uint8Array(arrayBuffer);
    return Array.from(byteArray).map(byte => byte.toString(16).padStart(2, '0')).join('');
};

// Tabs handling
const backupTab = document.getElementById('backup-tab');
const restoreTab = document.getElementById('restore-tab');
const backupContent = document.getElementById('backup-content');
const restoreContent = document.getElementById('restore-content');

backupTab.addEventListener('click', () => {
    backupContent.style.display = 'block';
    restoreContent.style.display = 'none';
    backupTab.classList.add('active-tab');
    restoreTab.classList.remove('active-tab');
});

restoreTab.addEventListener('click', () => {
    backupContent.style.display = 'none';
    restoreContent.style.display = 'block';
    restoreTab.classList.add('active-tab');
    backupTab.classList.remove('active-tab');
});

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.position = 'relative';
    notification.style.backgroundColor = '#007BFF';
    notification.style.color = 'white';
    notification.style.padding = '10px';
    notification.style.marginTop = '10px';
    notification.style.borderRadius = '5px';
    notification.style.boxShadow = '0 0 10px rgba(0, 0, 0, 0.1)';
    
    document.getElementById('notification-container').appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// File input handling
const fileInput = document.getElementById('file-input');
const fileDrop = document.getElementById('file-drop');
const shareHeader = document.getElementById('share-header'); // New reference to the share header
const shareFilesInput = document.getElementById('share-files'); // New reference to share files input
const toggleFallbackBtn = document.getElementById('toggle-fallback');
const manualShareInput = document.getElementById('manual-share-input');
let useManualInput = false; // Track whether manual input mode is active
const encryptBtn = document.getElementById('encrypt-btn');
const fileList = document.getElementById('file-list'); // New reference to the file list container
let selectedFile = null;

// Toggle fallback mode for manual share input
toggleFallbackBtn.addEventListener('click', () => {
    useManualInput = !useManualInput;
    manualShareInput.style.display = useManualInput ? 'block' : 'none';
    shareFilesInput.style.display = useManualInput ? 'none' : 'block';
    addShareBtn.style.display = useManualInput ? 'block' : 'none';
    removeShareBtn.style.display = useManualInput ? 'block' : 'none';
});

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

document.getElementById('file-select').addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (event) => {
    selectedFile = event.target.files[0];
    updateFileList();
});


encryptBtn.addEventListener('click', async () => {
    const numShares = parseInt(document.getElementById('shares').value);
    const threshold = parseInt(document.getElementById('threshold').value);
    const headerText = shareHeader.value.trim() || 'Please call SD for details';

    if (!selectedFile) {
        alert('Please select or drag and drop a file.');
        return;
    }

    // Generate AES-GCM key
    const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    const rawKey = await subtle.exportKey('raw', key);
    const hexKey = arrayBufferToHex(rawKey); // Convert AES key to hex

    // Split the key into shares using Shamir's Secret Sharing
    const shares = secrets.share(hexKey, numShares, threshold);

    // Read the file's data as an ArrayBuffer
    const arrayBuffer = await selectedFile.arrayBuffer();

    // Generate a random IV for AES-GCM encryption
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    // Encrypt the file using AES-GCM with the generated key
    const encryptedData = await subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        arrayBuffer
    );

    // Create a Blob for the encrypted data + IV
    const blob = new Blob([encryptedData, iv], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);

    // Create a hidden link to download the encrypted file
    const a = document.createElement('a');
    a.href = url;
    a.download = `file.encrypted`;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    showNotification(`file.encrypted has been downloaded`);

    // Create and download the Shamir shares as text files
    shares.forEach((share, index) => {
        const wordList2 = hexToWordList(share); // Convert the hex share to word list format
        const shareContent = `${headerText}\n---- BEGIN SHARE ----\n${wordList2.join(' ')}\n---- END SHARE ----`;

        const txtBlob = new Blob([shareContent], { type: 'text/plain' });
        const txtUrl = URL.createObjectURL(txtBlob);

        // Create a hidden link to download each share
        const shareLink = document.createElement('a');
        shareLink.href = txtUrl;
        shareLink.download = `share${index + 1}.txt`;
        shareLink.style.display = 'none';
        document.body.appendChild(shareLink);
        shareLink.click();
        showNotification(`share${index + 1}.txt has been downloaded`);
    });
});


function updateFileList() {
    fileList.innerHTML = ''; // Clear previous list
    if (!selectedFile) {
        fileList.textContent = 'No files selected.';
    } else {
        const li = document.createElement('li');
        li.textContent = selectedFile.name;
        fileList.appendChild(li);
    }
}

// Dynamic textareas for decryption
const dynamicTextareas = document.getElementById('dynamic-textareas');
const addShareBtn = document.getElementById('add-share');
const removeShareBtn = document.getElementById('remove-share');
let shareCount = 2;

function createShareTextarea(shareNumber) {
    const textarea = document.createElement('textarea');
    textarea.id = `share${shareNumber}`;
    textarea.placeholder = `Enter Share ${shareNumber}`;
    dynamicTextareas.appendChild(textarea);
}

for (let i = 1; i <= shareCount; i++) {
    createShareTextarea(i);
}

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

const encryptedFileSelect = document.getElementById('encrypted-file-select');
const encryptedFileInput = document.getElementById('encrypted-file');
let selectedEncryptedFile;

encryptedFileSelect.addEventListener('click', () => {
    encryptedFileInput.click();
});

encryptedFileInput.addEventListener('change', (event) => {
    selectedEncryptedFile = event.target.files[0];
});

const decryptBtn = document.getElementById('decrypt-btn');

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

        // Extract share content from each uploaded file
        for (let i = 0; i < files.length; i++) {
            const text = await files[i].text();
            const shareData = text.match(/---- BEGIN SHARE ----([\s\S]*?)---- END SHARE ----/);
            if (shareData) {
                shares.push(wordListToHex(shareData[1].trim().split(' ')));
            }
        }
    } else {
        // Collect shares from manual input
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

    // Reconstruct the AES key from the shares
    const reconstructedKeyHex = secrets.combine(shares);
    const keyArrayBuffer = hexToArrayBuffer(reconstructedKeyHex);
    const key = await subtle.importKey('raw', keyArrayBuffer, { name: 'AES-GCM' }, true, ['decrypt']);

    // Read the encrypted file's content
    const arrayBuffer = await selectedEncryptedFile.arrayBuffer();

    // Extract the IV (last 12 bytes of the file) and the encrypted data
    const iv = new Uint8Array(arrayBuffer.slice(-12));
    const encryptedData = arrayBuffer.slice(0, -12);

    try {
        // Decrypt the file using AES-GCM
        const decryptedData = await subtle.decrypt({ name: 'AES-GCM', iv }, key, encryptedData);

        // Create a Blob for the decrypted file and trigger download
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


