import { modelMounts } from './model-mounts.js';

const directoryMounts = {
  'optimized-models': 'public/models/optimized-models',
  textures: 'public/textures',
  images: 'public/images/site',
  'Model thumbnails': 'public/images/Model thumbnails',
  'Click Through Tutorial': 'public/images/Click Through Tutorial',
  fonts: 'public/fonts',
  css: 'public/styles/css',
};

// Repository paths are independent of historical public URLs. Keep this map shared
// by development, production copying, asset tools and path tests.
export const siteMounts = {
  ...directoryMounts,
  ...modelMounts,
  '3d/textures/Desk_Diffuse_baseColor.png':
    'public/textures/Desk_Diffuse_baseColor.png',
  'src/theme/bootstrap.js': 'src/theme/bootstrap.js',
  'bootstrap.min.css': 'public/styles/bootstrap.min.css',
  'mainAppMobile.html': 'legacy/pages/mainAppMobile.html',
  'about.html': 'legacy/pages/about.html',
  'contact.html': 'legacy/pages/contact.html',
  'favicon.png': 'public/images/favicon.png',
  'styleNew.css': 'public/styles/styleNew.css',
  'style.css': 'public/styles/style.css',
  'services.html': 'legacy/pages/services.html',
  'testHTMLfile.html': 'legacy/pages/testHTMLfile.html',
  'mobileOnlyCSS.css': 'public/styles/mobileOnlyCSS.css',
  'mainAppOld.html': 'legacy/pages/mainAppOld.html',
  'services - Copy.html': 'legacy/pages/services - Copy.html',
  'GLTFLoader.js': 'vendor/legacy/GLTFLoader.js',
  'OrbitControls.js': 'vendor/legacy/OrbitControls.js',
  'js/ui.js': 'src/legacy/ui.js',
  'js/share-url.js': 'src/legacy/share-url.js',
  'js/share-setup.js': 'src/legacy/share-setup.js',
  'js/main.js': 'src/legacy/main.js',
};

export function siteSourcePath(urlPath) {
  if (
    urlPath.includes('\\') ||
    urlPath.split('/').some((part) => part === '..' || part === '.')
  )
    throw new Error(`Invalid site path: ${urlPath}`);
  if (Object.hasOwn(siteMounts, urlPath)) return siteMounts[urlPath];
  for (const [url, source] of Object.entries(directoryMounts)) {
    if (urlPath.startsWith(`${url}/`))
      return source + urlPath.slice(url.length);
  }
  return urlPath;
}
