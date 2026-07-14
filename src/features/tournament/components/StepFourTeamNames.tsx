import React, { useState, useEffect } from 'react';
import './StepFourTeamNames.css';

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
  teams: unknown[];
  format: string;
  overs: number;
}

interface StepFourTeamNamesProps {
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
  onBack: () => void;
  onContinue: () => void;
}

const StepFourTeamNames: React.FC<StepFourTeamNamesProps> = ({
  tournament,
  setTournament,
  onBack,
  onContinue,
}) => {
  const [teams, setTeams] = useState<Team[]>([]);

  // Initialize teams based on the team count from Step 3
  useEffect(() => {
    const teamCount = Array.isArray(tournament.teams) && tournament.teams.length > 0
      ? typeof tournament.teams[0] === 'number'
        ? tournament.teams[0]
        : 0
      : 0;

    if (teamCount > 0 && teams.length === 0) {
      const initialTeams = Array.from({ length: teamCount }, (_, i) => ({
        id: i + 1,
        name: '',
      }));
      setTeams(initialTeams);
    }
  }, []);

  const handleTeamNameChange = (id: number, name: string) => {
    const updatedTeams = teams.map((team) =>
      team.id === id ? { ...team, name } : team
    );
    setTeams(updatedTeams);
  };

  const handleContinue = () => {
    setTournament({ ...tournament, teams: teams as unknown[] });
    onContinue();
  };

  return (
    <div className="step-four-team-names">
      <h1 className="step-four-title">Team Names</h1>
      <p className="step-four-subtitle">Enter the names of your teams</p>

      <div className="step-four-inputs-container">
        {teams.map((team) => (
          <label key={team.id} className="step-four-team-input-field">
            <span>Team {team.id}</span>
            <input
              type="text"
              placeholder={`Enter team ${team.id} name`}
              value={team.name}
              onChange={(e) => handleTeamNameChange(team.id, e.target.value)}
            />
          </label>
        ))}
      </div>

      <div className="step-four-actions">
        <button type="button" className="step-four-back-button" onClick={onBack}>
          Back
        </button>
        <button type="button" className="step-four-continue-button" onClick={handleContinue}>
          Continue
        </button>
      </div>
    </div>
  );
};

export default StepFourTeamNames;
