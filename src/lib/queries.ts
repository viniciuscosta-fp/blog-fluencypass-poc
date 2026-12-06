// Camada fina sobre astro:content. A lógica testável fica nas funções puras importadas.
import type { ImageMetadata } from 'astro';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { postPath, publishedSorted } from './posts';

export type Post = CollectionEntry<'blog'>;
export type Category = CollectionEntry<'categories'>;
export type Author = CollectionEntry<'authors'>;
export type Campaign = CollectionEntry<'campaigns'>;

export async function getCampaigns(): Promise<Campaign[]> {
  return getCollection('campaigns');
}

export interface PostImage {
  src: ImageMetadata;
  alt: string;
}

export async function getPublishedPosts(): Promise<Post[]> {
  return publishedSorted(await getCollection('blog'));
}

export async function getCategories(): Promise<Category[]> {
  const categories = await getCollection('categories');
  return categories.sort((a, b) => a.data.order - b.data.order || a.id.localeCompare(b.id));
}

export async function getCategoryMap(): Promise<Map<string, Category>> {
  return new Map((await getCategories()).map((category) => [category.id, category]));
}

export async function getAuthor(id: string): Promise<Author> {
  const author = await getEntry('authors', id);
  if (!author) throw new Error(`Autor "${id}" não existe em src/content/authors/`);
  return author;
}

export function categoryOf(post: Post, categories: Map<string, Category>): Category {
  const category = categories.get(post.data.category.id);
  if (!category) throw new Error(`Categoria "${post.data.category.id}" não existe em src/content/categories/`);
  return category;
}

export interface CardItem {
  href: string;
  title: string;
  description: string;
  categoryName: string;
  pubDate: Date;
  image: PostImage;
}

export function toCardItem(post: Post, categories: Map<string, Category>): CardItem {
  const category = categoryOf(post, categories);
  return {
    href: postPath(post.id),
    title: post.data.title,
    description: post.data.description,
    categoryName: category.data.name,
    pubDate: post.data.pubDate,
    image: imageOf(post, category),
  };
}

/** Imagem principal do artigo, ou a padrão da categoria quando o artigo não tem. */
export function imageOf(post: Post, category: Category): PostImage {
  if (post.data.heroImage && post.data.heroAlt) {
    return { src: post.data.heroImage, alt: post.data.heroAlt };
  }
  return { src: category.data.defaultImage, alt: category.data.defaultImageAlt };
}
