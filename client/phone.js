import examples from 'libphonenumber-js/examples.mobile.json';
import { getCountries, getCountryCallingCode, getExampleNumber, parseContactPhone } from '../shared/phone.js';
export { parseContactPhone };
export function setupPhoneField(countrySelect, input, hint, error, labels, language) {
  const names = new Intl.DisplayNames([language], { type: 'region' });
  const sorted = getCountries().sort((a,b) => names.of(a).localeCompare(names.of(b), language));
  const preferred = ['TH', 'CN'];
  const countries = [...preferred, ...sorted.filter(country => !preferred.includes(country))];
  countrySelect.replaceChildren(...countries.map(country => {
    const option = document.createElement('option');
    option.value = country;
    option.textContent = `${names.of(country)} (+${getCountryCallingCode(country)})`;
    return option;
  }));
  countrySelect.value = 'TH';
  function updateHint() {
    const example = getExampleNumber(countrySelect.value, examples)?.formatNational() || '';
    hint.textContent = `${labels.phoneHint} ${example}`;
    input.placeholder = example;
  }
  function validate(showError = false) {
    const valid = !!parseContactPhone(input.value, countrySelect.value);
    const message = input.value ? labels.phoneError.replace('{country}', names.of(countrySelect.value)) : labels.required;
    input.setCustomValidity(valid ? '' : message);
    error.textContent = showError && !valid ? message : '';
    input.setAttribute('aria-invalid', String(showError && !valid));
    return valid;
  }
  input.addEventListener('input', () => validate(false));
  input.addEventListener('blur', () => { if (input.value) validate(true); });
  input.addEventListener('invalid', () => validate(true));
  countrySelect.addEventListener('change', () => {
    updateHint();
    if (input.value) validate(true);
  });
  input.form.addEventListener('reset', () => {
    queueMicrotask(() => { updateHint(); input.setCustomValidity(''); input.removeAttribute('aria-invalid'); error.textContent = ''; });
  });
  updateHint();
  return validate;
}
