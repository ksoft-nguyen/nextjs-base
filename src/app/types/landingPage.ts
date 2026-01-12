export enum LandingPageCode {
  NEW = 'NEW',
  FEATURED = 'FEATURED',
  KOL_HOME = 'KOL_HOME',
  KOL_LIST = 'KOL_LIST',
  KOL_VIDEO = 'KOL_VIDEO',
  BANNER_1 = 'BANNER_1',
  BANNER_2 = 'BANNER_2',
  BLOG = 'BLOG',
}
export default interface LandingPage {
  id: string;
  code: LandingPageCode;
  title: string;
  description: string;
  createdAt: Date;
  updatedAt?: Date;
}
