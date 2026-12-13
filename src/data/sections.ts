export const sections = {
  news: { title: 'News', kicker: 'News portal', text: 'Tech, AI and business news that matters — explained simply.' },
  'deep-footnote': { title: 'Deep Footnote', kicker: 'Deep Footnote', text: 'World, tech and health stories with the part most headlines leave out. Every story links its sources.' },
  updates: { title: 'Updates', kicker: 'Updates', text: 'What is new at Idea Bari: channel news, launches and announcements.' },
  ideas: { title: 'Content Ideas', kicker: 'Ideas', text: 'Fresh ideas for businesses, startups and creators.' },
  tutorials: { title: 'Tutorials', kicker: 'Learn', text: 'Step-by-step guides, most with a video walkthrough.' },
  health: { title: 'Health', kicker: 'স্বাস্থ্য', text: 'স্বাস্থ্য নিয়ে সহজ ভাষায় নির্ভরযোগ্য তথ্য। এগুলো সাধারণ তথ্য, চিকিৎসকের পরামর্শের বিকল্প নয়।' },
  plugins: { title: 'Plugins', kicker: 'Plugins', text: 'Plugins and presets for Premiere Pro, After Effects and more.' },
} as const;
export type SectionKey = keyof typeof sections;
