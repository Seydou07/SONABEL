import { useState, useCallback } from 'react';

/**
 * Hook personnalisé pour gérer les formulaires modernes
 * avec validation et gestion d'erreurs intégrées
 */
const useModernForm = (initialValues = {}, validationSchema = null) => {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mettre à jour une valeur
  const setValue = useCallback((name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Effacer l'erreur si le champ est modifié
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  }, [errors]);

  // Gérer le changement de champ
  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    setValue(name, fieldValue);
  }, [setValue]);

  // Gérer le changement pour les selects
  const handleSelectChange = useCallback((name, value) => {
    setValue(name, value);
  }, [setValue]);

  // Valider un champ
  const validateField = useCallback((name, value) => {
    if (!validationSchema) return '';
    
    try {
      const fieldSchema = validationSchema[name];
      if (fieldSchema) {
        fieldSchema.parse(value);
      }
      return '';
    } catch (error) {
      return error.message || 'Ce champ est invalide';
    }
  }, [validationSchema]);

  // Valider tout le formulaire
  const validateForm = useCallback(() => {
    if (!validationSchema) return true;
    
    const newErrors = {};
    let isValid = true;

    Object.keys(validationSchema).forEach(fieldName => {
      const error = validateField(fieldName, values[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [validationSchema, values, validateField]);

  // Gérer le flou (blur) d'un champ
  const handleBlur = useCallback((e) => {
    const { name } = e.target;
    setTouched(prev => ({ ...prev, [name]: true }));
    
    const error = validateField(name, values[name]);
    if (error) {
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  }, [values, validateField]);

  // Réinitialiser le formulaire
  const resetForm = useCallback((newValues = initialValues) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
  }, [initialValues]);

  // Soumettre le formulaire
  const handleSubmit = useCallback(async (onSubmit) => {
    if (!validateForm()) return false;
    
    setIsSubmitting(true);
    try {
      await onSubmit(values);
      return true;
    } catch (error) {
      console.error('Erreur lors de la soumission:', error);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, [values, validateForm]);

  // Obtenir les props pour un champ
  const getFieldProps = useCallback((name) => ({
    name,
    value: values[name] || '',
    onChange: handleChange,
    onBlur: handleBlur,
    error: !!errors[name],
    helperText: errors[name] || '',
    touched: touched[name]
  }), [values, errors, touched, handleChange, handleBlur]);

  // Obtenir les props pour un select
  const getSelectProps = useCallback((name) => ({
    value: values[name] || '',
    onChange: (value) => handleSelectChange(name, value),
    error: !!errors[name],
    helperText: errors[name] || ''
  }), [values, errors, handleSelectChange]);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    setValue,
    handleChange,
    handleSelectChange,
    handleBlur,
    handleSubmit,
    resetForm,
    validateForm,
    validateField,
    getFieldProps,
    getSelectProps
  };
};

export default useModernForm;
