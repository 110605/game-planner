import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import './BracketPage.css';

interface Team {
  id: number;
  name: string;
}

interface Tournament {
  sport: string;
  tournamentName: string;
  organizerName: string;
  venue: string;
  startDate: string;
  teams: Team[];
  format: string;
  overs: number;
  matchResults?: MatchResult[];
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

interface BracketMatch {
  id: string;
  round: string;
  matchLabel: string;
  teamA: string;
  teamB: string;
  result?: MatchResult;
}

interface BracketRound {
  title: string;
  matches: BracketMatch[];
}

interface BracketMatchCardProps {
  match: BracketMatch;
  onOpenMatch: (match: BracketMatch) => void;
}

interface BracketRoundColumnProps {
  round: BracketRound;
  roundIndex: number;
  onOpenMatch: (match: BracketMatch) => void;
}

const BracketMatchCard: React.FC<BracketMatchCardProps> = ({ match, onOpenMatch }) => {
  const isFinished = Boolean(match.result);
  return (
    <motion.div
      className="bracket-match-node"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <button type="button" className="bracket-match-card" onClick={() => onOpenMatch(match)}>
        <p className="bracket-match-label">{match.matchLabel}</p>
        <div className="bracket-team-row">
          <span className="bracket-team-name">{match.teamA}</span>
        </div>
        <div className="bracket-vs">VS</div>
        <div className="bracket-team-row">
          <span className="bracket-team-name">{match.teamB}</span>
        </div>
        {isFinished && match.result && (
          <p className="bracket-match-finished-badge">🏆 {match.result.winner} won</p>
        )}
      </button>
    </motion.div>
  );
};

const BracketRoundColumn: React.FC<BracketRoundColumnProps> = ({ round, roundIndex, onOpenMatch }) => {
  return (
    <motion.div
      className="bracket-round-column"
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.25, delay: roundIndex * 0.05 }}
    >
      <h2 className="bracket-round-title">{round.title}</h2>
      <div className="bracket-match-stack">
        {round.matches.map((match) => (
          <BracketMatchCard key={match.id} match={match} onOpenMatch={onOpenMatch} />
        ))}
      </div>
    </motion.div>
  );
};

const getRoundDefinitions = (teamCount: number) => {
  switch (teamCount) {
    case 4:
      return [
        { title: 'Semi Final', label: (matchNumber: number) => `Semi Final ${matchNumber}` },
        { title: 'Final', label: () => 'Final' },
      ];
    case 8:
      return [
        { title: 'Quarter Final', label: (matchNumber: number) => `Quarter Final ${matchNumber}` },
        { title: 'Semi Final', label: (matchNumber: number) => `Semi Final ${matchNumber}` },
        { title: 'Final', label: () => 'Final' },
      ];
    case 16:
      return [
        { title: 'Round of 16', label: (matchNumber: number) => `Round of 16 - Match ${matchNumber}` },
        { title: 'Quarter Final', label: (matchNumber: number) => `Quarter Final ${matchNumber}` },
        { title: 'Semi Final', label: (matchNumber: number) => `Semi Final ${matchNumber}` },
        { title: 'Final', label: () => 'Final' },
      ];
    case 32:
      return [
        { title: 'Round of 32', label: (matchNumber: number) => `Round of 32 - Match ${matchNumber}` },
        { title: 'Round of 16', label: (matchNumber: number) => `Round of 16 - Match ${matchNumber}` },
        { title: 'Quarter Final', label: (matchNumber: number) => `Quarter Final ${matchNumber}` },
        { title: 'Semi Final', label: (matchNumber: number) => `Semi Final ${matchNumber}` },
        { title: 'Final', label: () => 'Final' },
      ];
    default:
      return [];
  }
};

const buildBracketRounds = (teams: Team[], matchResults: MatchResult[] = []): BracketRound[] => {
  const supportedCounts = [4, 8, 16, 32];
  if (!teams.length || !supportedCounts.includes(teams.length)) {
    return [];
  }

  const rounds: BracketRound[] = [];
  const roundDefinitions = getRoundDefinitions(teams.length);
  const resultMap = new Map(matchResults.map((result) => [result.matchId, result]));
  let currentParticipants = teams.map((team) => team.name);
  let roundIndex = 0;

  while (currentParticipants.length > 1 && roundDefinitions[roundIndex]) {
    const definitions = roundDefinitions[roundIndex];
    const matchCount = currentParticipants.length / 2;
    const matches: BracketMatch[] = [];

    for (let matchIndex = 0; matchIndex < matchCount; matchIndex += 1) {
      const matchId = `${roundIndex + 1}-${matchIndex + 1}`;
      const previousMatchAIndex = matchIndex * 2;
      const previousMatchBIndex = matchIndex * 2 + 1;
      const participantA = currentParticipants[previousMatchAIndex] ?? `Winner Match ${previousMatchAIndex + 1}`;
      const participantB = currentParticipants[previousMatchBIndex] ?? `Winner Match ${previousMatchBIndex + 1}`;

      matches.push({
        id: matchId,
        round: definitions.title,
        matchLabel: definitions.label(matchIndex + 1),
        teamA: participantA,
        teamB: participantB,
        result: resultMap.get(matchId),
      });
    }

    rounds.push({
      title: definitions.title,
      matches,
    });

    currentParticipants = matches.map((_, index) => {
      const result = resultMap.get(`${roundIndex + 1}-${index + 1}`);
      return result?.winner ?? `Winner Match ${index + 1}`;
    });
    roundIndex += 1;
  }

  return rounds;
};

const BracketPage: React.FC = () => {
  const navigate = useNavigate();
  const [tournament, setTournament] = useState<Tournament | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('createdTournament');

    if (stored) {
      try {
        const parsedTournament = JSON.parse(stored) as Tournament;
        setTournament(parsedTournament);
      } catch (error) {
        console.error('Failed to parse tournament data:', error);
        setTournament(null);
      }
    }
  }, []);

  const rounds = useMemo(() => buildBracketRounds(tournament?.teams ?? [], tournament?.matchResults ?? []), [tournament]);

  const handleOpenMatch = (match: BracketMatch) => {
    navigate(`/match/${match.id}`, {
      state: {
        matchId: match.id,
        round: match.round,
        matchLabel: match.matchLabel,
        teamA: match.teamA,
        teamB: match.teamB,
        overs: tournament?.overs ?? 20,
        result: match.result ?? null,
      },
    });
  };

  if (!tournament) {
    return (
      <div className="bracket-page">
        <div className="bracket-card empty-state">
          <h1>No Tournament Found</h1>
          <p>Create and save a tournament to view its bracket.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bracket-page">
      <div className="bracket-card">
        <div className="bracket-header">
          <div>
            <p className="bracket-eyebrow">Tournament Bracket</p>
            <h1>{tournament.tournamentName || 'Untitled Tournament'}</h1>
          </div>
        </div>

        <div className="bracket-rounds">
          {rounds.length > 0 ? (
            <div className="bracket-tree">
              {rounds.map((round, roundIndex) => (
                <BracketRoundColumn
                  key={`${round.title}-${roundIndex}`}
                  round={round}
                  roundIndex={roundIndex}
                  onOpenMatch={handleOpenMatch}
                />
              ))}
            </div>
          ) : (
            <div className="bracket-match-card empty-match-card">
              <p className="bracket-match-label">First Round</p>
              <p className="bracket-empty-message">
                Supported team counts are 4, 8, 16, or 32.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BracketPage;
