import { localizedSection } from '../../../commercial/next-response.mjs';

export function GET(request, context) {
  return localizedSection('es', context, request);
}
