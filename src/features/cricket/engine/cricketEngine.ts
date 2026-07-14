/**
 * cricketEngine.ts
 * Pure cricket scoring engine — no DOM, no rendering, no modals.
 * Ported 1:1 from the MatchDay HTML prototype's scoring logic.
 * Every function takes/mutates a CricketMatchState and returns a plain
 * result object describing what happened, so any UI (React, etc.) can
 * react to it however it wants.
 */

export type TeamKey = 'teamA' | 'teamB';
export type BatRole = 'striker' | 'nonStriker';

export interface BattingStat {
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
}

export interface BowlingStat {
  runs: number;
  balls: number;
  wickets: number;
}

export interface Team {
  name: string;
  players: string[];
}

export interface InningsSnapshot {
  battingStats: Record<string, BattingStat>;
  bowlingStats: Record<string, BowlingStat>;
  battingTeamKey: TeamKey;
  bowlingTeamKey: TeamKey;
}

export interface CricketMatchState {
  teamA: Team;
  teamB: Team;
  overs: number;
  currentOverFeed: string[];
  history: CricketMatchState[];

  tossWinner: TeamKey | null;
  tossChoice: 'bat' | 'bowl' | null;

  battingTeamKey: TeamKey | null;
  bowlingTeamKey: TeamKey | null;

  innings: 1 | 2;
  firstInningsScore: number | null;
  firstInningsTeamKey: TeamKey | null;
  target?: number;

  score: number;
  wickets: number;
  ballsThisOver: number;
  oversCompleted: number;

  striker: string | null;
  nonStriker: string | null;
  bowler: string | null;
  prevBowler: string | null;

  battingStats: Record<string, BattingStat>;
  bowlingStats: Record<string, BowlingStat>;
  ballFeed: string[];

  innings1?: InningsSnapshot | null;
}

/** Returned by every scoring action so the caller (UI) knows what to do next. */
export interface ActionResult {
  inningsEnded: boolean;
  matchEnded: boolean;
  requiresNewBatsman: boolean;
  requiresNewBowler: boolean;
  vacantRole?: BatRole;
}

const noAction = (): ActionResult => ({
  inningsEnded: false,
  matchEnded: false,
  requiresNewBatsman: false,
  requiresNewBowler: false,
});

function cloneMatchState(state: CricketMatchState): CricketMatchState {
  return JSON.parse(JSON.stringify(state)) as CricketMatchState;
}

function pushHistory(state: CricketMatchState): void {
  const snapshot = cloneMatchState(state);
  snapshot.history = [];
  state.history.push(snapshot);
}

function restoreSnapshot(state: CricketMatchState, snapshot: CricketMatchState): void {
  const history = state.history;
  Object.assign(state, snapshot);
  state.history = history;
}

