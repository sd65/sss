# Secrets Backup: Shamir Secret Sharing

A static web page that encrypts a file in the browser and splits its key into shares. The file can only be recovered when enough shares are combined.

I built it as a backup for my password manager. If I lose access to it, or if my family needs it after I'm gone, the encrypted file can still be recovered. The interface is in French, since most of the people who hold a share read French.

## How it works

- The file is encrypted in the browser with AES-GCM, using a random 256-bit key.
- Only that key is split, with Shamir Secret Sharing, using [secrets.js](https://github.com/grempe/secrets.js) (MIT, bundled as `secrets.min.js`).
- Each share is written as a sequence of words from a 256-word French list (`wordlist.js`), so it can be written down.
- The pages make no network requests. They only load local files.

## Files

- `index.html`: restores a file from the encrypted file and its shares.
- `chiffrer_ou_dechiffrer.html`: encrypts and decrypts a file in one page.
- `scripts.js`, `styles.css`, `secrets.min.js`, `wordlist.js`: the application.

## Limits

- This is a personal project. It has not been audited.
- It was tested by hand in several browsers, by recovering a file from its shares. The repository has no automated tests.
- The bundled `secrets.js` library has not been updated since 2019.
- Recovery depends on the people who hold the shares. Enough of them acting together can recover the file, so the shares should go only to people you trust.

## Licence

MIT. See `LICENSE`.
