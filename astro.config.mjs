// @ts-check
import { unified } from '@astrojs/markdown-remark';
import { defineConfig } from 'astro/config';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import remarkProseWhitespace from './src/lib/remark-prose-whitespace.mjs';
import rehypeSourceSpacing from './src/lib/rehype-source-spacing.mjs';
import rehypeArticleTables from './src/lib/rehype-article-tables.mjs';
import rehypeTravelPhotos from './src/lib/rehype-travel-photos.mjs';

function remarkArticleImagePerformance() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === 'image') {
        node.data ??= {};
        node.data.hProperties = {
          ...node.data.hProperties,
          decoding: 'async',
          loading: 'lazy',
        };
      }

      node.children?.forEach(visit);
    };

    visit(tree);
  };
}

function rehypeArticleLinks() {
  return (tree) => {
    const visit = (node) => {
      if (node.type === 'element' && node.tagName === 'a'
        && /^(?:https?:)?\/\//i.test(node.properties?.href ?? '')) {
        node.properties.target = '_blank';
        const existingRel = node.properties.rel ?? [];
        const rel = new Set(Array.isArray(existingRel)
          ? existingRel
          : String(existingRel).split(/\s+/).filter(Boolean));
        rel.add('noopener');
        rel.add('noreferrer');
        node.properties.rel = [...rel];
      }

      node.children?.forEach(visit);
    };

    visit(tree);
  };
}

// https://astro.build/config
export default defineConfig({
  site: 'https://zhanghao0806.com',
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      langAlias: {
        Python: 'python',
        JSON: 'json',
      },
    },
    processor: unified({
      remarkPlugins: [remarkMath, remarkProseWhitespace, remarkArticleImagePerformance],
      rehypePlugins: [rehypeKatex, rehypeSourceSpacing, rehypeArticleLinks, rehypeArticleTables, rehypeTravelPhotos],
    }),
  },
});
