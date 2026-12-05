import { useState } from 'react';
import { Maximize2, Music2, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { EventItemSettings } from '../types/siteSettings';
import { resolvedLocale } from '../i18n';
import { eventImageFallback, publicEventDate } from '../utils/publicEvents';
import { applyApiImageFallback, resolveProductImageUrl } from '../utils/imageFallback';
import ProductImageLightbox from './ProductImageLightbox';
import './EventPresentation.css';

export default function EventPhoto({ event, detailsHref }: { event: EventItemSettings; detailsHref?: string }) {
  const { t } = useTranslation('storefront');
  const [previewOpen, setPreviewOpen] = useState(false);
  const date = publicEventDate(event.date, resolvedLocale());
  const src = resolveProductImageUrl(event.imageUrl, eventImageFallback);

  return <>
    <div className="event-photo-playful">
      <Music2 className="event-photo-doodle" aria-hidden="true" /><Sparkles className="event-photo-sparkle" aria-hidden="true" />
      <button type="button" className="event-photo-print" aria-haspopup="dialog" aria-label={t('events.enlargePhoto', { title: event.title })} onClick={click => {
        click.currentTarget.focus({ preventScroll: true });
        setPreviewOpen(true);
      }}>
        <img src={src} alt="" loading="lazy" onError={e => applyApiImageFallback(e.currentTarget, eventImageFallback)} />
        <span className="event-photo-expand" aria-hidden="true"><Maximize2 size={17} /></span>
      </button>
      <time className="event-photo-date" dateTime={event.date}><strong>{date.day}</strong><span>{date.month}</span></time>
    </div>
    {previewOpen && <ProductImageLightbox
      src={src}
      alt={event.title}
      description={event.description}
      detailsHref={detailsHref}
      detailsLabel={t('events.viewEvent')}
      fallbackSrc={eventImageFallback}
      mark={<Music2 size={20} />}
      onClose={() => setPreviewOpen(false)}
    />}
  </>;
}
