import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './TournamentView.css';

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
}

const TournamentView: React.FC = () => {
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

  const handleGenerateFixtures = () => {
    navigate('/bracket');
  };

  if (!tournament) {
    return (
      <div className="tournament-view-page">
        <div className="tournament-view-card empty-state">
          <h1>No Tournament Found</h1>
          <p>Create a tournament first to view its details here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="tournament-view-page">
      <div className="tournament-view-card">
        <div className="tournament-view-header">
          <div>
            <p className="tournament-view-eyebrow">Tournament Overview</p>
            <h1>{tournament.tournamentName || 'Untitled Tournament'}</h1>
          </div>
          <button type="button" className="tournament-view-action" onClick={handleGenerateFixtures}>
            Generate Fixtures
          </button>
        </div>

        <div className="tournament-view-grid">
          <div className="tournament-view-section">
            <div className="tournament-view-row">
              <span className="tournament-view-label">Sport</span>
              <span className="tournament-view-value">{tournament.sport}</span>
            </div>
            <div className="tournament-view-row">
              <span className="tournament-view-label">Venue</span>
              <span className="tournament-view-value">{tournament.venue}</span>
            </div>
            <div className="tournament-view-row">
              <span className="tournament-view-label">Organizer</span>
              <span className="tournament-view-value">{tournament.organizerName}</span>
            </div>
            <div className="tournament-view-row">
              <span className="tournament-view-label">Start Date</span>
              <span className="tournament-view-value">
                {tournament.startDate ? new Date(tournament.startDate).toLocaleDateString() : 'Not specified'}
              </span>
            </div>
            <div className="tournament-view-row">
              <span className="tournament-view-label">Format</span>
              <span className="tournament-view-value">{tournament.format}</span>
            </div>
          </div>

          <div className="tournament-view-section">
            <h2>All Team Names</h2>
            <div className="tournament-view-team-list">
              {tournament.teams.length > 0 ? (
                tournament.teams.map((team) => (
                  <div key={team.id} className="tournament-view-team-item">
                    <span className="tournament-view-team-badge">{team.id}</span>
                    <span>{team.name}</span>
                  </div>
                ))
              ) : (
                <p className="tournament-view-empty">No teams added yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TournamentView;
