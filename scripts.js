const wordList = [
  "acid",
  "acteur",
  "adresse",
  "air",
  "age",
  "album",
  "alien",
  "ami",
  "animal",
  "arc",
  "argent",
  "art",
  "article",
  "avocat",
  "bar",
  "base",
  "biere",
  "bloc",
  "bois",
  "bond",
  "bouton",
  "bus",
  "cadre",
  "cafe",
  "camp",
  "cap",
  "car",
  "carte",
  "case",
  "cause",
  "chance",
  "chef",
  "chiffre",
  "choix",
  "client",
  "code",
  "coiffeur",
  "coin",
  "controle",
  "cool",
  "copie",
  "corps",
  "cours",
  "court",
  "credit",
  "crise",
  "danse",
  "date",
  "delire",
  "desert",
  "doctor",
  "dos",
  "double",
  "eau",
  "echange",
  "effort",
  "element",
  "entree",
  "erreur",
  "espace",
  "esprit",
  "etat",
  "exemple",
  "expert",
  "faux",
  "fer",
  "fete",
  "feu",
  "fil",
  "film",
  "fin",
  "final",
  "flamme",
  "fleche",
  "fois",
  "forme",
  "fort",
  "froid",
  "futur",
  "gain",
  "garde",
  "glace",
  "globe",
  "golf",
  "grand",
  "gris",
  "groupe",
  "guerre",
  "guide",
  "haut",
  "idee",
  "image",
  "instant",
  "interet",
  "jazz",
  "jeu",
  "jour",
  "jungle",
  "jupe",
  "jury",
  "justice",
  "kilo",
  "lac",
  "laser",
  "lettre",
  "lieu",
  "limite",
  "liste",
  "local",
  "loin",
  "lot",
  "lumiere",
  "luxe",
  "machine",
  "maison",
  "maitre",
  "marque",
  "mer",
  "minute",
  "mode",
  "modele",
  "moins",
  "monde",
  "monnaie",
  "moral",
  "mot",
  "motif",
  "musee",
  "nation",
  "nerf",
  "net",
  "niveau",
  "noir",
  "note",
  "objet",
  "office",
  "or",
  "ordre",
  "pain",
  "parole",
  "part",
  "pas",
  "pause",
  "peche",
  "phrase",
  "pic",
  "pied",
  "pierre",
  "place",
  "plan",
  "pli",
  "plus",
  "poids",
  "point",
  "porc",
  "port",
  "poste",
  "pot",
  "prix",
  "profit",
  "pur",
  "quota",
  "radio",
  "rapport",
  "rat",
  "record",
  "regime",
  "regle",
  "reseau",
  "reve",
  "riz",
  "roi",
  "role",
  "route",
  "sac",
  "salon",
  "saut",
  "scene",
  "score",
  "secret",
  "sel",
  "sens",
  "service",
  "siecle",
  "signal",
  "site",
  "societe",
  "soir",
  "sol",
  "soleil",
  "son",
  "sort",
  "sot",
  "sport",
  "stage",
  "star",
  "statue",
  "stress",
  "sud",
  "sujet",
  "systeme",
  "table",
  "tapis",
  "taxi",
  "tel",
  "temps",
  "theme",
  "ticket",
  "tissu",
  "titre",
  "ton",
  "tonne",
  "tour",
  "train",
  "trou",
  "type",
  "un",
  "union",
  "unite",
  "univers",
  "utile",
  "vague",
  "valeur",
  "vedette",
  "vent",
  "verre",
  "version",
  "village",
  "visage",
  "vote",
  "vrai",
  "vue",
  "zone",
  "avenir",
  "balcon",
  "branche",
  "chaise",
  "cloche",
  "dent",
  "elephant",
  "fourmi",
  "gateau",
  "histoire",
  "journal",
  "lampe",
  "maman",
  "noeud",
  "oiseau",
  "parfum",
  "question",
  "requin",
  "serpent",
  "tigre",
  "velo",
  "yacht",
  "zebre" 
];


const { subtle } = window.crypto;
const secrets = window.secrets; // Assuming you import the secrets.js library

// Utility functions for converting between hex and words
const byteToWord = (byte) => wordList[byte];
const wordToByte = (word) => wordList.indexOf(word);
const ensureEvenHexLength = (hexStr) => hexStr.length % 2 === 0 ? hexStr : `0${hexStr}`;

