import { cn } from '../../utils/cn';
import { DentalScene } from './Illustrations';

interface ImagePlaceholderProps {
  /** Real image path (e.g. "/images/dentist.jpg"). If empty, the clinic's dental illustration is shown instead. */
  src?: string;
  alt: string;
  className?: string;
  /** Above-the-fold hero image (the page's largest paint): load immediately at high priority instead of lazily. */
  priority?: boolean;
}

/** Renders the uploaded image when there is one, otherwise a branded dental illustration (never placeholder text). */
export function ImagePlaceholder({ src, alt, className, priority }: ImagePlaceholderProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
        className={cn('h-full w-full object-cover', className)}
      />
    );
  }
  return <DentalScene title={alt} className={className} />;
}
