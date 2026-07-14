import React from 'react';
import './StepOneSport.css';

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

interface StepOneSportProps {
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
  onContinue: () => void;
}

const StepOneSport: React.FC<StepOneSportProps> = ({ tournament, setTournament, onContinue }) => {
  const handleSportSelect = (sport: string) => {
    setTournament({ ...tournament, sport });
  };

  return (
    <div className="step-one-sport">
      <h1 className="step-one-title">Create Tournament</h1>
      <p className="step-one-subtitle">Choose a sport to begin.</p>

      <button 
        type="button" 
        className="step-one-sport-card"
        onClick={() => handleSportSelect('Cricket')}
      >
        <span className="step-one-sport-icon">🏏</span>
        <span className="step-one-sport-label">Cricket</span>
      </button>

      <button type="button" className="step-one-continue-button" onClick={onContinue}>
        Continue
      </button>
    </div>
  );
};

export default StepOneSport;
