import { commercialPage } from '../../commercial/next-response.mjs';

export function GET() {
  return commercialPage('de');
}
