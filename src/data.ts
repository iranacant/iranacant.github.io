import { GameType } from './types';

export interface ValuationTicket {
  id: string;
  userEmail: string;
  game: string;
  status: 'Open' | 'Pending_Review' | 'Reviewed' | 'Closed';
  createdAt: string;
  details: {
    level?: number;
    mythicSkins?: number;
    legendarySkins?: number;
    epicSkins?: number;
    battlePassCount?: number;
    hasDamascus?: boolean;
    townHallLevel?: number;
    barbarianKingLevel?: number;
    archerQueenLevel?: number;
    grandWardenLevel?: number;
    royalChampionLevel?: number;
    wallLevelMaxed?: number;
    builderHallLevel?: number;
    teamStrength?: number;
    epicPlayers?: number;
    legendPlayers?: number;
    gpPoints?: number;
    coins?: number;
    phoneNumber?: string;
    platform?: string;
    platformId?: string;
    dealAmount?: string;
    targetGame?: string;
    preferredTime?: string;
  };
  screenshotUrl?: string;
  assessedValueUsd?: number;
  adminComment?: string;
  messages: {
    id: string;
    sender: 'user' | 'admin';
    text: string;
    createdAt: string;
  }[];
}

/** Empty by default — tickets are loaded from /api/tickets */
export const initialValuationTickets: ValuationTicket[] = [];
