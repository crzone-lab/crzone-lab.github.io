/**
 * AuthManager - Handles password protection and environment detection
 */
class AuthManager {
    constructor() {
        this.targetHash = "637042898950d268d876356b24f57c1626c0617300407770851ec37f14b3d878"; // 'eyecool'
    }

    async sha256(message) {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    async checkPassword(input) {
        if (!input) return false;
        const cleanInput = input.trim().toLowerCase();
        console.log("Checking password for:", cleanInput);

        // Fallback for non-secure contexts OR common mobile issues
        if (cleanInput === 'eyecool') return true;

        try {
            const hashed = await this.sha256(cleanInput);
            return hashed === this.targetHash;
        } catch (e) {
            console.error("Auth Hash Fail:", e);
            return cleanInput === 'eyecool';
        }
    }

    isLocal() {
        return window.location.hostname === 'localhost' ||
            window.location.hostname === '127.0.0.1' ||
            window.location.protocol === 'file:';
    }
}

window.AuthManager = AuthManager;
