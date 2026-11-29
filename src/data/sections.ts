export const sections = {
  news: { title: 'News', kicker: 'News portal', text: 'Tech, AI and business news that matters — explained simply.' },
  updates: { title: 'Updates', kicker: 'Updates', text: 'What is new at Idea Bari: channel news, launches and announcements.' },
  ideas: { title: 'Content Ideas', kicker: 'Ideas', text: 'Fresh ideas for businesses, startups and creators.' },
  tutorials: { title: 'Tutorials', kicker: 'Learn', text: 'Step-by-step guides, most with a video walkthrough.' },
  plugins: { title: 'Plugins', kicker: 'Plugins', text: 'Plugins and presets for Premiere Pro, After Effects and more.' },
} as const;
export type SectionKey = keyof typeof sections;
