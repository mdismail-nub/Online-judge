export type LocaleCode = 'en' | 'bn';

export interface TranslationDictionary {
  localeLabel: string;
  brandName: string;
  tagline: string;
  nav: {
    explore: string;
    problems: string;
    contests: string;
    courses: string;
    roadmaps: string;
    organizations: string;
    leaderboard: string;
    dashboard: string;
    admin: string;
    searchPlaceholder: string;
    signIn: string;
    register: string;
  };
  landing: {
    heroHeadline: string;
    heroSubhead: string;
    exploreProblemsCta: string;
    exploreContestsCta: string;
    statsHeading: string;
    featuresHeading: string;
    howItWorksHeading: string;
    featuredProblemsHeading: string;
    upcomingContestsHeading: string;
    communityHeading: string;
  };
  common: {
    phaseNoticeTitle: string;
    viewAll: string;
    emptyDataLabel: string;
    languageSwitcherLabel: string;
  };
}
