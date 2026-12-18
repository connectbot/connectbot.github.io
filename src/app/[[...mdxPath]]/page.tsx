import type { Metadata } from 'next';
import type { FC } from 'react';
import { generateStaticParamsFor, importPage } from 'nextra/pages';
import { removeLinks } from 'nextra/remove-links';
import { ArticleNavigation } from '@/components/ArticleNavigation';
import { JsonLd } from '@/components/JsonLd';
import { useMDXComponents as getMDXComponents } from '../../mdx-components';
import { pageMetadata, siteUrl } from '../seo';

export const generateStaticParams = generateStaticParamsFor('mdxPath');

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const { metadata } = await importPage(params.mdxPath);
  if (metadata.description == null) {
    throw new Error(`Missing description for ${params.mdxPath?.join('/') ?? 'homepage'}`);
  }
  const path = (params.mdxPath ?? []).map(encodeURIComponent).join('/');
  const url = path ? `/${path}/` : '/';
  return {
    ...metadata,
    ...pageMetadata(url, metadata.title, metadata.description),
    alternates: {
      ...metadata.alternates,
      canonical: url,
    },
  };
}

type PageProps = Readonly<{
  params: Promise<{
    mdxPath: string[];
  }>;
}>;

const Wrapper = getMDXComponents().wrapper!;

const Page: FC<PageProps> = async (props) => {
  const params = await props.params;
  const result = await importPage(params.mdxPath);
  const { default: MDXContent, toc, metadata, sourceCode } = result;
  return (
    <Wrapper toc={toc} metadata={metadata} sourceCode={sourceCode}>
      {(params.mdxPath?.length ?? 0) > 0 && toc.length > 0 && (
        <ArticleNavigation headings={toc.map(({ id, depth, value }) => ({ id, depth, title: removeLinks(value) }))} />
      )}
      {params.mdxPath?.length === 2 && (
        <JsonLd data={{
          '@type': 'BreadcrumbList',
          'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': params.mdxPath[0] === 'guides' ? 'Guides' : 'Keyboards', 'item': `${siteUrl}/${params.mdxPath[0]}/` },
            { '@type': 'ListItem', 'position': 2, 'name': metadata.title },
          ],
        }}
        />
      )}
      <MDXContent {...props} params={params} />
    </Wrapper>
  );
};

export default Page;
