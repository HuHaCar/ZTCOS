import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ScreenHeader, TagPill } from '../components/CosUI';
import { apiRequest } from '../api/client';
import { useAppData } from '../data/AppData';
import { KnowledgeArticle } from '../data/types';
import { useNav } from '../navigation/NavContext';

export default function KnowledgeScreen() {
  const { pop } = useNav();
  const { articles } = useAppData();
  const [category, setCategory] = useState('全部');
  const [active, setActive] = useState<KnowledgeArticle | null>(null);

  const categories = useMemo(
    () => ['全部', ...Array.from(new Set(articles.map(a => a.category)))],
    [articles],
  );

  const list = useMemo(
    () => (category === '全部' ? articles : articles.filter(a => a.category === category)),
    [articles, category],
  );

  if (active) {
    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <ScreenHeader title="文章详情" onBack={() => setActive(null)} />
        <ScrollView contentContainerStyle={styles.articleContent} showsVerticalScrollIndicator={false}>
          <TagPill label={active.category} tone="blue" />
          <Text style={styles.articleTitle}>{active.title}</Text>
          <Text style={styles.articleMeta}>
            {active.author} · {active.date} · {active.views} 次阅读
          </Text>
          <View style={styles.articleDivider} />
          {active.content.map((p, idx) => (
            <Text key={idx} style={styles.articleParagraph}>
              {p}
            </Text>
          ))}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScreenHeader title="知识库" onBack={pop} />
      <View style={styles.categoriesWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
          {categories.map(cat => {
            const selected = cat === category;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.8}
                style={[styles.categoryChip, selected && styles.categoryChipActive]}
                onPress={() => setCategory(cat)}>
                <Text style={[styles.categoryText, selected && styles.categoryTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {list.length === 0 ? <EmptyState text="暂无文章" /> : null}
        {list.map(article => (
          <TouchableOpacity
            key={article.id}
            activeOpacity={0.8}
            style={styles.card}
            onPress={async () => {
              setActive(article);
              try {
                const res = await apiRequest<{ views: number }>(
                  `/api/knowledge/articles/${article.id}/view`,
                  { method: 'POST' },
                );
                setActive({ ...article, views: res.views });
              } catch {
                // 忽略阅读量自增失败，文章已经打开不受影响。
              }
            }}>
            <View style={styles.cardTop}>
              <TagPill label={article.category} tone="blue" size="sm" />
              <Text style={styles.views}>{article.views} 阅读</Text>
            </View>
            <Text style={styles.title}>{article.title}</Text>
            <Text style={styles.summary} numberOfLines={2}>
              {article.summary}
            </Text>
            <View style={styles.footer}>
              <Text style={styles.footerText}>{article.author}</Text>
              <Text style={styles.footerText}>{article.date}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F4F5F9' },
  categoriesWrap: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 10,
  },
  categories: {
    paddingHorizontal: 14,
    gap: 8,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#F3F4F8',
  },
  categoryChipActive: {
    backgroundColor: '#2E7BF6',
  },
  categoryText: {
    fontSize: 14,
    color: '#5C626E',
  },
  categoryTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 26,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  views: {
    fontSize: 12,
    color: '#A0A4AE',
  },
  title: {
    marginTop: 10,
    fontSize: 16.5,
    fontWeight: '700',
    color: '#1E222C',
  },
  summary: {
    marginTop: 6,
    fontSize: 13.5,
    lineHeight: 20,
    color: '#6B707C',
  },
  footer: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontSize: 12,
    color: '#A0A4AE',
  },
  articleContent: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 32,
    backgroundColor: '#FFFFFF',
    flexGrow: 1,
  },
  articleTitle: {
    marginTop: 12,
    fontSize: 21,
    fontWeight: '700',
    color: '#1E222C',
    lineHeight: 29,
  },
  articleMeta: {
    marginTop: 10,
    fontSize: 12.5,
    color: '#9AA0A6',
  },
  articleDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#E9EBF1',
    marginVertical: 18,
  },
  articleParagraph: {
    fontSize: 15.5,
    lineHeight: 26,
    color: '#2E323C',
    marginBottom: 14,
  },
});
