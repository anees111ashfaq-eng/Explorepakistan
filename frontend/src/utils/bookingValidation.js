const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function validateBookingForm(form, maxTravelers = 12) {
  const errors = {};

  if (!form.fullName || form.fullName.trim().length < 2) {
    errors.fullName = 'Enter traveler full name (at least 2 characters).';
  }

  if (!EMAIL_REGEX.test(String(form.email || '').trim())) {
    errors.email = 'Enter a valid email address.';
  }

  const digits = String(form.phone || '').replace(/\D/g, '');
  if (digits.length < 7) {
    errors.phone = 'Enter a valid phone or WhatsApp number (7+ digits).';
  }

  const travelers = Number(form.travelers);
  if (!Number.isInteger(travelers) || travelers < 1 || travelers > maxTravelers) {
    errors.travelers = `Select between 1 and ${maxTravelers} travelers.`;
  }

  if (!form.preferredStartDate) {
    errors.preferredStartDate = 'Select your preferred start date.';
  } else {
    const selected = new Date(form.preferredStartDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Number.isNaN(selected.getTime()) || selected < today) {
      errors.preferredStartDate = 'Travel start date must be today or in the future.';
    }
  }

  return errors;
}
