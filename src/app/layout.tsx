import type { Metadata } from 'next';
import type { FC, ReactNode } from 'react';

import { Raleway, Source_Sans_3 } from 'next/font/google';
import localFont from 'next/font/local';
import {
  LastUpdated,
  Layout,
  Navbar,
  ThemeSwitch,
} from 'nextra-theme-docs';
import { Head } from 'nextra/components';
import { getPageMap } from 'nextra/page-map';
import { HeaderSearch } from '@/components/HeaderSearch';
import { MobileNavigation } from '@/components/MobileNavigation';
import { SupportLink } from '@/components/SupportLink';
import themeConfig from '@/theme.config';
import './styles.css';

// Preload fonts, but keep the fallback for this visit if a font arrives too late.
// Swapping after first paint can rewrap text and move the content below it.
const raleway = Raleway({
  weight: ['300', '400', '700'],
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-raleway',
});

const sourceSans = Source_Sans_3({
  weight: ['300', '400', '700'],
  subsets: ['latin'],
  display: 'optional',
  variable: '--font-source-sans',
});

const datatypeThin = localFont({
  src: [
    {
      path: '../../public/fonts/logo-font.woff2',
      weight: '100',
      style: 'normal',
    },
  ],
  display: 'optional',
  variable: '--font-datatype-thin',
});

const description = 'Open-source SSH and Mosh client for Android. Access remote terminals, switch between sessions, and create secure SSH tunnels.';

export const metadata: Metadata = {
  description,
  openGraph: { title: 'ConnectBot', description },
  title: {
    absolute: '',
    template: '%s | ConnectBot',
  },
  metadataBase: new URL('https://connectbot.org'),
  appleWebApp: {
    title: 'ConnectBot',
  },
  other: {
    'msapplication-TileColor': '#fff',
  },
};

type LayoutProps = Readonly<{
  children: ReactNode;
}>;

const RootLayout: FC<LayoutProps> = async ({ children }) => {
  const pageMap = await getPageMap();

  const navbar = (
    <header className="site-header">
      <Navbar
        logo={themeConfig.logo}
        className="site-navbar"
      >
        <ThemeSwitch lite className="header-theme-switch" />
        <SupportLink />
      </Navbar>
      <MobileNavigation />
    </header>
  );

  return (
    <html lang="en" suppressHydrationWarning className={`${raleway.variable} ${sourceSans.variable} ${datatypeThin.variable}`}>
      <Head
        backgroundColor={{
          dark: 'rgb(15,23,42)',
          light: '#fafbfc',
        }}
        color={{
          hue: themeConfig.primaryHue,
          saturation: themeConfig.primarySaturation,
        }}
      >
        {themeConfig.head}
      </Head>
      <body>
        <Layout
          navbar={navbar}
          search={<HeaderSearch />}
          sidebar={themeConfig.sidebar}
          nextThemes={themeConfig.nextThemes}
          pageMap={pageMap}
          lastUpdated={<LastUpdated>Last Updated</LastUpdated>}
          themeSwitch={themeConfig.themeSwitch.getOptions()}
          footer={themeConfig.footer}
          docsRepositoryBase={themeConfig.docsRepositoryBase}
          editLink={themeConfig.editLink}
          feedback={themeConfig.feedback}
          toc={themeConfig.toc}
        >
          {children}
        </Layout>
      </body>
    </html>
  );
};

export default RootLayout;
