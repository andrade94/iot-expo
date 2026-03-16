/**
 * Form Validation Utilities
 * Common validators and validation rule builder
 */

export type ValidationResult = {
  valid: boolean;
  message?: string;
};

export type Validator = (value: any) => ValidationResult;

export type ValidationRules<T> = {
  [K in keyof T]?: Validator[];
};

export type ValidationErrors<T> = {
  [K in keyof T]?: string;
};

// ============================================
// Basic Validators
// ============================================

/**
 * Check if value is required (not empty)
 */
export const required = (message = 'This field is required'): Validator => {
  return (value: any): ValidationResult => {
    const isEmpty =
      value === undefined ||
      value === null ||
      value === '' ||
      (Array.isArray(value) && value.length === 0);

    return {
      valid: !isEmpty,
      message: isEmpty ? message : undefined,
    };
  };
};

/**
 * Validate email format
 */
export const email = (message = 'Invalid email address'): Validator => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return (value: string): ValidationResult => {
    if (!value) return { valid: true }; // Use with required() for mandatory
    return {
      valid: emailRegex.test(value),
      message: emailRegex.test(value) ? undefined : message,
    };
  };
};

/**
 * Validate minimum length
 */
export const minLength = (min: number, message?: string): Validator => {
  return (value: string): ValidationResult => {
    if (!value) return { valid: true };
    const valid = value.length >= min;
    return {
      valid,
      message: valid ? undefined : message || `Must be at least ${min} characters`,
    };
  };
};

/**
 * Validate maximum length
 */
export const maxLength = (max: number, message?: string): Validator => {
  return (value: string): ValidationResult => {
    if (!value) return { valid: true };
    const valid = value.length <= max;
    return {
      valid,
      message: valid ? undefined : message || `Must be no more than ${max} characters`,
    };
  };
};

/**
 * Validate minimum value (for numbers)
 */
export const min = (minValue: number, message?: string): Validator => {
  return (value: number): ValidationResult => {
    if (value === undefined || value === null) return { valid: true };
    const valid = value >= minValue;
    return {
      valid,
      message: valid ? undefined : message || `Must be at least ${minValue}`,
    };
  };
};

/**
 * Validate maximum value (for numbers)
 */
export const max = (maxValue: number, message?: string): Validator => {
  return (value: number): ValidationResult => {
    if (value === undefined || value === null) return { valid: true };
    const valid = value <= maxValue;
    return {
      valid,
      message: valid ? undefined : message || `Must be no more than ${maxValue}`,
    };
  };
};

/**
 * Validate against a regex pattern
 */
export const pattern = (regex: RegExp, message = 'Invalid format'): Validator => {
  return (value: string): ValidationResult => {
    if (!value) return { valid: true };
    const valid = regex.test(value);
    return {
      valid,
      message: valid ? undefined : message,
    };
  };
};

/**
 * Validate value matches another value
 */
export const matches = (getValue: () => any, message = 'Values do not match'): Validator => {
  return (value: any): ValidationResult => {
    const otherValue = getValue();
    const valid = value === otherValue;
    return {
      valid,
      message: valid ? undefined : message,
    };
  };
};

// ============================================
// Specialized Validators
// ============================================

/**
 * Validate phone number (basic international format)
 */
export const phone = (message = 'Invalid phone number'): Validator => {
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  return (value: string): ValidationResult => {
    if (!value) return { valid: true };
    const cleaned = value.replace(/\s/g, '');
    const valid = phoneRegex.test(cleaned) && cleaned.length >= 10;
    return {
      valid,
      message: valid ? undefined : message,
    };
  };
};

/**
 * Validate password strength
 */
export const password = (options?: {
  minLength?: number;
  requireUppercase?: boolean;
  requireLowercase?: boolean;
  requireNumber?: boolean;
  requireSpecial?: boolean;
  message?: string;
}): Validator => {
  const {
    minLength: minLen = 8,
    requireUppercase = true,
    requireLowercase = true,
    requireNumber = true,
    requireSpecial = false,
    message,
  } = options || {};

  return (value: string): ValidationResult => {
    if (!value) return { valid: true };

    const errors: string[] = [];

    if (value.length < minLen) {
      errors.push(`at least ${minLen} characters`);
    }
    if (requireUppercase && !/[A-Z]/.test(value)) {
      errors.push('an uppercase letter');
    }
    if (requireLowercase && !/[a-z]/.test(value)) {
      errors.push('a lowercase letter');
    }
    if (requireNumber && !/[0-9]/.test(value)) {
      errors.push('a number');
    }
    if (requireSpecial && !/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
      errors.push('a special character');
    }

    const valid = errors.length === 0;
    return {
      valid,
      message: valid ? undefined : message || `Password must contain ${errors.join(', ')}`,
    };
  };
};

/**
 * Validate URL format
 */
export const url = (message = 'Invalid URL'): Validator => {
  return (value: string): ValidationResult => {
    if (!value) return { valid: true };
    try {
      new URL(value);
      return { valid: true };
    } catch {
      return { valid: false, message };
    }
  };
};

/**
 * Validate numeric value
 */
export const numeric = (message = 'Must be a number'): Validator => {
  return (value: any): ValidationResult => {
    if (value === undefined || value === null || value === '') return { valid: true };
    const valid = !isNaN(Number(value));
    return {
      valid,
      message: valid ? undefined : message,
    };
  };
};

/**
 * Validate integer value
 */
export const integer = (message = 'Must be a whole number'): Validator => {
  return (value: any): ValidationResult => {
    if (value === undefined || value === null || value === '') return { valid: true };
    const valid = Number.isInteger(Number(value));
    return {
      valid,
      message: valid ? undefined : message,
    };
  };
};

// ============================================
// Validation Runner
// ============================================

/**
 * Run validators on a single value
 */
export function validate(value: any, validators: Validator[]): ValidationResult {
  for (const validator of validators) {
    const result = validator(value);
    if (!result.valid) {
      return result;
    }
  }
  return { valid: true };
}

/**
 * Validate an entire form object
 */
export function validateForm<T extends Record<string, any>>(
  values: T,
  rules: ValidationRules<T>,
): { valid: boolean; errors: ValidationErrors<T> } {
  const errors: ValidationErrors<T> = {};
  let valid = true;

  for (const field of Object.keys(rules) as (keyof T)[]) {
    const fieldValidators = rules[field];
    if (fieldValidators) {
      const result = validate(values[field], fieldValidators);
      if (!result.valid) {
        valid = false;
        errors[field] = result.message;
      }
    }
  }

  return { valid, errors };
}

/**
 * Create a validator from a custom function
 */
export function custom(validateFn: (value: any) => boolean, message: string): Validator {
  return (value: any): ValidationResult => {
    const valid = validateFn(value);
    return {
      valid,
      message: valid ? undefined : message,
    };
  };
}
