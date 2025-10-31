import React from 'react';

// Form validation utility with real-time validation and custom rules

export const ValidationRules = {
  REQUIRED: 'required',
  EMAIL: 'email',
  MIN_LENGTH: 'minLength',
  MAX_LENGTH: 'maxLength',
  PASSWORD: 'password',
  AMOUNT: 'amount',
  USERNAME: 'username',
  PHONE: 'phone',
  URL: 'url',
  NUMBER: 'number',
  POSITIVE_NUMBER: 'positiveNumber'
};

export const ValidationMessages = {
  [ValidationRules.REQUIRED]: 'This field is required.',
  [ValidationRules.EMAIL]: 'Please enter a valid email address.',
  [ValidationRules.MIN_LENGTH]: (min) => `Must be at least ${min} characters.`,
  [ValidationRules.MAX_LENGTH]: (max) => `Must be no more than ${max} characters.`,
  [ValidationRules.PASSWORD]: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.',
  [ValidationRules.AMOUNT]: 'Please enter a valid amount.',
  [ValidationRules.USERNAME]: 'Username must be 3-20 characters, letters and numbers only.',
  [ValidationRules.PHONE]: 'Please enter a valid phone number.',
  [ValidationRules.URL]: 'Please enter a valid URL.',
  [ValidationRules.NUMBER]: 'Please enter a valid number.',
  [ValidationRules.POSITIVE_NUMBER]: 'Please enter a positive number.'
};

// Validation functions
const validators = {
  [ValidationRules.REQUIRED]: (value) => {
    return value !== null && value !== undefined && value.toString().trim() !== '';
  },
  
  [ValidationRules.EMAIL]: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  },
  
  [ValidationRules.MIN_LENGTH]: (value, min) => {
    return value && value.toString().length >= min;
  },
  
  [ValidationRules.MAX_LENGTH]: (value, max) => {
    return value && value.toString().length <= max;
  },
  
  [ValidationRules.PASSWORD]: (value) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(value);
  },
  
  [ValidationRules.AMOUNT]: (value) => {
    const amountRegex = /^\d+(\.\d{1,2})?$/;
    return amountRegex.test(value) && parseFloat(value) >= 0;
  },
  
  [ValidationRules.USERNAME]: (value) => {
    const usernameRegex = /^[a-zA-Z0-9]{3,20}$/;
    return usernameRegex.test(value);
  },
  
  [ValidationRules.PHONE]: (value) => {
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    return phoneRegex.test(value.replace(/[\s\-\(\)]/g, ''));
  },
  
  [ValidationRules.URL]: (value) => {
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  },
  
  [ValidationRules.NUMBER]: (value) => {
    return !isNaN(value) && !isNaN(parseFloat(value));
  },
  
  [ValidationRules.POSITIVE_NUMBER]: (value) => {
    return !isNaN(value) && parseFloat(value) > 0;
  }
};

export const validateField = (value, rules) => {
  const errors = [];
  
  rules.forEach(rule => {
    const { type, params } = rule;
    const validator = validators[type];
    
    if (validator && !validator(value, params)) {
      const message = typeof ValidationMessages[type] === 'function' 
        ? ValidationMessages[type](params)
        : ValidationMessages[type];
      errors.push(message);
    }
  });
  
  return errors;
};

export const validateForm = (formData, validationSchema) => {
  const errors = {};
  let isValid = true;
  
  Object.keys(validationSchema).forEach(fieldName => {
    const fieldRules = validationSchema[fieldName];
    const fieldValue = formData[fieldName];
    const fieldErrors = validateField(fieldValue, fieldRules);
    
    if (fieldErrors.length > 0) {
      errors[fieldName] = fieldErrors;
      isValid = false;
    }
  });
  
  return { isValid, errors };
};

// Predefined validation schemas
export const ValidationSchemas = {
  LOGIN: {
    username: [
      { type: ValidationRules.REQUIRED }
    ],
    password: [
      { type: ValidationRules.REQUIRED }
    ]
  },
  
  REGISTER: {
    username: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.USERNAME }
    ],
    email: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.EMAIL }
    ],
    password: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.PASSWORD }
    ]
  },
  
  TRANSACTION: {
    amount: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.AMOUNT }
    ],
    description: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.MAX_LENGTH, params: 100 }
    ]
  },
  
  ACCOUNT: {
    name: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.MIN_LENGTH, params: 2 },
      { type: ValidationRules.MAX_LENGTH, params: 50 }
    ],
    balance: [
      { type: ValidationRules.REQUIRED },
      { type: ValidationRules.NUMBER }
    ]
  }
};

// Real-time validation hook
export const useFieldValidation = (value, rules) => {
  const [errors, setErrors] = React.useState([]);
  const [isValid, setIsValid] = React.useState(true);
  const [isDirty, setIsDirty] = React.useState(false);
  
  React.useEffect(() => {
    if (isDirty) {
      const fieldErrors = validateField(value, rules);
      setErrors(fieldErrors);
      setIsValid(fieldErrors.length === 0);
    }
  }, [value, rules, isDirty]);
  
  const markAsDirty = () => setIsDirty(true);
  
  return { errors, isValid, isDirty, markAsDirty };
}; 