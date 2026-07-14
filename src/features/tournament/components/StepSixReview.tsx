import React from 'react';
import { useNavigate } from 'react-router-dom';
import './StepSixReview.css';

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

interface StepSixReviewProps {
  tournament: Tournament;
  onBack: () => void;
}

const StepSixReview: React.FC<StepSixReviewProps> = ({ tournament, onBack }) => {
  const navigate = useNavigate();

  const handleGenerateTournament = () => {
    localStorage.setItem('createdTournament', JSON.stringify(tournament));
    navigate('/tournament');
  };

  const teams = Array.isArray(tournament.teams)
    ? (tournament.teams as Team[])
    : [];

  return (
    <div className="step-six-review">
      <h1 className="step-six-title">Tournament Review</h1>
      <p className="step-six-subtitle">Verify your tournament details</p>

      <div className="step-six-details-container">
        <div className="step-six-detail-group">
          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Sport:</span>
            <span className="step-six-detail-value">{tournament.sport}</span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Tournament Name:</span>
            <span className="step-six-detail-value">{tournament.tournamentName}</span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Organizer:</span>
            <span className="step-six-detail-value">{tournament.organizerName}</span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Venue:</span>
            <span className="step-six-detail-value">{tournament.venue}</span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Date:</span>
            <span className="step-six-detail-value">
              {tournament.startDate
                ? new Date(tournament.startDate).toLocaleDateString()
                : 'Not specified'}
            </span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Number of Teams:</span>
            <span className="step-six-detail-value">{teams.length}</span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Format:</span>
            <span className="step-six-detail-value">{tournament.format}</span>
          </div>

          <div className="step-six-detail-row">
            <span className="step-six-detail-label">Overs per Innings:</span>
            <span className="step-six-detail-value">{tournament.overs}</span>
          </div>
        </div>

        <div className="step-six-teams-section">
          <h3 className="step-six-teams-title">Teams</h3>
          <div className="step-six-teams-list">
            {teams.map((team) => (
              <div key={team.id} className="step-six-team-item">
                <span className="step-six-team-number">{team.id}</span>
                <span className="step-six-team-name">{team.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="step-six-actions">
        <button type="button" className="step-six-back-button" onClick={onBack}>
          Back
        </button>
        <button
          type="button"
          className="step-six-generate-button"
          onClick={handleGenerateTournament}
        >
          Generate Tournament
        </button>
      </div>
    </div>
  );
};

export default StepSixReview;
