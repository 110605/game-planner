import React from 'react';
import './StepFiveFormat.css';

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

interface StepFiveFormatProps {
  tournament: Tournament;
  setTournament: (tournament: Tournament) => void;
  onBack: () => void;
  onContinue: () => void;
}

const formatOptions = ['Knockout', 'League', 'League + Knockout'];

const StepFiveFormat: React.FC<StepFiveFormatProps> = ({
  tournament,
  setTournament,
  onBack,
  onContinue,
}) => {
  const handleFormatSelect = (format: string) => {
    setTournament({ ...tournament, format });
  };

  return (
    <div className="step-five-format">
      <h1 className="step-five-title">Tournament Format</h1>
      <p className="step-five-subtitle">Choose the tournament format</p>

      <div className="step-five-cards-container">
        {formatOptions.map((format) => (
          <button
            key={format}
            type="button"
            className={`step-five-format-card ${tournament.format === format ? 'selected' : ''}`}
            onClick={() => handleFormatSelect(format)}
          >
            <span className="step-five-format-label">{format}</span>
          </button>
        ))}
      </div>

      <div className="step-five-actions">
        <button type="button" className="step-five-back-button" onClick={onBack}>
          Back
        </button>
        <button type="button" className="step-five-continue-button" onClick={onContinue}>
          Continue
        </button>
      </div>
    </div>
  );
};

export default StepFiveFormat;
