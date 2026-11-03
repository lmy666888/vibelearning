import {t,useLocale} from '../i18n/index';
import type {ContentReview} from './contentReview';
/** Shared disclosure, not a badge granting educational or scoring authority. */
export function ContentReviewNotice({review}:{review:ContentReview}) {
  useLocale();
  return <p data-content-review={review.status}>{t(`intelligence:content_${review.status}`)}</p>;
}
