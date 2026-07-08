// validator.js
// Validates fields and provides sanitization

window.Validator = {
  isValidEmail(email) {
    if (!email) return true; // empty is ok
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  isValidPhone(phone) {
    if (!phone) return true;
    return /^[\d\s\+\-\(\)]+$/.test(phone);
  },

  isValidUrl(url) {
    if (!url) return true;
    try {
      new URL(url.includes('://') ? url : `https://${url}`);
      return true;
    } catch {
      return false;
    }
  },

  // Safely formats URL for href, or returns '#' if invalid
  safeHref(url) {
    const u = (url || "").trim();
    if (!u) return "#";
    if (!this.isValidUrl(u)) return "#";
    if (/^https?:\/\//i.test(u)) return u;
    return "https://" + u;
  },

  validateField(type, value) {
    if (type === 'email') return this.isValidEmail(value) ? '' : 'Invalid email address format';
    if (type === 'tel') return this.isValidPhone(value) ? '' : 'Invalid phone number format';
    if (type === 'url') return this.isValidUrl(value) ? '' : 'Invalid URL format';
    return '';
  }
};
