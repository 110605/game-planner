import React, { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import './LiveScorePage.css';
import {
  addBowlerWicket,
  addBye,
  addLegBye,
  addNoBall,
  addRunOut,
  addRuns,
  addWide,
  calculateWinner,
  createMatchState,
  endInnings,
  getAvailableBatsmen,
  getAvailableBowlers,
  selectNewBatsman,
  selectNewBowler,
  setupInnings,
  undoLastBall,
  type ActionResult,
  type CricketMatchState,
} from '../../cricket/engine/cricketEngine';

function createPrefilledPlayers(teamName: string): string[] {
  return Array.from({ length: 11 }, (_, index) => `${teamName} Player ${index + 1}`);
}

interface MatchLocationState {
  tournamentName?: string;
  matchName?: string;
  round?: string;
  teamA?: string;
  teamB?: string;
  teamAPlayers?: string[];
  teamBPlayers?: string[];
  teamACaptain?: string;
  teamAViceCaptain?: string;
  teamAWicketKeeper?: string;
  teamBCaptain?: string;
  teamBViceCaptain?: string;
  teamBWicketKeeper?: string;
  overs?: number;
}

interface MatchResult {
  winner: string;
  loser: string;
  margin: string;
  finalScore: string;
  overs: string;
  matchId: string;
  tournamentRound: string;
}

function cloneMatchState(state: CricketMatchState): CricketMatchState {
  return JSON.parse(JSON.stringify(state)) as CricketMatchState;
}

function formatOvers(overs: number): string {
  const whole = Math.floor(overs);
  const remainder = overs - whole;
  if (remainder === 0) {
    return `${whole}.0`;
  }
  return `${whole}.${Math.round(remainder * 10)}`;
}

function formatRate(value: number): string {
  return value.toFixed(2);
}

const LiveScorePage: React.FC = () => {
  const { matchId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state as MatchLocationState | null) ?? {};

  const tournamentName = locationState.tournamentName ?? 'Tournament';
  const matchName = locationState.matchName ?? `Match ${matchId ?? ''}`;
  const tournamentRound = locationState.round ?? 'Match';
  const teamAName = locationState.teamA ?? 'Team A';
  const teamBName = locationState.teamB ?? 'Team B';
  const teamAPlayers = locationState.teamAPlayers ?? createPrefilledPlayers(teamAName);
  const teamBPlayers = locationState.teamBPlayers ?? createPrefilledPlayers(teamBName);
  const overs = locationState.overs ?? 20;

  const [matchState, setMatchState] = useState<CricketMatchState>(() => {
    const teamA = {
      name: teamAName,
      players: teamAPlayers,
    };
    const teamB = {
      name: teamBName,
      players: teamBPlayers,
    };

    const initialState = createMatchState(teamA, teamB, overs);
    setupInnings(initialState, 'teamA', 'teamA', teamAPlayers[0] ?? `${teamAName} Player 1`, teamAPlayers[1] ?? `${teamAName} Player 2`, teamBPlayers[0] ?? `${teamBName} Player 1`);
    return initialState;
  });

  const [isWicketModalOpen, setIsWicketModalOpen] = useState(false);
  const [wicketDismissalType, setWicketDismissalType] = useState('Bowled');
  const [selectedNextBatsman, setSelectedNextBatsman] = useState('');
  const [runOutWho, setRunOutWho] = useState<'striker' | 'nonStriker'>('striker');
  const [runOutRuns, setRunOutRuns] = useState(0);
  const [isOverModalOpen, setIsOverModalOpen] = useState(false);
  const [selectedNextBowler, setSelectedNextBowler] = useState('');
  const [matchFinished, setMatchFinished] = useState(false);
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);

  const initializeSecondInnings = (state: CricketMatchState) => {
    const battingTeamKey = state.battingTeamKey as 'teamA' | 'teamB' | null;
    if (!battingTeamKey) {
      return;
    }

    const battingPlayers = battingTeamKey === 'teamA' ? teamAPlayers : teamBPlayers;
    const bowlingPlayers = battingTeamKey === 'teamA' ? teamBPlayers : teamAPlayers;
    const striker = battingPlayers[0] ?? `${battingTeamKey === 'teamA' ? teamAName : teamBName} Player 1`;
    const nonStriker = battingPlayers[1] ?? `${battingTeamKey === 'teamA' ? teamAName : teamBName} Player 2`;
    const bowler = bowlingPlayers[0] ?? `${battingTeamKey === 'teamA' ? teamBName : teamAName} Player 1`;

    state.striker = striker;
    state.nonStriker = nonStriker;
    state.bowler = bowler;
    state.battingStats = {
      [striker]: { runs: 0, balls: 0, fours: 0, sixes: 0 },
      [nonStriker]: { runs: 0, balls: 0, fours: 0, sixes: 0 },
    };
    state.bowlingStats = {
      [bowler]: { runs: 0, balls: 0, wickets: 0 },
    };
    state.prevBowler = null;
    state.ballFeed = [];
    state.currentOverFeed = [];
    state.ballsThisOver = 0;
    state.score = 0;
    state.wickets = 0;
    state.oversCompleted = 0;
  };

  const persistMatchResult = (result: MatchResult) => {
    try {
      const existingResults = JSON.parse(localStorage.getItem('matchResults') ?? '[]') as MatchResult[];
      const nextResults = existingResults.filter((entry) => entry.matchId !== result.matchId);
      nextResults.push(result);
      localStorage.setItem('matchResults', JSON.stringify(nextResults));

      const storedTournament = localStorage.getItem('createdTournament');
      if (storedTournament) {
        const tournamentData = JSON.parse(storedTournament);
        tournamentData.matchResults = nextResults;
        localStorage.setItem('createdTournament', JSON.stringify(tournamentData));
      }
    } catch (error) {
      console.error('Failed to persist match result:', error);
    }
  };

  const finalizeMatchIfNeeded = (state: CricketMatchState) => {
    if (matchFinished || state.innings !== 2 || state.firstInningsScore === null) {
      return;
    }

    const target = state.target ?? 0;
    const oversComplete = state.oversCompleted >= state.overs;
    const battingSquadSize = state.battingTeamKey === 'teamA' ? teamAPlayers.length : teamBPlayers.length;
    const allOut = state.wickets >= battingSquadSize - 1;
    const reachedTarget = state.score >= target && target > 0;

    if (!reachedTarget && !oversComplete && !allOut) {
      return;
    }

    const result = calculateWinner(state);
    const winnerKey = result.winnerKey;
    const winnerName = winnerKey ? state[winnerKey].name : 'TBD';
    const loserKey = winnerKey === 'teamA' ? 'teamB' : 'teamA';
    const loserName = state[loserKey].name;
    const runsBehind = Math.max((state.target ?? 0) - state.score, 0);
    const wicketsRemaining = Math.max(10 - state.wickets, 0);
    const marginText = winnerKey === 'teamB'
      ? `${runsBehind} run${runsBehind === 1 ? '' : 's'}`
      : `${wicketsRemaining} wicket${wicketsRemaining === 1 ? '' : 's'}`;

    const finalScore = `${state.score}/${state.wickets}`;
    const nextResult: MatchResult = {
      winner: winnerName,
      loser: loserName,
      margin: marginText,
      finalScore,
      overs: `${Math.floor(state.oversCompleted + state.ballsThisOver / 6)}.${(state.ballsThisOver % 6).toString()}`,
      matchId: matchId ?? 'unknown',
      tournamentRound,
    };

    setMatchFinished(true);
    setMatchResult(nextResult);
    persistMatchResult(nextResult);
  };

  const applyAction = (action: (state: CricketMatchState) => ActionResult) => {
    setMatchState((prevState) => {
      const nextState = cloneMatchState(prevState);
      const result = action(nextState);
      finalizeMatchIfNeeded(nextState);
      if (result.requiresNewBowler) {
        setSelectedNextBowler('');
        setIsOverModalOpen(true);
      }
      return nextState;
    });
  };

  const oversBowled = matchState.oversCompleted + matchState.ballsThisOver / 6;
  const currentRunRate = oversBowled > 0 ? matchState.score / oversBowled : 0;
  const remainingOvers = Math.max(matchState.overs - oversBowled, 0);
  const runsNeeded = Math.max((matchState.target ?? 0) - matchState.score, 0);
  const ballsRemaining = Math.max(Math.round((matchState.overs * 6) - (oversBowled * 6)), 0);
  const requiredRunRate = matchState.innings === 2 && (matchState.target ?? 0) > 0 && remainingOvers > 0
    ? runsNeeded / remainingOvers
    : 0;

  const strikerStats = matchState.striker ? matchState.battingStats[matchState.striker] : null;
  const nonStrikerStats = matchState.nonStriker ? matchState.battingStats[matchState.nonStriker] : null;
  const bowlerStats = matchState.bowler ? matchState.bowlingStats[matchState.bowler] : null;

  const extras = useMemo(() => {
    const wide = matchState.ballFeed.filter((delivery) => delivery === 'Wd').length;
    const noBall = matchState.ballFeed.filter((delivery) => delivery.startsWith('Nb')).length;
    const bye = matchState.ballFeed.filter((delivery) => delivery === 'b' || delivery.startsWith('b')).length;
    const legBye = matchState.ballFeed.filter((delivery) => delivery === 'lb' || delivery.startsWith('lb')).length;
    return {
      wide,
      noBall,
      bye,
      legBye,
      total: wide + noBall + bye + legBye,
    };
  }, [matchState.ballFeed]);

  const availableNextBatsmen = useMemo(() => getAvailableBatsmen(matchState), [matchState]);
  const availableBowlers = useMemo(() => getAvailableBowlers(matchState), [matchState]);

  // auto-return to the bracket a few seconds after the match finishes, so the final
  // scorecard is still visible for a moment instead of an instant jarring redirect
  useEffect(() => {
    if (!matchFinished) return;
    const timer = setTimeout(() => navigate('/bracket'), 4000);
    return () => clearTimeout(timer);
  }, [matchFinished, navigate]);

  const handleUndo = () => {
    setMatchState((prevState) => {
      const nextState = cloneMatchState(prevState);
      undoLastBall(nextState);
      finalizeMatchIfNeeded(nextState);
      return nextState;
    });
  };

  const handleOpenWicketModal = () => {
    setIsWicketModalOpen(true);
    setWicketDismissalType('Bowled');
    setSelectedNextBatsman('');
    setRunOutWho('striker');
    setRunOutRuns(0);
  };

  const handleConfirmWicket = () => {
    setMatchState((prevState) => {
      const nextState = cloneMatchState(prevState);

      const result = wicketDismissalType === 'Run Out'
        ? addRunOut(
            nextState,
            runOutWho === 'striker' ? (nextState.striker as string) : (nextState.nonStriker as string),
            runOutRuns
          )
        : addBowlerWicket(nextState);

      if (result.requiresNewBatsman && selectedNextBatsman) {
        selectNewBatsman(nextState, selectedNextBatsman, result.vacantRole ?? 'striker');
      }
      finalizeMatchIfNeeded(nextState);
      if (result.requiresNewBowler) {
        setSelectedNextBowler('');
        setIsOverModalOpen(true);
      }
      return nextState;
    });
    setIsWicketModalOpen(false);
  };

  const handleConfirmOver = () => {
    if (!selectedNextBowler) {
      return;
    }

    setMatchState((prevState) => {
      const nextState = cloneMatchState(prevState);
      // prevBowler was already correctly recorded when the over completed -
      // only now do we assign the new bowler, so the "no back-to-back overs" rule stays intact
      selectNewBowler(nextState, selectedNextBowler);
      finalizeMatchIfNeeded(nextState);
      return nextState;
    });
    setIsOverModalOpen(false);
  };

  const handleEndInnings = () => {
    if (matchFinished) {
      return;
    }

    setMatchState((prevState) => {
      const nextState = cloneMatchState(prevState);
      const completed = endInnings(nextState);
      if (!completed && prevState.innings === 1) {
        initializeSecondInnings(nextState);
      }
      finalizeMatchIfNeeded(nextState);
      return nextState;
    });
  };

  return (
    <div className="live-score-page">
      <div className="live-score-shell">
        <header className="live-score-header">
          <div>
            <p className="live-score-eyebrow">Live Score Dashboard</p>
            <h1>{tournamentName}</h1>
            <p className="live-score-match-name">{matchName}</p>
          </div>
          <button type="button" className="live-score-back-button" onClick={() => navigate('/bracket')}>
            Back to Bracket
          </button>
        </header>

        <div className="live-score-teams" aria-label="Match teams">
          <div className="live-score-team-chip">{teamAName}</div>
          <span className="live-score-vs">VS</span>
          <div className="live-score-team-chip">{teamBName}</div>
        </div>

        <section className="live-score-card live-score-scoreboard-card">
          <div className="live-score-card-header">
            <div>
              <p className="live-score-card-eyebrow">Scoreboard</p>
              <h2>{matchState.score}/{matchState.wickets}</h2>
            </div>
            <div className="live-score-status-pill">{matchState.innings === 1 ? '1st Innings' : '2nd Innings'}</div>
          </div>
          <div className="live-score-status-row">
            <div className="live-score-status-pill">{matchState.innings === 1 ? '1st Innings' : '2nd Innings'}</div>
            <div className="live-score-status-pill">Target: {matchState.target ?? '-'}</div>
            <div className="live-score-status-pill">Runs Needed: {runsNeeded}</div>
            <div className="live-score-status-pill">Balls Remaining: {ballsRemaining}</div>
          </div>
          <div className="live-score-scoreboard-grid">
            <div className="live-score-stat-box">
              <span className="live-score-stat-label">Current Score</span>
              <strong>{matchState.score}/{matchState.wickets}</strong>
            </div>
            <div className="live-score-stat-box">
              <span className="live-score-stat-label">Overs</span>
              <strong>{formatOvers(oversBowled)}</strong>
            </div>
            <div className="live-score-stat-box">
              <span className="live-score-stat-label">Current Run Rate</span>
              <strong>{formatRate(currentRunRate)}</strong>
            </div>
            <div className="live-score-stat-box">
              <span className="live-score-stat-label">Required Run Rate</span>
              <strong>{formatRate(requiredRunRate)}</strong>
            </div>
            <div className="live-score-stat-box">
              <span className="live-score-stat-label">Target</span>
              <strong>{matchState.target ?? '-'}</strong>
            </div>
          </div>
        </section>

        {matchFinished && matchResult && (
          <section className="live-score-card">
            <div className="live-score-card-header">
              <div>
                <p className="live-score-card-eyebrow">Match Finished</p>
                <h3>{matchResult.winner}</h3>
              </div>
            </div>
            <div className="live-score-extra-grid">
              <div><span>Winner</span><strong>{matchResult.winner}</strong></div>
              <div><span>Winning Margin</span><strong>{matchResult.margin}</strong></div>
              <div><span>Final Score</span><strong>{matchResult.finalScore}</strong></div>
              <div><span>Target</span><strong>{matchState.target ?? '-'}</strong></div>
            </div>
            <p className="live-score-empty-state">Returning to the bracket…</p>
          </section>
        )}

        <div className="live-score-grid">
          <section className="live-score-card">
            <div className="live-score-card-header">
              <div>
                <p className="live-score-card-eyebrow">Batting</p>
                <h3>Current Batters</h3>
              </div>
            </div>

            <div className="live-score-player-card">
              <div className="live-score-player-top">
                <strong>{matchState.striker ?? 'Yet to bat'}</strong>
                <span className="live-score-player-role">Striker</span>
              </div>
              <div className="live-score-player-stats">
                <div><span>Runs</span><strong>{strikerStats?.runs ?? 0}</strong></div>
                <div><span>Balls</span><strong>{strikerStats?.balls ?? 0}</strong></div>
                <div><span>4s</span><strong>{strikerStats?.fours ?? 0}</strong></div>
                <div><span>6s</span><strong>{strikerStats?.sixes ?? 0}</strong></div>
                <div><span>SR</span><strong>{strikerStats && strikerStats.balls > 0 ? formatRate((strikerStats.runs / strikerStats.balls) * 100) : '0.00'}</strong></div>
              </div>
            </div>

            <div className="live-score-player-card">
              <div className="live-score-player-top">
                <strong>{matchState.nonStriker ?? 'Yet to bat'}</strong>
                <span className="live-score-player-role">Non-striker</span>
              </div>
              <div className="live-score-player-stats">
                <div><span>Runs</span><strong>{nonStrikerStats?.runs ?? 0}</strong></div>
                <div><span>Balls</span><strong>{nonStrikerStats?.balls ?? 0}</strong></div>
                <div><span>4s</span><strong>{nonStrikerStats?.fours ?? 0}</strong></div>
                <div><span>6s</span><strong>{nonStrikerStats?.sixes ?? 0}</strong></div>
                <div><span>SR</span><strong>{nonStrikerStats && nonStrikerStats.balls > 0 ? formatRate((nonStrikerStats.runs / nonStrikerStats.balls) * 100) : '0.00'}</strong></div>
              </div>
            </div>
          </section>

          <section className="live-score-card">
            <div className="live-score-card-header">
              <div>
                <p className="live-score-card-eyebrow">Bowling</p>
                <h3>Current Bowler</h3>
              </div>
            </div>
            <div className="live-score-player-card">
              <div className="live-score-player-top">
                <strong>{matchState.bowler ?? 'Yet to bowl'}</strong>
                <span className="live-score-player-role">Bowler</span>
              </div>
              <div className="live-score-player-stats">
                <div><span>Overs</span><strong>{bowlerStats ? formatOvers(bowlerStats.balls / 6) : '0.0'}</strong></div>
                <div><span>Runs</span><strong>{bowlerStats?.runs ?? 0}</strong></div>
                <div><span>Wickets</span><strong>{bowlerStats?.wickets ?? 0}</strong></div>
                <div><span>Economy</span><strong>{bowlerStats && bowlerStats.balls > 0 ? formatRate(bowlerStats.runs / (bowlerStats.balls / 6)) : '0.00'}</strong></div>
              </div>
            </div>
          </section>

          <section className="live-score-card">
            <div className="live-score-card-header">
              <div>
                <p className="live-score-card-eyebrow">Extras</p>
                <h3>Extras Breakdown</h3>
              </div>
            </div>
            <div className="live-score-extra-grid">
              <div><span>Wide</span><strong>{extras.wide}</strong></div>
              <div><span>No Ball</span><strong>{extras.noBall}</strong></div>
              <div><span>Bye</span><strong>{extras.bye}</strong></div>
              <div><span>Leg Bye</span><strong>{extras.legBye}</strong></div>
              <div className="live-score-extra-total"><span>Total Extras</span><strong>{extras.total}</strong></div>
            </div>
          </section>

          <section className="live-score-card">
            <div className="live-score-card-header">
              <div>
                <p className="live-score-card-eyebrow">This Over</p>
                <h3>Ball-by-ball</h3>
              </div>
            </div>
            <div className="live-score-ball-feed">
              {matchState.currentOverFeed.length > 0 ? matchState.currentOverFeed.map((delivery, index) => (
                <span key={`${delivery}-${index}`} className="live-score-ball-chip">{delivery}</span>
              )) : <p className="live-score-empty-state">No balls in this over yet.</p>}
            </div>
          </section>
        </div>

        <section className="live-score-card live-score-controls-card">
          <div className="live-score-card-header">
            <div>
              <p className="live-score-card-eyebrow">Ball Control</p>
              <h3>Scoring Actions</h3>
            </div>
          </div>
          <div className="live-score-controls-grid">
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addRuns(state, 0))} disabled={matchFinished}>0</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addRuns(state, 1))} disabled={matchFinished}>1</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addRuns(state, 2))} disabled={matchFinished}>2</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addRuns(state, 3))} disabled={matchFinished}>3</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addRuns(state, 4))} disabled={matchFinished}>4</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addRuns(state, 6))} disabled={matchFinished}>6</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addWide(state))} disabled={matchFinished}>Wide</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addNoBall(state, 0))} disabled={matchFinished}>No Ball</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addBye(state, 1))} disabled={matchFinished}>Bye</button>
            <button type="button" className="live-score-control-button" onClick={() => applyAction((state) => addLegBye(state, 1))} disabled={matchFinished}>Leg Bye</button>
            <button type="button" className="live-score-control-button" onClick={handleOpenWicketModal} disabled={matchFinished}>Wicket</button>
            <button type="button" className="live-score-control-button live-score-control-button-secondary" onClick={handleUndo} disabled={matchFinished}>Undo</button>
            <button type="button" className="live-score-control-button live-score-control-button-secondary" onClick={handleEndInnings} disabled={matchFinished}>End Innings</button>
          </div>
        </section>
      </div>

      {isWicketModalOpen && (
        <div className="live-score-modal-overlay" onClick={() => setIsWicketModalOpen(false)}>
          <div className="live-score-modal-card" onClick={(event) => event.stopPropagation()}>
            <p className="live-score-eyebrow">🏏 Wicket</p>
            <h3>Dismissal Details</h3>
            <label className="live-score-modal-field">
              <span>Dismissal Type</span>
              <select value={wicketDismissalType} onChange={(event) => setWicketDismissalType(event.target.value)}>
                <option value="Bowled">Bowled</option>
                <option value="Caught">Caught</option>
                <option value="LBW">LBW</option>
                <option value="Run Out">Run Out</option>
                <option value="Stumped">Stumped</option>
                <option value="Hit Wicket">Hit Wicket</option>
              </select>
            </label>

            {wicketDismissalType === 'Run Out' && (
              <>
                <label className="live-score-modal-field">
                  <span>Who's out?</span>
                  <select value={runOutWho} onChange={(event) => setRunOutWho(event.target.value as 'striker' | 'nonStriker')}>
                    <option value="striker">{matchState.striker ?? 'Striker'}</option>
                    <option value="nonStriker">{matchState.nonStriker ?? 'Non-striker'}</option>
                  </select>
                </label>
                <label className="live-score-modal-field">
                  <span>Runs completed before the run out</span>
                  <select value={runOutRuns} onChange={(event) => setRunOutRuns(Number(event.target.value))}>
                    <option value={0}>0</option>
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                  </select>
                </label>
              </>
            )}

            <label className="live-score-modal-field">
              <span>Select Next Batsman</span>
              <select value={selectedNextBatsman} onChange={(event) => setSelectedNextBatsman(event.target.value)}>
                <option value="">Select a batsman</option>
                {availableNextBatsmen.map((player) => (
                  <option key={player} value={player}>{player}</option>
                ))}
              </select>
              {availableNextBatsmen.length === 0 && (
                <span className="live-score-modal-hint">No batsmen left on the bench — this will end the innings.</span>
              )}
            </label>

            <div className="live-score-modal-actions">
              <button type="button" className="live-score-control-button live-score-control-button-secondary" onClick={() => setIsWicketModalOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="live-score-control-button"
                onClick={handleConfirmWicket}
                disabled={availableNextBatsmen.length > 0 && !selectedNextBatsman}
              >
                Confirm Wicket
              </button>
            </div>
          </div>
        </div>
      )}

      {isOverModalOpen && (
        <div className="live-score-modal-overlay" onClick={() => setIsOverModalOpen(false)}>
          <div className="live-score-modal-card" onClick={(event) => event.stopPropagation()}>
            <p className="live-score-eyebrow">Over Complete</p>
            <h3>Select Next Bowler</h3>
            <label className="live-score-modal-field">
              <span>Bowler</span>
              <select value={selectedNextBowler} onChange={(event) => setSelectedNextBowler(event.target.value)}>
                <option value="">Select a bowler</option>
                {availableBowlers.map((player) => (
                  <option key={player} value={player}>{player}</option>
                ))}
              </select>
            </label>

            <div className="live-score-modal-actions">
              <button type="button" className="live-score-control-button live-score-control-button-secondary" onClick={() => setIsOverModalOpen(false)}>
                Cancel
              </button>
              <button type="button" className="live-score-control-button" onClick={handleConfirmOver} disabled={!selectedNextBowler}>
                Start Next Over
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LiveScorePage;
