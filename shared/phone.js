import { getCountries, parsePhoneNumberFromString } from 'libphonenumber-js/max';
export { getCountries, getCountryCallingCode, getExampleNumber } from 'libphonenumber-js/max';
const countries = new Set(getCountries());
export function parseContactPhone(value, country) {
  if (!countries.has(country) || typeof value !== 'string' || !/^[+\d() .-]{1,30}$/.test(value.trim())) return undefined;
  const phone = parsePhoneNumberFromString(value.trim(), { defaultCountry: country, extract: false });
  if (!phone?.isValid() || phone.country !== country) return undefined;
  return phone;
}
