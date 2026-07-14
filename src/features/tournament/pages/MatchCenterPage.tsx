import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './MatchCenterPage.css';

interface MatchResult {
  winner: string;
  loser: string;
  margin: string;
  finalScore: string;
  overs: string;
  matchId: string;
  tournamentRound: string;
}

interface MatchLocationState {
  matchId?: string;
  round?: string;
  matchLabel?: string;
  teamA?: string;
  teamB?: string;
  overs?: number;
  result?: MatchResult | null;
}

function createPrefilledPlayers(teamName: string): string[] {
  return Array.from({ length: 11 }, (_, index) => `${teamName} Player ${index + 1}`);
}

function findStoredResult(matchId: string): MatchResult | null {
  try {
    const stored = JSON.parse(localStorage.getItem('matchResults') ?? '[]') as MatchResult[];
    return stored.find((entry) => entry.matchId === matchId) ?? null;
  } catch {
    return null;
  }
}

const MatchCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as MatchLocationState | null) ?? {};
  const matchId = state.matchId ?? '';
  const round = state.round ?? '';
  const matchLabel = state.matchLabel ?? '';
  const teamA = state.teamA ?? '';
  const teamB = state.teamB ?? '';
  const overs = state.overs ?? 20;

  // a match that's already been played shouldn't be re-enterable via setup - check
  // the state we were handed first, then fall back to localStorage (covers refresh / direct links)
  const existingResult = state.result ?? (matchId ? findStoredResult(matchId) : null);

  const [venue, setVenue] = useState('Main Stadium');
  const [matchDate, setMatchDate] = useState('');
  const [matchTime, setMatchTime] = useState('');
  const [umpire, setUmpire] = useState('');
  const [scorer, setScorer] = useState('');
  const [teamAPlayers, setTeamAPlayers] = useState<string[]>(() => createPrefilledPlayers(teamA || 'Team A'));
  const [teamBPlayers, setTeamBPlayers] = useState<string[]>(() => createPrefilledPlayers(teamB || 'Team B'));
  const [teamACaptain, setTeamACaptain] = useState(teamAPlayers[0]);
  const [teamAViceCaptain, setTeamAViceCaptain] = useState(teamAPlayers[1]);
  const [teamAWicketKeeper, setTeamAWicketKeeper] = useState(teamAPlayers[2]);
  const [teamBCaptain, setTeamBCaptain] = useState(teamBPlayers[0]);
  const [teamBViceCaptain, setTeamBViceCaptain] = useState(teamBPlayers[1]);
  const [teamBWicketKeeper, setTeamBWicketKeeper] = useState(teamBPlayers[2]);

  const teamAName = teamA || 'Team A';
  const teamBName = teamB || 'Team B';

  const teamAPlayersValid = useMemo(() => teamAPlayers.every((player) => player.trim().length > 0), [teamAPlayers]);
  const teamBPlayersValid = useMemo(() => teamBPlayers.every((player) => player.trim().length > 0), [teamBPlayers]);
  const teamASelectionValid = teamAPlayersValid && teamACaptain.trim().length > 0 && teamAWicketKeeper.trim().length > 0;
  const teamBSelectionValid = teamBPlayersValid && teamBCaptain.trim().length > 0 && teamBWicketKeeper.trim().length > 0;

  const handleTeamAPlayerChange = (index: number, value: string) => {
    setTeamAPlayers((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  };

  const handleTeamBPlayerChange = (index: number, value: string) => {
    setTeamBPlayers((current) => {
      const next = [...current];
      next[index] = value;
      return next;
    });
  };

  const handleStartMatch = () => {
    if (matchId && teamASelectionValid && teamBSelectionValid) {
      navigate(`/live-score/${matchId}`, {
        state: {
          tournamentName: round || 'Tournament',
          matchName: matchLabel || 'Match',
          teamA: teamAName,
          teamB: teamBName,
          teamAPlayers: teamAPlayers.map((player) => player.trim()),
          teamBPlayers: teamBPlayers.map((player) => player.trim()),
          teamACaptain: teamACaptain.trim(),
          teamAViceCaptain: teamAViceCaptain.trim(),
          teamAWicketKeeper: teamAWicketKeeper.trim(),
          teamBCaptain: teamBCaptain.trim(),
          teamBViceCaptain: teamBViceCaptain.trim(),
          teamBWicketKeeper: teamBWicketKeeper.trim(),
          venue,
          matchDate,
          matchTime,
          umpire,
          scorer,
          overs,
        },
      });
    }
  };

  const handleReturnToBracket = () => {
    navigate('/bracket');
  };

  if (!matchId || !matchLabel) {
    return (
      <div className="match-center-page">
        <div className="match-center-card empty-state">
          <p className="match-center-eyebrow">Match Center</p>
          <h1>No Match Selected</h1>
          <p className="match-center-empty-message">Select a match from the bracket to continue.</p>
          <button type="button" className="match-center-start-button" onClick={handleReturnToBracket}>
            Return to Bracket
          </button>
        </div>
      </div>
    );
  }

  if (existingResult) {
    return (
      <div className="match-center-page">
        <div className="match-center-card empty-state">
          <p className="match-center-eyebrow">Match Center</p>
          <h1>Match Already Finished</h1>
          <p className="match-center-match-label">{matchLabel}</p>
          <p className="match-center-empty-message">
            🏆 {existingResult.winner} won by {existingResult.margin}
            <br />
            Final score: {existingResult.finalScore} ({existingResult.overs} overs)
          </p>
          <button type="button" className="match-center-start-button" onClick={handleReturnToBracket}>
            Return to Bracket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="match-center-page">
      <div className="match-center-card">
        <div className="match-center-header">
          <p className="match-center-eyebrow">Match Center</p>
          <h1>{round || 'Match'}</h1>
          <p className="match-center-match-label">{matchLabel}</p>
        </div>

        <div className="match-center-teams">
          <div className="match-center-team-card">
            <span className="match-center-team-name">{teamA || 'Team A'}</span>
          </div>
          <div className="match-center-vs">VS</div>
          <div className="match-center-team-card">
            <span className="match-center-team-name">{teamB || 'Team B'}</span>
          </div>
        </div>

        <div className="match-center-section-card">
          <h2>Match Information</h2>
          <div className="match-center-form-grid">
            <label className="match-center-field">
              <span>Venue</span>
              <input value={venue} onChange={(event) => setVenue(event.target.value)} />
            </label>
            <label className="match-center-field">
              <span>Match Date</span>
              <input type="date" value={matchDate} onChange={(event) => setMatchDate(event.target.value)} />
            </label>
            <label className="match-center-field">
              <span>Match Time</span>
              <input type="time" value={matchTime} onChange={(event) => setMatchTime(event.target.value)} />
            </label>
            <label className="match-center-field">
              <span>Umpire</span>
              <input value={umpire} onChange={(event) => setUmpire(event.target.value)} placeholder="Enter umpire name" />
            </label>
            <label className="match-center-field">
              <span>Scorer</span>
              <input value={scorer} onChange={(event) => setScorer(event.target.value)} placeholder="Enter scorer name" />
            </label>
          </div>
        </div>

        <div className="match-center-section-card">
          <h2>{teamAName} Playing XI</h2>
          <div className="match-center-form-grid">
            <label className="match-center-field">
              <span>Captain</span>
              <input value={teamACaptain} onChange={(event) => setTeamACaptain(event.target.value)} placeholder="Captain" />
            </label>
            <label className="match-center-field">
              <span>Vice Captain</span>
              <input value={teamAViceCaptain} onChange={(event) => setTeamAViceCaptain(event.target.value)} placeholder="Vice Captain" />
            </label>
            <label className="match-center-field">
              <span>Wicket Keeper</span>
              <input value={teamAWicketKeeper} onChange={(event) => setTeamAWicketKeeper(event.target.value)} placeholder="Wicket Keeper" />
            </label>
          </div>
          <div className="match-center-player-grid">
            {teamAPlayers.map((player, index) => (
              <label key={`${teamAName}-${index}`} className="match-center-field">
                <span>{`Player ${index + 1}`}</span>
                <input value={player} onChange={(event) => handleTeamAPlayerChange(index, event.target.value)} />
              </label>
            ))}
          </div>
        </div>

        <div className="match-center-section-card">
          <h2>{teamBName} Playing XI</h2>
          <div className="match-center-form-grid">
            <label className="match-center-field">
              <span>Captain</span>
              <input value={teamBCaptain} onChange={(event) => setTeamBCaptain(event.target.value)} placeholder="Captain" />
            </label>
            <label className="match-center-field">
              <span>Vice Captain</span>
              <input value={teamBViceCaptain} onChange={(event) => setTeamBViceCaptain(event.target.value)} placeholder="Vice Captain" />
            </label>
            <label className="match-center-field">
              <span>Wicket Keeper</span>
              <input value={teamBWicketKeeper} onChange={(event) => setTeamBWicketKeeper(event.target.value)} placeholder="Wicket Keeper" />
            </label>
          </div>
          <div className="match-center-player-grid">
            {teamBPlayers.map((player, index) => (
              <label key={`${teamBName}-${index}`} className="match-center-field">
                <span>{`Player ${index + 1}`}</span>
                <input value={player} onChange={(event) => handleTeamBPlayerChange(index, event.target.value)} />
              </label>
            ))}
          </div>
        </div>

        <button type="button" className="match-center-start-button" onClick={handleStartMatch}>
          Start Match
        </button>
      </div>
    </div>
  );
};

export default MatchCenterPage;
