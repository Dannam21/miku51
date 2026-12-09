import { useState } from 'react'
import { otherRestaurantType, restaurantTypes } from '../../../utils/registrationValidation'
import { RegisterField, type RegisterFieldsProps } from './RegisterField'
import { RegisterIcon } from './RegisterIcon'

export function RestaurantDetailsFields({ errors, clearError }: RegisterFieldsProps) {
  const [type, setType] = useState('')
  return (
    <section className="register-section" aria-labelledby="restaurant-details-title">
      <h2 className="register-section-title" id="restaurant-details-title"><RegisterIcon name="store" />Datos del restaurante</h2>
      <div className="register-fields">
        <RegisterField name="restaurantName" label="Nombre del restaurante" icon="store" placeholder="Ej. Sabor Andino"
          autoComplete="organization" required error={errors.restaurantName} onInput={() => clearError('restaurantName')} />
        <div className="auth-field">
          <label htmlFor="register-restaurantType"><RegisterIcon name="utensils" />Tipo de restaurante</label>
          <select id="register-restaurantType" name="restaurantType" required value={type}
            onChange={event => { setType(event.target.value); clearError('restaurantType') }}
            aria-invalid={Boolean(errors.restaurantType)} aria-describedby={errors.restaurantType ? 'register-restaurantType-error' : undefined}>
            <option value="" disabled>Selecciona un tipo</option>
            {restaurantTypes.map(type => <option key={type}>{type}</option>)}
            <option value={otherRestaurantType}>Otro</option>
          </select>
          {errors.restaurantType && <p id="register-restaurantType-error" className="auth-field-error" role="alert">{errors.restaurantType}</p>}
        </div>
        {type === otherRestaurantType && (
          <div className="register-full">
            <RegisterField name="customType" label="Especifica el tipo de restaurante" icon="utensils" placeholder="Ej. Heladería"
              required error={errors.customType} onInput={() => clearError('customType')} />
          </div>
        )}
        <RegisterField name="address" label="Dirección" icon="pin" placeholder="Ej. Av. Perú 123, Lima"
          autoComplete="street-address" required error={errors.address} onInput={() => clearError('address')} />
        <RegisterField name="ruc" label="RUC (opcional)" icon="card" placeholder="Ej. 20123456789" inputMode="numeric"
          error={errors.ruc} onInput={() => clearError('ruc')} />
      </div>
    </section>
  )
}
