import { useState, useCallback, useMemo } from 'react';
import {
  Validator,
  ValidationRules,
  ValidationErrors,
  validate,
  validateForm,
} from '@/src/utils/validation';

export interface UseFormOptions<T> {
  initialValues: T;
  validationRules?: ValidationRules<T>;
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
}

export interface UseFormReturn<T> {
  /** Current form values */
  values: T;
  /** Current validation errors */
  errors: ValidationErrors<T>;
  /** Fields that have been touched (blurred) */
  touched: Partial<Record<keyof T, boolean>>;
  /** Whether the form is currently valid */
  isValid: boolean;
  /** Whether any field has been modified */
  isDirty: boolean;
  /** Whether form is being submitted */
  isSubmitting: boolean;
  /** Set a single field value */
  setValue: <K extends keyof T>(field: K, value: T[K]) => void;
  /** Set multiple field values */
  setValues: (values: Partial<T>) => void;
  /** Set a field as touched */
  setTouched: (field: keyof T, touched?: boolean) => void;
  /** Set an error manually */
  setError: (field: keyof T, message: string | undefined) => void;
  /** Clear all errors */
  clearErrors: () => void;
  /** Validate entire form */
  validateAll: () => boolean;
  /** Validate a single field */
  validateField: (field: keyof T) => boolean;
  /** Reset form to initial values */
  reset: () => void;
  /** Get props for a text input */
  getInputProps: (field: keyof T) => {
    value: string;
    onChangeText: (text: string) => void;
    onBlur: () => void;
    error: string | undefined;
  };
  /** Handle form submission */
  handleSubmit: (onSubmit: (values: T) => Promise<void> | void) => () => Promise<void>;
}

/**
 * Comprehensive form state management hook
 */
export function useForm<T extends Record<string, unknown>>({
  initialValues,
  validationRules = {} as ValidationRules<T>,
  validateOnChange = false,
  validateOnBlur = true,
}: UseFormOptions<T>): UseFormReturn<T> {
  const [values, setValuesState] = useState<T>(initialValues);
  const [errors, setErrors] = useState<ValidationErrors<T>>({});
  const [touched, setTouchedState] = useState<Partial<Record<keyof T, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check if form is dirty (any value differs from initial)
  const isDirty = useMemo(() => {
    return Object.keys(values).some(
      (key) => values[key as keyof T] !== initialValues[key as keyof T],
    );
  }, [values, initialValues]);

  // Check if form is valid (no errors)
  const isValid = useMemo(() => {
    return Object.keys(errors).length === 0;
  }, [errors]);

  // Validate a single field
  const validateField = useCallback(
    (field: keyof T): boolean => {
      const fieldValidators = validationRules[field];
      if (!fieldValidators) return true;

      const result = validate(values[field], fieldValidators);

      setErrors((prev) => {
        if (result.valid) {
          const newErrors = { ...prev };
          delete newErrors[field];
          return newErrors;
        }
        return { ...prev, [field]: result.message };
      });

      return result.valid;
    },
    [values, validationRules],
  );

  // Validate entire form
  const validateAll = useCallback((): boolean => {
    const result = validateForm(values, validationRules);
    setErrors(result.errors);
    return result.valid;
  }, [values, validationRules]);

  // Set a single field value
  const setValue = useCallback(
    <K extends keyof T>(field: K, value: T[K]) => {
      setValuesState((prev) => ({ ...prev, [field]: value }));

      if (validateOnChange) {
        // Defer validation to next tick to use updated value
        setTimeout(() => validateField(field), 0);
      } else {
        // Clear error when user starts typing
        setErrors((prev) => {
          if (prev[field]) {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
          }
          return prev;
        });
      }
    },
    [validateOnChange, validateField],
  );

  // Set multiple values
  const setValues = useCallback((newValues: Partial<T>) => {
    setValuesState((prev) => ({ ...prev, ...newValues }));
  }, []);

  // Set field as touched
  const setTouched = useCallback(
    (field: keyof T, isTouched = true) => {
      setTouchedState((prev) => ({ ...prev, [field]: isTouched }));

      if (validateOnBlur && isTouched) {
        validateField(field);
      }
    },
    [validateOnBlur, validateField],
  );

  // Set error manually
  const setError = useCallback((field: keyof T, message: string | undefined) => {
    setErrors((prev) => {
      if (message === undefined) {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      }
      return { ...prev, [field]: message };
    });
  }, []);

  // Clear all errors
  const clearErrors = useCallback(() => {
    setErrors({});
  }, []);

  // Reset form to initial values
  const reset = useCallback(() => {
    setValuesState(initialValues);
    setErrors({});
    setTouchedState({});
    setIsSubmitting(false);
  }, [initialValues]);

  // Get input props for easy binding
  const getInputProps = useCallback(
    (field: keyof T) => ({
      value: String(values[field] ?? ''),
      onChangeText: (text: string) => setValue(field, text as T[keyof T]),
      onBlur: () => setTouched(field),
      error: touched[field] ? errors[field] : undefined,
    }),
    [values, errors, touched, setValue, setTouched],
  );

  // Handle form submission
  const handleSubmit = useCallback(
    (onSubmit: (values: T) => Promise<void> | void) => {
      return async () => {
        // Mark all fields as touched
        const allTouched = Object.keys(values).reduce((acc, key) => ({ ...acc, [key]: true }), {});
        setTouchedState(allTouched as Partial<Record<keyof T, boolean>>);

        // Validate all fields
        const isFormValid = validateAll();
        if (!isFormValid) return;

        // Submit
        setIsSubmitting(true);
        try {
          await onSubmit(values);
        } finally {
          setIsSubmitting(false);
        }
      };
    },
    [values, validateAll],
  );

  return {
    values,
    errors,
    touched,
    isValid,
    isDirty,
    isSubmitting,
    setValue,
    setValues,
    setTouched,
    setError,
    clearErrors,
    validateAll,
    validateField,
    reset,
    getInputProps,
    handleSubmit,
  };
}

/**
 * Simple field state hook for individual inputs
 */
export function useField<T = string>(initialValue: T, validators: Validator[] = []) {
  const [value, setValue] = useState<T>(initialValue);
  const [error, setError] = useState<string | undefined>();
  const [touched, setTouched] = useState(false);

  const validateValue = useCallback(
    (val: T) => {
      const result = validate(val, validators);
      setError(result.message);
      return result.valid;
    },
    [validators],
  );

  const handleChange = useCallback(
    (newValue: T) => {
      setValue(newValue);
      if (error) setError(undefined);
    },
    [error],
  );

  const handleBlur = useCallback(() => {
    setTouched(true);
    validateValue(value);
  }, [value, validateValue]);

  const reset = useCallback(() => {
    setValue(initialValue);
    setError(undefined);
    setTouched(false);
  }, [initialValue]);

  return {
    value,
    error: touched ? error : undefined,
    touched,
    isValid: !error,
    setValue: handleChange,
    setTouched: handleBlur,
    validate: () => validateValue(value),
    reset,
    inputProps: {
      value: value as unknown as string,
      onChangeText: handleChange as (text: string) => void,
      onBlur: handleBlur,
      error: touched ? error : undefined,
    },
  };
}

export default useForm;