// Converts hex string to word list (hex -> ArrayBuffer -> Uint8Array -> words)
const hexToWordList = (hexStr) => {
    const byteArray = new Uint8Array(hexToArrayBuffer(ensureEvenHexLength(hexStr)));
    return Array.from(byteArray).map(byteToWord);
};

// Converts word list back to hex (words -> Uint8Array -> ArrayBuffer -> hex)
const wordListToHex = (words) => {
    let byteArray = Uint8Array.from(words.map(wordToByte));

    // Convert byteArray to hex
    let hex = arrayBufferToHex(byteArray.buffer);

    // Trim only the first leading zero if it exists
    if (hex.startsWith('0')) {
        hex = hex.slice(1);
    }

    return hex;
};


// Hex to ArrayBuffer Conversion
const hexToArrayBuffer = (hexStr) => {
    if (hexStr.length % 2 !== 0) hexStr = '0' + hexStr; // Ensure even length
    const byteArray = new Uint8Array(hexStr.match(/.{1,2}/g).map(byte => parseInt(byte, 16)));
    return byteArray.buffer; // Return the underlying ArrayBuffer
};

// ArrayBuffer to Hex Conversion
const arrayBufferToHex = (arrayBuffer) => {
    const byteArray = new Uint8Array(arrayBuffer);
    return Array.from(byteArray).map(byte => byte.toString(16).padStart(2, '0')).join('');
};


// Backup tab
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

// Handle file input
const fileInput = document.getElementById('file-input');
const fileDrop = document.getElementById('file-drop');
const encryptBtn = document.getElementById('encrypt-btn');
let selectedFiles = [];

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
    selectedFiles = event.dataTransfer.files;
});

document.getElementById('file-select').addEventListener('click', () => {
    fileInput.click();
});

fileInput.addEventListener('change', (event) => {
    selectedFiles = event.target.files;
});

// Generate AES key and encrypt
encryptBtn.addEventListener('click', async () => {
    const numShares = parseInt(document.getElementById('shares').value);
    const threshold = parseInt(document.getElementById('threshold').value);

    if (!selectedFiles.length) {
        alert('Please select or drag and drop files.');
        return;
    }

    // Generate AES-GCM key
    const key = await subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
    const rawKey = await subtle.exportKey('raw', key);
    const hexKey = arrayBufferToHex(rawKey); // Updated conversion from ArrayBuffer to Hex

    // Split the key into shares
    const shares = secrets.share(hexKey, numShares, threshold);

    // Encrypt files
    const file = selectedFiles[0];
    const arrayBuffer = await file.arrayBuffer();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const encryptedData = await subtle.encrypt(
        { name: 'AES-GCM', iv },
        key,
        arrayBuffer
    );

    const blob = new Blob([encryptedData, iv], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${file.name}.encrypted`;
    a.textContent = `Download ${file.name}.encrypted`;
    document.body.appendChild(a);
    a.click();

    // Display shares as word lists
    const sharesContainer = document.getElementById('shares-container');
    sharesContainer.innerHTML = '';
    shares.forEach((share, index) => {
        console.log(share, index)
        const wordList2 = hexToWordList(share);
        const div = document.createElement('div');
        div.textContent = `Share ${index + 1}: ${wordList2.join(' ')}`;
        sharesContainer.appendChild(div);
    });
});

// Restore tab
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

    const share1 = document.getElementById('share1').value;
    const share2 = document.getElementById('share2').value;

    console.log([wordListToHex(share1.split(' ')), wordListToHex(share2.split(' '))]);

    const reconstructedKeyHex = secrets.combine([wordListToHex(share1.split(' ')), wordListToHex(share2.split(' '))]);

    const keyArrayBuffer = hexToArrayBuffer(reconstructedKeyHex); // Updated conversion from Hex to ArrayBuffer
    const key = await subtle.importKey(
        'raw',
        keyArrayBuffer,
        { name: 'AES-GCM' },
        true,
        ['decrypt']
    );

    const arrayBuffer = await selectedEncryptedFile.arrayBuffer();
    const iv = new Uint8Array(arrayBuffer.slice(-12)); // Get the IV
    const encryptedData = arrayBuffer.slice(0, -12); // Get the encrypted data

    const decryptedData = await subtle.decrypt(
        { name: 'AES-GCM', iv },
        key,
        encryptedData
    );

    const blob = new Blob([decryptedData], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedEncryptedFile.name.replace('.encrypted', '');
    a.textContent = `Download ${selectedEncryptedFile.name.replace('.encrypted', '')}`;
    document.body.appendChild(a);
    a.click();
});
