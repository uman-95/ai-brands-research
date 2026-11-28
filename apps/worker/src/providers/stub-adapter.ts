import { PermanentError, type AIProvider, type ProviderSlug } from '@ai-brands/shared';

export function createStubAdapter(slug: ProviderSlug): AIProvider {
  return {
    slug,
    async ask() {
      throw new PermanentError(`${slug} is not enabled in this proof of concept`);
    },
  };
}
