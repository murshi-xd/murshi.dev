import { createLlmsFullText, textResponse } from '@/lib/llms';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function GET() {
  return textResponse(await createLlmsFullText());
}
