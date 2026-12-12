/** @type {import('next-sitemap').IConfig} */
const config = {
  siteUrl: 'https://connectbot.org',
  generateRobotsTxt: true,
  autoLastmod: false,
  outDir: './out',
  exclude: ['/icon.png', '/video-sitemap.xml'],
  robotsTxtOptions: {
    additionalSitemaps: ['https://connectbot.org/video-sitemap.xml'],
  },
};

export default config;
