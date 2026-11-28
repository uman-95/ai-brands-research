'use client';

import { Claude, Gemini, OpenAI, Perplexity } from '@lobehub/icons';
import type { ProviderSlug } from '@ai-brands/shared';

type ProviderLogoProps = {
  slug: ProviderSlug;
  size?: number;
};

export function ProviderLogo(props: ProviderLogoProps) {
  const size = props.size ?? 20;
  const icon =
    props.slug === 'openai' ? (
      <OpenAI size={size} />
    ) : props.slug === 'claude' ? (
      <Claude.Color size={size} />
    ) : props.slug === 'gemini' ? (
      <Gemini.Color size={size} />
    ) : (
      <Perplexity.Color size={size} />
    );
  return (
    <span aria-hidden="true" className="inline-flex">
      {icon}
    </span>
  );
}
