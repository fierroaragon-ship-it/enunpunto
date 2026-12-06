import { localizedSection } from '../../../commercial/next-response.mjs';

export function GET(_request, context) {
  return localizedSection('ru', context);
}
