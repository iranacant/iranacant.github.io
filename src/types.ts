export enum GameType {
  CoD = 'Call of Duty',
  CoC = 'Clash of Clans',
  eFootball = 'eFootball',
}

export interface TicketMessage {
  id: string;
  sender: 'user' | 'admin';
  text: string;
  createdAt: string;
}

export interface CoDValuationInput {
  level: number;
  mythicSkins: number;
  legendarySkins: number;
  epicSkins: number;
  battlePassCount: number;
  hasDamascus: boolean;
}

export interface CoCValuationInput {
  townHallLevel: number;
  barbarianKingLevel: number;
  archerQueenLevel: number;
  grandWardenLevel: number;
  royalChampionLevel: number;
  wallLevelMaxed: number; // percentage
  builderHallLevel: number;
}

export interface EFootballValuationInput {
  teamStrength: number;
  epicPlayers: number;
  legendPlayers: number;
  gpPoints: number;
  coins: number;
  addMessage: string;
  screenshotBase64: string;
}

export interface PricingFormulas {
  codLevelMultiplier: number;
  codMythicMultiplier: number;
  codLegendaryMultiplier: number;
  codEpicMultiplier: number;
  codBpMultiplier: number;
  codDamascusBonus: number;
  cocThBasePrice_14: number;
  cocThBasePrice_15: number;
  cocThBasePrice_16: number;
  cocHeroMultiplier: number;
  cocWallMultiplier: number;
}
