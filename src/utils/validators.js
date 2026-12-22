import { INSTITUTION } from '../config/institution';

/**
 * Validates whether an email conforms to the configured student college domain
 * (and optional approvedStudentEmails allowlist).
 * NOTE: For production deployments, combine domain validation with Firebase
 * email verification, approved-list checks, or institutional SSO.
 */
export function validateStudentEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized) {
    return { valid: false, message: 'College email is required.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalized)) {
    return { valid: false, message: 'Please enter a valid email address.' };
  }

  const domain = normalized.split('@')[1];
  const allowedDomains = INSTITUTION.allowedStudentDomains;
  if (allowedDomains.length > 0 && !allowedDomains.includes(domain)) {
    return {
      valid: false,
      message: `Please use your official ${INSTITUTION.shortName} student email (@${allowedDomains.join(', @')}).`,
    };
  }

  if (
    Array.isArray(INSTITUTION.approvedStudentEmails) &&
    INSTITUTION.approvedStudentEmails.length > 0 &&
    !INSTITUTION.approvedStudentEmails
      .map((e) => e.toLowerCase())
      .includes(normalized)
  ) {
    return {
      valid: false,
      message:
        'This email is not on the approved student registry. Contact campus administration.',
    };
  }

  return { valid: true, message: '' };
}

export function validateEmailFormat(email) {
  const normalized = (email || '').trim().toLowerCase();
  if (!normalized) return 'Email address is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    return 'Please enter a valid email address.';
  }
  return '';
}

export function validatePassword(password) {
  if (!password) return 'Password is required.';
  if (password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return 'Password must include both letters and numbers.';
  }
  return '';
}

export function validateImageFile(file) {
  if (!file) return { valid: true, message: '' };
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      message: 'Please upload a valid image (JPG, PNG, WebP, or GIF).',
    };
  }
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      message: 'Image size must be 5 MB or smaller.',
    };
  }
  return { valid: true, message: '' };
}