/** players.length lookup for a given side - kept as a plain helper, not a method on state. */
function teamPlayers(state: CricketMatchState, key: TeamKey): string[] {
  return state[key].players;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

export function createMatchState(teamA: Team, teamB: Team, overs: number): CricketMatchState {
  return {
    teamA, teamB, overs,
    tossWinner: null, tossChoice: null,
    battingTeamKey: null, bowlingTeamKey: null,
    innings: 1,
    firstInningsScore: null, firstInningsTeamKey: null,
    score: 0, wickets: 0, ballsThisOver: 0, oversCompleted: 0,
    striker: null, nonStriker: null, bowler: null, prevBowler: null,
    battingStats: {}, bowlingStats: {}, ballFeed: [], currentOverFeed: [], history: [],
    innings1: null,
  };
}

/** Single random draw decides both the coin face and the toss winner - they can never contradict. */
export function flipCoin(): { face: 'HEADS' | 'TAILS'; winnerKey: TeamKey } {
  const r = cryptoRandom();
  return { face: r < 0.5 ? 'HEADS' : 'TAILS', winnerKey: r < 0.5 ? 'teamA' : 'teamB' };
}

export function cryptoRandom(): number {
  try {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  } catch {
    return Math.random();
  }
}

export function setupInnings(
  state: CricketMatchState,
  tossWinnerKey: TeamKey,
  battingKey: TeamKey,
  striker: string,
  nonStriker: string,
  bowler: string
): void {
  state.tossWinner = tossWinnerKey;
  state.tossChoice = battingKey === tossWinnerKey ? 'bat' : 'bowl';
  state.battingTeamKey = battingKey;
  state.bowlingTeamKey = battingKey === 'teamA' ? 'teamB' : 'teamA';
  state.striker = striker;
  state.nonStriker = nonStriker;
  state.bowler = bowler;
  state.battingStats[striker] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
  state.battingStats[nonStriker] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
  state.bowlingStats[bowler] = { runs: 0, balls: 0, wickets: 0 };
  state.prevBowler = null;
}

// ---------------------------------------------------------------------------
// Stat helpers (exported individually, as requested)
// ---------------------------------------------------------------------------

export function updateBattingStats(state: CricketMatchState, player: string, runs: number, ballFaced: boolean, boundaryType?: 'four' | 'six'): void {
  if (!state.battingStats[player]) state.battingStats[player] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
  state.battingStats[player].runs += runs;
  if (ballFaced) state.battingStats[player].balls += 1;
  if (boundaryType === 'four') state.battingStats[player].fours += 1;
  if (boundaryType === 'six') state.battingStats[player].sixes += 1;
}

export function updateBowlingStats(state: CricketMatchState, bowler: string, runsConceded: number, legalBall: boolean, wicket: boolean): void {
  if (!state.bowlingStats[bowler]) state.bowlingStats[bowler] = { runs: 0, balls: 0, wickets: 0 };
  state.bowlingStats[bowler].runs += runsConceded;
  if (legalBall) state.bowlingStats[bowler].balls += 1;
  if (wicket) state.bowlingStats[bowler].wickets += 1;
}

// ---------------------------------------------------------------------------
// Strike / over mechanics
// ---------------------------------------------------------------------------

export function swapStrike(state: CricketMatchState): void {
  if (!state.striker || !state.nonStriker) return; // last man batting alone - nobody to swap with
  const tmp = state.striker;
  state.striker = state.nonStriker;
  state.nonStriker = tmp;
}

function isInningsEnd(state: CricketMatchState): boolean {
  const oversDone = state.oversCompleted >= state.overs;
  const chased = state.innings === 2 && state.score >= (state.target ?? Infinity);
  const allOut = state.wickets >= teamPlayers(state, state.battingTeamKey as TeamKey).length - 1;
  return allOut || oversDone || chased;
}

// ---------------------------------------------------------------------------
// Scoring actions
// ---------------------------------------------------------------------------

/** A normal legal delivery: 0, 1, 2, 3, 4, or 6 runs off the bat. */
export function addRuns(state: CricketMatchState, runs: number): ActionResult {
  pushHistory(state);
  const striker = state.striker as string, bowler = state.bowler as string;
  updateBattingStats(state, striker, runs, true, runs === 4 ? 'four' : runs === 6 ? 'six' : undefined);
  updateBowlingStats(state, bowler, runs, true, false);
  state.score += runs;
  state.ballFeed.push(String(runs));
  state.currentOverFeed.push(String(runs));
  state.ballsThisOver += 1;

  if (runs % 2 === 1) swapStrike(state);

  if (state.ballsThisOver >= 6) {
    return completeOver(state);
  }
  return finishAction(state);
}

/** Wide: +1 run, illegal delivery (doesn't count toward the over), flat penalty only. */
export function addWide(state: CricketMatchState): ActionResult {
  pushHistory(state);
  const bowler = state.bowler as string;
  updateBowlingStats(state, bowler, 1, false, false);
  state.score += 1;
  state.ballFeed.push('Wd');
  state.currentOverFeed.push('Wd');
  return finishAction(state);
}

export function addBye(state: CricketMatchState, runs: number): ActionResult {
  pushHistory(state);
  const striker = state.striker as string, bowler = state.bowler as string;
  updateBattingStats(state, striker, 0, true); // ball faced, but bye runs aren't credited to the batsman
  updateBowlingStats(state, bowler, 0, true, false); // byes don't count against the bowler's runs conceded either
  state.score += runs;
  state.ballFeed.push(runs > 0 ? `b${runs}` : 'b');
  state.currentOverFeed.push(runs > 0 ? `b${runs}` : 'b');
  state.ballsThisOver += 1;
  if (runs % 2 === 1) swapStrike(state);
  if (state.ballsThisOver >= 6) {
    return completeOver(state);
  }
  return finishAction(state);
}

export function addLegBye(state: CricketMatchState, runs: number): ActionResult {
  pushHistory(state);
  const striker = state.striker as string, bowler = state.bowler as string;
  updateBattingStats(state, striker, 0, true); // ball faced, but leg-bye runs aren't credited to the batsman
  updateBowlingStats(state, bowler, 0, true, false); // leg-byes don't count against the bowler's runs conceded either
  state.score += runs;
  state.ballFeed.push(runs > 0 ? `lb${runs}` : 'lb');
  state.currentOverFeed.push(runs > 0 ? `lb${runs}` : 'lb');
  state.ballsThisOver += 1;
  if (runs % 2 === 1) swapStrike(state);
  if (state.ballsThisOver >= 6) {
    return completeOver(state);
  }
  return finishAction(state);
}

/** No ball: 1 run penalty + any runs scored off the bat, illegal delivery. */
export function addNoBall(state: CricketMatchState, runsOffBat: number): ActionResult {
  pushHistory(state);
  const striker = state.striker as string, bowler = state.bowler as string;
  const total = 1 + runsOffBat;
  updateBattingStats(state, striker, runsOffBat, false, runsOffBat === 4 ? 'four' : runsOffBat === 6 ? 'six' : undefined);
  updateBowlingStats(state, bowler, total, false, false);
  state.score += total;
  state.ballFeed.push(runsOffBat > 0 ? `Nb+${runsOffBat}` : 'Nb');
  state.currentOverFeed.push(runsOffBat > 0 ? `Nb+${runsOffBat}` : 'Nb');
  if (runsOffBat % 2 === 1) swapStrike(state);
  return finishAction(state);
}

/** Bowled / caught / LBW / stumped / hit-wicket - striker is out, credited to the bowler. */
export function addBowlerWicket(state: CricketMatchState): ActionResult {
  pushHistory(state);
  const striker = state.striker as string, bowler = state.bowler as string;
  updateBattingStats(state, striker, 0, true);
  updateBowlingStats(state, bowler, 0, true, true);
  state.wickets += 1;
  state.ballFeed.push('W');
  state.currentOverFeed.push('W');
  state.ballsThisOver += 1;
  state.striker = null; // vacant - caller must resolve via resolveBatsmanVacancy/selectNewBatsman

  if (state.ballsThisOver >= 6) {
    return completeOver(state, 'striker');
  }
  return finishAction(state, 'striker');
}

/**
 * Run out - either batsman may be the one dismissed, and it does NOT count
 * against the bowler's wicket tally (though it does count as a team wicket).
 * outPlayerName must be either state.striker or state.nonStriker (pre-ball identities).
 * runsCompleted = fully completed runs before the mix-up (the attempted/incomplete run doesn't count).
 */
export function addRunOut(state: CricketMatchState, outPlayerName: string, runsCompleted: number): ActionResult {
  pushHistory(state);
  const bowler = state.bowler as string;
  const origStriker = state.striker as string, origNonStriker = state.nonStriker;

  // runs completed are credited to the striker (the one who hit the ball) and count against the bowler,
  // but the wicket itself is not credited to the bowler
  updateBattingStats(state, origStriker, runsCompleted, true, runsCompleted === 4 ? 'four' : runsCompleted === 6 ? 'six' : undefined);
  updateBowlingStats(state, bowler, runsCompleted, false, false);
  state.score += runsCompleted;
  state.wickets += 1;
  state.ballFeed.push(runsCompleted > 0 ? `RO+${runsCompleted}` : 'RO');
  state.currentOverFeed.push(runsCompleted > 0 ? `RO+${runsCompleted}` : 'RO');
  state.ballsThisOver += 1;

  // fully completed runs mean the batsmen crossed and swapped ends - figure out which
  // physical end the dismissed player ended up at, and who survives where
  const crossed = runsCompleted % 2 === 1;
  const isOrigStriker = outPlayerName === origStriker;
  const outPlayerEnd: BatRole = isOrigStriker
    ? (crossed ? 'nonStriker' : 'striker')
    : (crossed ? 'striker' : 'nonStriker');
  const survivorName = isOrigStriker ? origNonStriker : origStriker;
  const survivorEnd: BatRole = outPlayerEnd === 'striker' ? 'nonStriker' : 'striker';

  state[outPlayerEnd] = null;
  state[survivorEnd] = survivorName;

  if (state.ballsThisOver >= 6) {
    return completeOver(state, outPlayerEnd);
  }
  return finishAction(state, outPlayerEnd);
}

// ---------------------------------------------------------------------------
// Over / innings / batsman-bowler resolution
// ---------------------------------------------------------------------------

function completeOver(state: CricketMatchState, vacantRole?: BatRole): ActionResult {
  state.oversCompleted += 1;
  state.ballsThisOver = 0;
  state.currentOverFeed = [];
  state.prevBowler = state.bowler;
  if (!vacantRole) swapStrike(state); // normal over-end strike rotation (only when no wicket also fell)

  if (isInningsEnd(state)) {
    const matchEnded = finishInnings(state);
    return { inningsEnded: true, matchEnded, requiresNewBatsman: false, requiresNewBowler: false };
  }

  if (vacantRole) {
    const vacancy = resolveBatsmanVacancy(state);
    return {
      inningsEnded: false, matchEnded: false,
      requiresNewBatsman: vacancy.requiresNewBatsman,
      requiresNewBowler: true, // over ended either way
      vacantRole,
    };
  }

  return { inningsEnded: false, matchEnded: false, requiresNewBatsman: false, requiresNewBowler: true };
}

function finishAction(state: CricketMatchState, vacantRole?: BatRole): ActionResult {
  if (isInningsEnd(state)) {
    const matchEnded = finishInnings(state);
    return { inningsEnded: true, matchEnded, requiresNewBatsman: false, requiresNewBowler: false };
  }
  if (vacantRole) {
    const vacancy = resolveBatsmanVacancy(state);
    return {
      inningsEnded: false, matchEnded: false,
      requiresNewBatsman: vacancy.requiresNewBatsman,
      requiresNewBowler: false,
      vacantRole,
    };
  }
  return noAction();
}

/** Players from the batting side who haven't been to the crease yet. */
export function getAvailableBatsmen(state: CricketMatchState): string[] {
  const used = new Set(Object.keys(state.battingStats));
  return teamPlayers(state, state.battingTeamKey as TeamKey).filter(p => !used.has(p));
}

/**
 * Called right after a wicket to figure out whether a replacement batsman
 * is actually needed, or whether the bench is empty and the survivor should
 * just carry on batting alone (last man standing).
 */
export function resolveBatsmanVacancy(state: CricketMatchState): { requiresNewBatsman: boolean } {
  // standard cricket rule: two batsmen required at all times, so the innings always
  // ends one wicket before the bench would run out - this should always be true here
  const available = getAvailableBatsmen(state);
  return { requiresNewBatsman: available.length > 0 };
}

export function selectNewBatsman(state: CricketMatchState, name: string, vacantRole: BatRole): void {
  state[vacantRole] = name;
  state.battingStats[name] = { runs: 0, balls: 0, fours: 0, sixes: 0 };
}

/** Bowlers eligible for the next over (can't bowl two overs back to back). */
export function getAvailableBowlers(state: CricketMatchState): string[] {
  return teamPlayers(state, state.bowlingTeamKey as TeamKey).filter(p => p !== state.prevBowler);
}

export function selectNewBowler(state: CricketMatchState, name: string): void {
  state.bowler = name;
  if (!state.bowlingStats[name]) state.bowlingStats[name] = { runs: 0, balls: 0, wickets: 0 };
}

/**
 * Ends the current innings. Returns true if the whole match is now over
 * (this was innings 2), or false if it just rolled over into innings 2.
 */
export function undoLastBall(state: CricketMatchState): boolean {
  const previous = state.history.pop();
  if (!previous) return false;
  const history = state.history;
  restoreSnapshot(state, previous);
  state.history = history;
  return true;
}

export function endOver(state: CricketMatchState): ActionResult {
  return completeOver(state);
}

export function endInnings(state: CricketMatchState): boolean {
  return finishInnings(state);
}

export function finishInnings(state: CricketMatchState): boolean {
  if (state.innings === 1) {
    state.innings1 = {
      battingStats: JSON.parse(JSON.stringify(state.battingStats)),
      bowlingStats: JSON.parse(JSON.stringify(state.bowlingStats)),
      battingTeamKey: state.battingTeamKey as TeamKey,
      bowlingTeamKey: state.bowlingTeamKey as TeamKey,
    };
    state.firstInningsScore = state.score;
    state.firstInningsTeamKey = state.battingTeamKey;

    const newBatting = state.bowlingTeamKey as TeamKey;
    const newBowling = state.battingTeamKey as TeamKey;
    state.battingTeamKey = newBatting;
    state.bowlingTeamKey = newBowling;
    state.innings = 2;
    state.target = (state.firstInningsScore as number) + 1;
    state.score = 0; state.wickets = 0; state.ballsThisOver = 0; state.oversCompleted = 0;
    state.striker = null; state.nonStriker = null; state.bowler = null;
    state.battingStats = {}; state.bowlingStats = {}; state.ballFeed = []; state.currentOverFeed = []; state.prevBowler = null;
    return false;
  }
  return true; // match complete
}

// ---------------------------------------------------------------------------
// Result / awards
// ---------------------------------------------------------------------------

export function calculateWinner(state: CricketMatchState): { winnerKey: TeamKey | null; resultText: string } {
  const firstKey = state.firstInningsTeamKey as TeamKey;
  const secondKey: TeamKey = firstKey === 'teamA' ? 'teamB' : 'teamA';
  const firstScore = state.firstInningsScore as number;
  const secondScore = state.score;

  if (secondScore >= (state.target ?? Infinity)) {
    const wicketsLeft = teamPlayers(state, secondKey).length - 1 - state.wickets;
    return {
      winnerKey: secondKey,
      resultText: `${state[secondKey].name} win by ${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`,
    };
  }
  if (secondScore === firstScore) {
    return { winnerKey: null, resultText: 'Match tied' };
  }
  return {
    winnerKey: firstKey,
    resultText: `${state[firstKey].name} win by ${firstScore - secondScore} run${firstScore - secondScore === 1 ? '' : 's'}`,
  };
}

export interface MatchAwards {
  motm: { name: string; runs: number; wickets: number } | null;
  topRuns: { name: string; runs: number; balls: number } | null;
  topWickets: { name: string; wickets: number; runs: number } | null;
}

/** Player of the Match uses impact = runs + wickets*20, combined across both innings. */
export function calculateMatchAwards(state: CricketMatchState): MatchAwards {
  const battingMerged: Record<string, BattingStat> = { ...(state.innings1?.battingStats ?? {}), ...state.battingStats };
  const bowlingMerged: Record<string, BowlingStat> = { ...(state.innings1?.bowlingStats ?? {}), ...state.bowlingStats };

  let topRunsName: string | null = null, topRuns = -1;
  for (const [name, s] of Object.entries(battingMerged)) {
    if (s.runs > topRuns) { topRuns = s.runs; topRunsName = name; }
  }

  let topWicketsName: string | null = null, topWickets = -1, topWicketsRuns = Infinity;
  for (const [name, s] of Object.entries(bowlingMerged)) {
    if (s.wickets > topWickets || (s.wickets === topWickets && s.runs < topWicketsRuns)) {
      topWickets = s.wickets; topWicketsName = name; topWicketsRuns = s.runs;
    }
  }

  const impact: Record<string, { runs: number; wickets: number }> = {};
  for (const [name, s] of Object.entries(battingMerged)) {
    impact[name] = impact[name] || { runs: 0, wickets: 0 };
    impact[name].runs += s.runs;
  }
  for (const [name, s] of Object.entries(bowlingMerged)) {
    impact[name] = impact[name] || { runs: 0, wickets: 0 };
    impact[name].wickets += s.wickets;
  }
  let motmName: string | null = null, motmScore = -1, motmStats: { runs: number; wickets: number } | null = null;
  for (const [name, s] of Object.entries(impact)) {
    const score = s.runs + s.wickets * 20;
    if (score > motmScore) { motmScore = score; motmName = name; motmStats = s; }
  }

  return {
    motm: motmName && motmStats ? { name: motmName, runs: motmStats.runs, wickets: motmStats.wickets } : null,
    topRuns: topRunsName ? { name: topRunsName, runs: topRuns, balls: battingMerged[topRunsName].balls } : null,
    topWickets: topWicketsName && topWickets > 0 ? { name: topWicketsName, wickets: topWickets, runs: topWicketsRuns } : null,
  };
}