// Input Field Length Limits
export const FIELD_LIMITS = {
    name: {
        min: 2,
        max: 50
    },
    email: {
        min: 5,
        max: 100
    },
    password: {
        min: 8,
        max: 128
    }
};

// Password Validation Rules
export const PASSWORD_RULES = {
    minLength: 8,
    maxLength: 128,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
    requireSpecial: true,
    specialChars: '!@#$%^&*()_+-=[]{},./<>?'
};

// Validate Password Function
export const validatePassword = (password) => {
    const errors = [];
    const requirements = {
        minLength: false,
        maxLength: false,
        hasUppercase: false,
        hasLowercase: false,
        hasNumber: false,
        hasSpecial: false
    };

    // Check minimum length
    if (password.length >= PASSWORD_RULES.minLength) {
        requirements.minLength = true;
    } else {
        errors.push(`Password must be at least ${PASSWORD_RULES.minLength} characters long`);
    }

    // Check maximum length
    if (password.length <= PASSWORD_RULES.maxLength) {
        requirements.maxLength = true;
    } else {
        errors.push(`Password must not exceed ${PASSWORD_RULES.maxLength} characters`);
    }

    // Check uppercase letter
    if (/[A-Z]/.test(password)) {
        requirements.hasUppercase = true;
    } else {
        errors.push('Password must contain at least 1 uppercase letter (A-Z)');
    }

    // Check lowercase letter
    if (/[a-z]/.test(password)) {
        requirements.hasLowercase = true;
    } else {
        errors.push('Password must contain at least 1 lowercase letter (a-z)');
    }

    // Check number
    if (/[0-9]/.test(password)) {
        requirements.hasNumber = true;
    } else {
        errors.push('Password must contain at least 1 digit (0-9)');
    }

    // Check special character
    const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{},./<>?]/;
    if (specialCharRegex.test(password)) {
        requirements.hasSpecial = true;
    } else {
        errors.push('Password must contain at least 1 special character (!@#$%^&*()_+-=[]{},./<>?)');
    }

    const isValid = errors.length === 0;

    return {
        isValid,
        errors,
        requirements
    };
};

// Validate Email
export const validateEmail = (email) => {
    if (!email) return false;
    if (email.length < FIELD_LIMITS.email.min || email.length > FIELD_LIMITS.email.max) {
        return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

// Validate Name
export const validateName = (name) => {
    if (!name) return false;
    const trimmedName = name.trim();
    return trimmedName.length >= FIELD_LIMITS.name.min && 
           trimmedName.length <= FIELD_LIMITS.name.max;
};

// Check if field exceeds max length
export const isFieldTooLong = (value, fieldType) => {
    if (!value || !FIELD_LIMITS[fieldType]) return false;
    return value.length > FIELD_LIMITS[fieldType].max;
};

// Get remaining characters
export const getRemainingChars = (value, fieldType) => {
    if (!FIELD_LIMITS[fieldType]) return 0;
    return FIELD_LIMITS[fieldType].max - (value?.length || 0);
};

// Password Strength Calculator
export const getPasswordStrength = (password) => {
    const validation = validatePassword(password);
    const metRequirements = Object.values(validation.requirements).filter(Boolean).length;
    
    if (metRequirements === 0) return { strength: 0, label: 'Very Weak', color: 'bg-red-500' };
    if (metRequirements <= 2) return { strength: 25, label: 'Weak', color: 'bg-orange-500' };
    if (metRequirements <= 4) return { strength: 50, label: 'Fair', color: 'bg-yellow-500' };
    if (metRequirements <= 5) return { strength: 75, label: 'Good', color: 'bg-blue-500' };
    return { strength: 100, label: 'Strong', color: 'bg-green-500' };
};