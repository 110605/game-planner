import React from 'react';
import './StepThreeTeams.css';

interface Tournament {
  sport: string;
  tournamentName: string;
  organizerName: string;
  venue: string;
  startDate: string;
  teams: unknown[];
  format: string;
  overs: number;
}

interface StepThreeTeamsProps {
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
  onBack: () => void;
  onContinue: () => void;
}

const teamOptions = [4, 8, 16, 32];

const StepThreeTeams: React.FC<StepThreeTeamsProps> = ({ tournament, setTournament, onBack, onContinue }) => {
  const selectedTeams = Array.isArray(tournament.teams) && tournament.teams.length > 0 
    ? tournament.teams[0] 
    : null;

  const handleTeamSelect = (count: number) => {
    setTournament({ ...tournament, teams: [count] });
  };

  return (
    <div className="step-three-teams">
      <h1 className="step-three-title">Tournament Setup</h1>
      <p className="step-three-subtitle">Select number of teams</p>

      <div className="step-three-cards-container">
        {teamOptions.map((count) => (
          <button
            key={count}
            type="button"
            className={`step-three-team-card ${selectedTeams === count ? 'selected' : ''}`}
            onClick={() => handleTeamSelect(count)}
          >
            <span className="step-three-team-label">{count}</span>
            <span className="step-three-team-text">Teams</span>
          </button>
        ))}
      </div>

      <div className="step-three-actions">
        <button type="button" className="step-three-back-button" onClick={onBack}>
          Back
        </button>
        <button type="button" className="step-three-continue-button" onClick={onContinue}>
          Continue
        </button>
      </div>
    </div>
  );
};

export default StepThreeTeams;
