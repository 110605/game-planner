import React from 'react';
import './StepTwoDetails.css';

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

interface StepTwoDetailsProps {
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
  onBack: () => void;
  onContinue: () => void;
}

const StepTwoDetails: React.FC<StepTwoDetailsProps> = ({ tournament, setTournament, onBack, onContinue }) => {
  const handleInputChange = (field: keyof Omit<Tournament, 'sport' | 'teams' | 'format' | 'overs'>, value: string) => {
    setTournament({ ...tournament, [field]: value });
  };

  const handleOversChange = (value: string) => {
    const parsed = parseInt(value, 10);
    setTournament({ ...tournament, overs: Number.isNaN(parsed) ? tournament.overs : Math.max(1, parsed) });
  };

  return (
    <div className="step-two-details">
      <h1 className="step-two-title">Tournament Details</h1>

      <label className="step-two-field">
        <span>Tournament Name</span>
        <input 
          type="text" 
          placeholder="Enter tournament name"
          value={tournament.tournamentName}
          onChange={(e) => handleInputChange('tournamentName', e.target.value)}
        />
      </label>

      <label className="step-two-field">
        <span>Organizer Name</span>
        <input 
          type="text" 
          placeholder="Enter organizer name"
          value={tournament.organizerName}
          onChange={(e) => handleInputChange('organizerName', e.target.value)}
        />
      </label>

      <label className="step-two-field">
        <span>Venue</span>
        <input 
          type="text" 
          placeholder="Enter venue"
          value={tournament.venue}
          onChange={(e) => handleInputChange('venue', e.target.value)}
        />
      </label>

      <label className="step-two-field">
        <span>Start Date</span>
        <input 
          type="date"
          value={tournament.startDate}
          onChange={(e) => handleInputChange('startDate', e.target.value)}
        />
      </label>

      <label className="step-two-field">
        <span>Overs per Innings</span>
        <input
          type="number"
          min={1}
          placeholder="e.g. 20"
          value={tournament.overs}
          onChange={(e) => handleOversChange(e.target.value)}
        />
      </label>

      <div className="step-two-actions">
        <button type="button" className="step-two-back-button" onClick={onBack}>
          Back
        </button>
        <button type="button" className="step-two-continue-button" onClick={onContinue}>
          Continue
        </button>
      </div>
    </div>
  );
};

export default StepTwoDetails;
