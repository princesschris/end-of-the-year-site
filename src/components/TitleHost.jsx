import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE } from '../lib/site';

const TITLES = {
  '/': `${SITE.name} \u00b7 Letters made just for you`,
  '/access': `Enter your code \u00b7 ${SITE.name}`,
  '/dashboard': `Your letters \u00b7 ${SITE.name}`,
  '/letters/christmas': `Your Christmas letter \u00b7 ${SITE.name}`,
  '/letters/end-of-year': `Your end-of-year letter \u00b7 ${SITE.name}`,
  '/admin': 'Overview \u00b7 Sender studio',
  '/admin/recipients': 'Recipients \u00b7 Sender studio',
  '/admin/letters': 'Letter editor \u00b7 Sender studio',
  '/admin/replies': 'Replies \u00b7 Sender studio',
  '/admin/nudges': 'Nudge list \u00b7 Sender studio',
};

export default function TitleHost() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    document.title = TITLES[path] ?? `Page not found \u00b7 ${SITE.name}`;
  }, [pathname]);

  return null;
}