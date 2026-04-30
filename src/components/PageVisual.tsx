interface PageVisualProps {
  src: string;
  alt: string;
  shape?: 'banner' | 'hero';
}

export function PageVisual({ src, alt, shape = 'banner' }: PageVisualProps) {
  const aspect = shape === 'hero' ? 'aspect-[16/9]' : 'aspect-[16/6]';

  return (
    <section className="overflow-hidden rounded-lg border border-ink-200 bg-ink-800 shadow-soft dark:border-ink-700">
      <img src={src} alt={alt} className={`${aspect} w-full object-cover`} />
    </section>
  );
}
