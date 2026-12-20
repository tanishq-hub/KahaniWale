import { siteConfig } from '../config/siteConfig';

const clientLogoModules = import.meta.glob(
  '/Clients/**/*.{svg,png,webp,SVG,PNG,WEBP}',
  { eager: true, import: 'default' }
);

function formatClientName(filePath) {
  const base = filePath.split('/').pop() || '';
  return base.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
}

const folderLogos = Object.entries(clientLogoModules)
  .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
  .slice(0, 8)
  .map(([filePath, url], idx) => ({
    id: `client-file-${String(idx + 1).padStart(2, '0')}`,
    index: String(idx + 1).padStart(2, '0'),
    name: formatClientName(filePath) || `Client ${String(idx + 1).padStart(2, '0')}`,
    logoSrc: url,
  }));

const configuredSlots = (siteConfig.handledClients || []).slice(0, 8);

export const clientLogoItems = Array.from({ length: 8 }, (_, idx) => {
  const num = String(idx + 1).padStart(2, '0');
  const fromFolder = folderLogos[idx];
  const fromConfig = configuredSlots[idx];

  const logoSrc = fromFolder?.logoSrc || fromConfig?.logoSrc || '';
  const name = fromFolder?.name || fromConfig?.name || `Client ${num}`;

  return {
    id: fromConfig?.id || `client-${num}`,
    index: num,
    title: name,
    name,
    logoSrc,
    isPlaceholder: !logoSrc && !fromConfig?.name,
  };
});
