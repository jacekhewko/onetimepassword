import crypto from 'crypto';

class SecretStorage {
  constructor() {
    this.secrets = new Map();
  }

  // Encrypt secret with AES-256-GCM
  encrypt(text, key) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  // Decrypt secret with AES-256-GCM
  decrypt(encryptedData, key) {
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      key,
      Buffer.from(encryptedData.iv, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
    
    let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  }

  // Store a secret with optional expiration time
  store(secret, expiresInMinutes = 60) {
    const id = crypto.randomBytes(16).toString('hex');
    const key = crypto.randomBytes(32); // 256-bit key
    
    const encryptedData = this.encrypt(secret, key);
    
    const expiresAt = Date.now() + (expiresInMinutes * 60 * 1000);
    
    this.secrets.set(id, {
      ...encryptedData,
      key,
      expiresAt,
      accessed: false
    });

    // Auto-cleanup after expiration
    setTimeout(() => {
      this.secrets.delete(id);
    }, expiresInMinutes * 60 * 1000);

    return id;
  }

  // Retrieve and delete secret (one-time access)
  retrieve(id) {
    const data = this.secrets.get(id);
    
    if (!data) {
      return null;
    }

    // Check if expired
    if (Date.now() > data.expiresAt) {
      this.secrets.delete(id);
      return null;
    }

    // Check if already accessed
    if (data.accessed) {
      this.secrets.delete(id);
      return null;
    }

    // Decrypt the secret
    const secret = this.decrypt({
      encrypted: data.encrypted,
      iv: data.iv,
      authTag: data.authTag
    }, data.key);

    // Delete after retrieval (one-time access)
    this.secrets.delete(id);

    return secret;
  }

  // Check if a secret exists and hasn't been accessed
  exists(id) {
    const data = this.secrets.get(id);
    if (!data) return false;
    if (Date.now() > data.expiresAt) {
      this.secrets.delete(id);
      return false;
    }
    return !data.accessed;
  }

  // Get stats for monitoring
  getStats() {
    return {
      totalSecrets: this.secrets.size,
      activeSecrets: Array.from(this.secrets.values()).filter(
        s => !s.accessed && Date.now() <= s.expiresAt
      ).length
    };
  }
}

export default new SecretStorage();
