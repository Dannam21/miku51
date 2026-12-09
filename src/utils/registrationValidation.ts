import type { RegistrationData } from '../types/auth'

export const restaurantTypes = [
  'Restaurante de comida criolla',
  'Restaurante de sushi y comida japonesa',
  'Restaurante de comida china o chifa',
  'Pollería',
  'Cevichería',
  'Cafetería',
  'Panadería y pastelería',
  'Pizzería',
  'Hamburguesería',
  'Comida rápida',
  'Restaurante de comida internacional',
  'Bar restaurante',
] as const

export const otherRestaurantType = 'other'
export const minimumPasswordLength = 8

export function passwordRequirements(password: string, confirmation: string) {
  return {
    longEnough: Boolean(password.trim()) && password.length >= minimumPasswordLength,
    matches: confirmation.length > 0 && password === confirmation,
  }
}

export function validatePasswordFields(password: string, confirmation: string): Pick<RegistrationErrors, 'password' | 'confirmPassword'> {
  const requirements = passwordRequirements(password, confirmation)
  const errors: Pick<RegistrationErrors, 'password' | 'confirmPassword'> = {}
  if (!password.trim()) errors.password = 'Ingresa una contraseña.'
  else if (!requirements.longEnough) errors.password = `Usa al menos ${minimumPasswordLength} caracteres.`
  if (!confirmation) errors.confirmPassword = 'Confirma tu contraseña.'
  else if (!requirements.matches) errors.confirmPassword = 'Las contraseñas no coinciden.'
  return errors
}

export type RegistrationField = keyof RegistrationData
export type RegistrationErrors = Partial<Record<RegistrationField, string>>

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function isEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function normalizeText(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

type ValidatedRegistration = Pick<RegistrationData, 'adminName' | 'email' | 'phone' | 'password' | 'restaurantName' | 'restaurantType' | 'address'> & { ruc?: string }

export function validateRegistration(input: RegistrationData):
  { valid: true; data: ValidatedRegistration } | { valid: false; errors: RegistrationErrors } {
  const adminName = normalizeText(input.adminName)
  const email = normalizeEmail(input.email)
  const phone = input.phone.replace(/[\s().-]/g, '')
  const restaurantName = normalizeText(input.restaurantName)
  const customType = normalizeText(input.customType)
  const address = normalizeText(input.address)
  const ruc = input.ruc.trim()
  const isOther = input.restaurantType === otherRestaurantType
  const errors: RegistrationErrors = {}

  if (!adminName) errors.adminName = 'Ingresa tu nombre completo.'
  if (!email) errors.email = 'Ingresa tu correo electrónico.'
  else if (!isEmail(email)) errors.email = 'Ingresa un correo electrónico válido.'
  if (!phone) errors.phone = 'Ingresa tu teléfono.'
  else if (!/^(?:\+51)?\d{9}$/.test(phone)) errors.phone = 'Ingresa 9 dígitos, con o sin el prefijo +51.'
  Object.assign(errors, validatePasswordFields(input.password, input.confirmPassword))
  if (!restaurantName) errors.restaurantName = 'Ingresa el nombre del restaurante.'
  if (!isOther && !restaurantTypes.some(type => type === input.restaurantType)) errors.restaurantType = 'Selecciona un tipo de restaurante.'
  if (isOther && !customType) errors.customType = 'Especifica el tipo de restaurante.'
  if (!address) errors.address = 'Ingresa la dirección del restaurante.'
  if (ruc && !/^\d{11}$/.test(ruc)) errors.ruc = 'Ingresa exactamente 11 dígitos.'
  if (Object.keys(errors).length) return { valid: false, errors }

  return {
    valid: true,
    data: {
      adminName,
      email,
      phone: phone.startsWith('+51') ? phone : `+51${phone}`,
      password: input.password,
      restaurantName,
      restaurantType: isOther ? customType : input.restaurantType,
      address,
      ruc: ruc || undefined,
    },
  }
}
